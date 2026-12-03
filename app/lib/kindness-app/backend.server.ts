// Server-only bridge from the Hacks of Kindness signed-in area to the Django API.
//
// The rest of mlai.au is public and session-free. Only /kindness/app (and its
// login, verify and logout routes) read the MLAI session cookies, forward them
// to the API, and pass refreshed cookies back to the browser.
import { redirect } from "react-router";

export const KINDNESS_SLUG = "kindness";
export const KINDNESS_AUTH_APP = "kindness";
export const KINDNESS_HOME = "/kindness/app";
export const KINDNESS_LOGIN = "/kindness/login";

const AUTH_COOKIES = ["access_token", "refresh_token"] as const;
const PRODUCTION_API = "https://api.mlai.au";

export const PRIVATE_HEADERS = { "Cache-Control": "private, no-store" } as const;

export interface KindnessUser {
  id: number;
  email: string;
  first_name?: string | null;
  last_name?: string | null;
  full_name?: string | null;
  is_staff?: boolean;
}

/** One request's view of the backend: the cookies to send, and the cookies to hand back. */
export interface BackendContext {
  apiOrigin: string;
  origin: string;
  local: boolean;
  cookie: string;
  setCookies: string[];
}

export class BackendError extends Error {
  constructor(
    readonly status: number,
    readonly data: unknown,
  ) {
    super(backendMessage(data) || `Backend request failed (${status}).`);
  }
}

function isLocalHostname(hostname: string) {
  return ["localhost", "127.0.0.1", "::1", "[::1]"].includes(hostname) || hostname.endsWith(".localhost");
}

export function backendApiOrigin(requestUrl: string, configured = import.meta.env.VITE_API_URL?.trim()): string {
  const { hostname } = new URL(requestUrl);
  if (hostname === "mlai.au" || hostname === "www.mlai.au") return PRODUCTION_API;
  if (configured) return configured.replace(/\/+$/, "");
  if (isLocalHostname(hostname)) return "http://localhost:8000";
  return PRODUCTION_API;
}

function readCookies(header: string | null): Map<string, string> {
  const cookies = new Map<string, string>();
  for (const part of (header || "").split(";")) {
    const index = part.indexOf("=");
    if (index <= 0) continue;
    cookies.set(part.slice(0, index).trim(), part.slice(index + 1).trim());
  }
  return cookies;
}

function authCookieHeader(cookies: Map<string, string>): string {
  return AUTH_COOKIES.filter(name => cookies.has(name))
    .map(name => `${name}=${cookies.get(name)}`)
    .join("; ");
}

export function createBackendContext(request: Request): BackendContext {
  const url = new URL(request.url);
  return {
    apiOrigin: backendApiOrigin(request.url),
    origin: url.origin,
    local: isLocalHostname(url.hostname),
    cookie: authCookieHeader(readCookies(request.headers.get("Cookie"))),
    setCookies: [],
  };
}

/** Local dev runs on http://localhost, so drop Secure/Domain and relax SameSite. */
export function cookieForBrowser(cookie: string, local: boolean): string {
  if (!local) return cookie;
  return cookie
    .split(";")
    .map(part => part.trim())
    .filter(part => {
      const lower = part.toLowerCase();
      return lower !== "secure" && !lower.startsWith("domain=");
    })
    .map(part => (part.toLowerCase().startsWith("samesite=") ? "SameSite=Lax" : part))
    .join("; ");
}

/** Only the shared session cookies reach the browser; Django's own session and CSRF cookies stay on the API. */
function readSetCookies(response: Response): string[] {
  const headers = response.headers as Headers & { getSetCookie?: () => string[] };
  const single = response.headers.get("Set-Cookie");
  const all = typeof headers.getSetCookie === "function" ? headers.getSetCookie() : single ? [single] : [];
  return all.filter(cookie => (AUTH_COOKIES as readonly string[]).includes(cookie.split("=")[0]?.trim() || ""));
}

/** Remember cookies the backend set, and send their new values on later calls in this request. */
function absorbSetCookies(ctx: BackendContext, setCookies: string[]) {
  if (!setCookies.length) return;
  const cookies = readCookies(ctx.cookie);
  for (const header of setCookies) {
    const pair = header.split(";")[0] || "";
    const index = pair.indexOf("=");
    if (index <= 0) continue;
    const name = pair.slice(0, index).trim();
    if (!(AUTH_COOKIES as readonly string[]).includes(name)) continue;
    const value = pair.slice(index + 1).trim();
    if (value) cookies.set(name, value);
    else cookies.delete(name);
  }
  ctx.cookie = authCookieHeader(cookies);
  ctx.setCookies.push(...setCookies.map(cookie => cookieForBrowser(cookie, ctx.local)));
}

