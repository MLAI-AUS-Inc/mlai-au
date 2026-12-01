// Real root SSR; no SDK executes and no application loader contacts a backend.
import { createRequestHandler, type ServerBuild } from "react-router";
import * as root from "../../app/root";
import handleRequest from "../../app/entry.server";

const routes: ServerBuild["routes"] = {
  root: { id: "root", path: "", module: root },
  home: { id: "home", parentId: "root", index: true, module: { default: () => <main>Privacy boundary fixture</main> } },
  fixture: { id: "fixture", parentId: "root", path: "*", module: { default: () => <main>Privacy boundary fixture</main> } },
};
const assets = Object.fromEntries(Object.values(routes).map(route => [route.id, {
  id: route.id, parentId: route.parentId, path: route.path, index: route.index, module: `/fixture-${route.id}.js`, imports: [],
  hasLoader: false, hasClientLoader: false, hasAction: false, hasClientAction: false, hasErrorBoundary: Boolean(route.module.ErrorBoundary),
}]));
const build: ServerBuild = {
  entry: { module: { default: handleRequest, handleError() {}, streamTimeout: 25 } }, routes,
  assets: { entry: { module: "/fixture-entry.js", imports: [] }, routes: assets, url: "/fixture-manifest.js", version: "privacy-fixture" },
  publicPath: "/", assetsBuildDirectory: "fixture", basename: "/",
  future: { unstable_subResourceIntegrity: false, unstable_trailingSlashAwareDataRequests: false, v8_middleware: false },
  ssr: true, isSpaMode: false, prerender: [], routeDiscovery: { mode: "initial", manifestPath: "/__manifest" },
};
const handler = createRequestHandler(build, "production");
const records = [];
for (const path of ["/", "/community", "/join?intent=startup", "/platform/login?app=hospital", "/verify-email?token=private-proof", "/founder-tools/updates/create", "/roo/topup/session-fixture"]) {
  const response = await handler(new Request(`https://mlai.au${path}`), { cloudflare: { env: {} } } as any);
  const html = await response.text();
  records.push({ path, status: response.status, fixture: html.includes("Privacy boundary fixture"),
    thirdPartyAnalytics: /googletagmanager\.com|clarity\.ms\/tag|connect\.facebook\.net|analytics\.ahrefs\.com|facebook\.com\/tr/.test(html),
    referrer: html.match(/<meta name="referrer" content="([^"]*)"/)?.[1],
  });
}
console.log(JSON.stringify(records));
