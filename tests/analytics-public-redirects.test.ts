import { expect, test } from "bun:test";
import { readFileSync } from "node:fs";
import ts from "typescript";
import { redirect } from "react-router";
import { canStartMarketingAnalytics, isAnalyticsPublicLocation } from "../app/lib/analytics-privacy";
import { loader as resources } from "../app/routes/resources";
import { loader as pitch } from "../app/routes/how-to-pitch-your-idea";
import { loader as medhack } from "../app/routes/medhack";
import { loader as founderStart } from "../app/routes/founder-tools-start";
import { loader as articleIndex } from "../app/routes/articles.index";
import * as registry from "../app/articles/registry";

async function responseOf(run: () => unknown): Promise<Response> {
  let value: unknown;
  try { value = await run(); } catch (caught) { value = caught; }
  expect(value).toBeInstanceOf(Response);
  expect([301, 302, 303, 307, 308]).toContain((value as Response).status);
  return value as Response;
}
function args(path: string) { return { request: new Request(`https://mlai.au${path}`) } as never; }

test("reviewed public redirect loaders return only fixed public canonical destinations", async () => {
  for (const run of [() => resources(), () => pitch(), () => medhack(), () => founderStart(args("/founder-tools/start/")), () => articleIndex(args("/articles/")), () => articleIndex(args("/articles?page=01"))]) {
    const response = await responseOf(run);
    const destination = new URL(response.headers.get("Location")!, "https://mlai.au");
    expect(destination.origin).toBe("https://mlai.au");
    expect(isAnalyticsPublicLocation(destination)).toBe(true);
    expect(canStartMarketingAnalytics(destination.href)).toBe(true);
  }
  const queryResponse = await responseOf(() => articleIndex(args("/articles/?context=synthetic")));
  const queryDestination = new URL(queryResponse.headers.get("Location")!, "https://mlai.au");
  expect(queryDestination.pathname).toBe("/articles");
  expect(canStartMarketingAnalytics(queryDestination.href)).toBe(false);
});

test("the real article loader's junk/alias redirects stay inside published article routes", async () => {
  // Execute the actual loader declaration without Vite's content glob or any
  // provider fetch. Canonicalization must return before content/event loading.
  const source = ts.createSourceFile("articles.slug.tsx", readFileSync(new URL("../app/routes/articles.slug.tsx", import.meta.url), "utf8"), ts.ScriptTarget.Latest, true, ts.ScriptKind.TSX);
  const loader = source.statements.find(node => ts.isFunctionDeclaration(node) && node.name?.text === "loader");
  if (!loader) throw new Error("Missing article loader");
  const code = ts.transpileModule(loader.getFullText(source), { compilerOptions: { module: ts.ModuleKind.CommonJS, target: ts.ScriptTarget.ES2022 } }).outputText;
  const exports: { loader?: (args: unknown) => unknown } = {};
  const forbidden = () => { throw new Error("Redirect audit must not call a provider"); };
  new Function("exports", "redirect", "getArticleBySlug", "normalizeSlug", "resolveArticleRouteSlug", "articleModules", "isArticleIndexable", "getEnv", "fetchEvents", code)(exports, redirect, registry.getArticleBySlug, registry.normalizeSlug, registry.resolveArticleRouteSlug, {}, registry.isArticleIndexable, forbidden, forbidden);
  for (const slug of ["*", ...registry.getArticlesSortedNewestFirst().map(article => article.slug.toUpperCase())]) {
    const response = await responseOf(() => exports.loader!({ ...args(`/articles/${slug}`) as object, params: { "*": slug } }));
    const destination = new URL(response.headers.get("Location")!, "https://mlai.au");
    expect(destination.origin).toBe("https://mlai.au");
    expect(destination.pathname === "/articles" || destination.pathname.startsWith("/articles/")).toBe(true);
    expect(canStartMarketingAnalytics(destination.href)).toBe(true);
  }
});

test("reviewed public modules without redirects/mutations require a new audit if those are introduced", () => {
  const names = ["_index", "sponsors", "mlai-studio", "press-kit", "volunteers", "events", "community", "privacy", "terms", "displaylink", "roo", "hackathons", "healthhack", "vibe-raising-landing"];
  for (const name of names) {
    const source = ts.createSourceFile(`${name}.tsx`, readFileSync(new URL(`../app/routes/${name}.tsx`, import.meta.url), "utf8"), ts.ScriptTarget.Latest, true, ts.ScriptKind.TSX);
    const mutations: string[] = [], loaderRedirects: string[] = [];
    for (const node of source.statements) {
      if (ts.isFunctionDeclaration(node) && ["action", "clientAction", "clientLoader"].includes(node.name?.text ?? "")) mutations.push(node.name!.text);
      if (ts.isVariableStatement(node)) {
        for (const declaration of node.declarationList.declarations) {
          if (!ts.isIdentifier(declaration.name)) continue;
          if (["action", "clientAction", "clientLoader"].includes(declaration.name.text)) mutations.push(declaration.name.text);
          if (declaration.name.text === "loader") loaderRedirects.push("loader declaration changed: re-audit");
        }
      }
      if (ts.isExportDeclaration(node) && node.exportClause && ts.isNamedExports(node.exportClause)) {
        for (const item of node.exportClause.elements) if (["action", "clientAction", "clientLoader", "loader"].includes(item.name.text)) mutations.push(`re-export ${item.name.text}: re-audit`);
      }
      if (ts.isFunctionDeclaration(node) && node.name?.text === "loader") {
        const visit = (part: ts.Node) => {
          if (ts.isCallExpression(part) && ts.isIdentifier(part.expression) && ["redirect", "redirectDocument"].includes(part.expression.text)) loaderRedirects.push(part.expression.text);
          ts.forEachChild(part, visit);
        };
        ts.forEachChild(node, visit);
      }
    }
    expect({ module: name, mutations, loaderRedirects }).toEqual({ module: name, mutations: [], loaderRedirects: [] });
  }
});