export function backendMessage(data: unknown): string | null {
  if (!data || typeof data !== "object") return typeof data === "string" && data.length < 300 ? data : null;
  const record = data as Record<string, unknown>;
  for (const key of ["error", "detail", "message"]) {
    if (typeof record[key] === "string" && record[key]) return record[key] as string;
  }
  return null;
}

type BackendInit = {
  method?: "GET" | "POST" | "PUT" | "PATCH" | "DELETE";
  body?: unknown;
  query?: Record<string, string>;
  headers?: Record<string, string>;
};

/** Raw call: returns status, parsed body and Set-Cookie headers without throwing. */
export async function backendRequest(ctx: BackendContext, path: string, init: BackendInit = {}) {
  const url = new URL(path, ctx.apiOrigin + "/");
  for (const [key, value] of Object.entries(init.query || {})) url.searchParams.set(key, value);
  const headers = new Headers({ Accept: "application/json", Origin: ctx.origin });
  if (ctx.cookie) headers.set("Cookie", ctx.cookie);
  if (init.body !== undefined) headers.set("Content-Type", "application/json");
  for (const [key, value] of Object.entries(init.headers || {})) headers.set(key, value);
  const response = await fetch(url, {
    method: init.method || "GET",
    headers,
    body: init.body === undefined ? undefined : JSON.stringify(init.body),
    redirect: "manual",
  });
  const text = await response.text();
  let data: unknown = null;
  if (text) {
    try {
      data = JSON.parse(text);
    } catch {
      data = text;
    }
  }
  return { status: response.status, ok: response.ok, data, setCookies: readSetCookies(response) };
}

/** Call the backend with this request's session; refreshed cookies are kept for the browser. */
export async function callBackend<T>(ctx: BackendContext, path: string, init: BackendInit = {}): Promise<T> {
  const result = await backendRequest(ctx, path, init);
  absorbSetCookies(ctx, result.setCookies);
  if (!result.ok) throw new BackendError(result.status, result.data);
  return result.data as T;
}

async function refreshSession(ctx: BackendContext): Promise<boolean> {
  if (!readCookies(ctx.cookie).has("refresh_token")) return false;
  const result = await backendRequest(ctx, "/api/v1/auth/token/refresh/", { method: "POST", body: {} });
  absorbSetCookies(ctx, result.setCookies);
  return result.ok;
}

/** The signed-in user, refreshing an expired access token once. Null when signed out. */
export async function getSessionUser(ctx: BackendContext): Promise<KindnessUser | null> {
  if (!ctx.cookie) return null;
  let result = await backendRequest(ctx, "/api/v1/auth/me/");
  if (result.status === 401 && (await refreshSession(ctx))) {
    result = await backendRequest(ctx, "/api/v1/auth/me/");
  }
  if (!result.ok) return null;
  return result.data as KindnessUser;
}

/** Headers for a loader/action response: no caching, plus any refreshed cookies. */
export function responseHeaders(ctx: BackendContext): Headers {
  const headers = new Headers(PRIVATE_HEADERS);
  for (const cookie of ctx.setCookies) headers.append("Set-Cookie", cookie);
  return headers;
}

/** A path inside the signed-in area, or the area's home. Never another origin. */
export function safeKindnessNext(value: string | null | undefined): string {
  const next = String(value || "").trim();
  if (!next.startsWith(KINDNESS_HOME) || next.startsWith("//") || /[\\\s]/.test(next)) return KINDNESS_HOME;
  const rest = next.slice(KINDNESS_HOME.length);
  return rest === "" || rest.startsWith("/") || rest.startsWith("?") ? next : KINDNESS_HOME;
}

export function loginHref(next: string = KINDNESS_HOME): string {
  return `${KINDNESS_LOGIN}?next=${encodeURIComponent(safeKindnessNext(next))}`;
}

/** Signed-in user, or a redirect to the kindness login (keeping any cookie changes). */
export async function requireUser(request: Request): Promise<{ ctx: BackendContext; user: KindnessUser }> {
  const ctx = createBackendContext(request);
  const user = await getSessionUser(ctx);
  if (!user) {
    const url = new URL(request.url);
    throw redirect(loginHref(url.pathname + url.search), { headers: responseHeaders(ctx) });
  }
  return { ctx, user };
}

export function displayName(user: { full_name?: string | null; first_name?: string | null; email: string }) {
  return user.full_name?.trim() || user.first_name?.trim() || user.email;
}
