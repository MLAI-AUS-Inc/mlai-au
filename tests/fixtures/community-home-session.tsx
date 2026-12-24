import assert from "node:assert/strict";
import { Window } from "happy-dom";

const browser = new Window({ url: "https://mlai.au/" });
for (const key of ["window", "document", "navigator", "HTMLElement", "Element", "Event", "MouseEvent"]) {
  Object.defineProperty(globalThis, key, {
    configurable: true,
    value: key === "window" ? browser : (browser as any)[key],
  });
}
(globalThis as any).IS_REACT_ACT_ENVIRONMENT = true;
const { act } = await import("react");
const { createRoot } = await import("react-dom/client");
const { default: Hero } = await import("../../app/components/hero");

let reply: () => Response | Promise<Response> = () => Response.json({ signedIn: false });
const calls: { url: string; options?: RequestInit }[] = [];
globalThis.fetch = (async (url: URL, options?: RequestInit) => {
  calls.push({ url: String(url), options });
  return reply();
}) as typeof fetch;

function joinLink() {
  return browser.document.querySelector('a[href="/join"]');
}

function assertSignedOut() {
  const entry = browser.document.querySelector('a[href="https://chat.mlai.au/home"]')!;
  assert.match(entry.textContent, /Sign into community/);
  assert.match(joinLink()?.textContent ?? "", /Join the community/);
  assert.equal(joinLink()?.closest("#hero")?.id, "hero");
}

const root = createRoot(browser.document.body as any);
await act(async () => root.render(<Hero />));
assertSignedOut();
assert.equal(calls[0].url, "https://api.mlai.au/api/v1/community-chat/auth/session/entry/");
assert.equal(calls[0].options?.credentials, "include");
assert.equal(calls[0].options?.cache, "no-store");

async function revisit() {
  await act(async () => browser.document.dispatchEvent(new browser.Event("visibilitychange")));
}
reply = () => Response.json({ signedIn: true, initial: "C" });
await revisit();
const entry = browser.document.querySelector('a[href="https://chat.mlai.au/home"]')!;
assert.match(entry.textContent, /Open MLAI Portal/);
assert.equal(entry.querySelector('span[aria-hidden="true"]')?.textContent, "C");
assert.equal(entry.getAttribute("href"), "https://chat.mlai.au/home");
assert.equal(joinLink(), null);

reply = () => Response.json({ signedIn: true, initial: "" });
await revisit();
assert.match(entry.textContent, /Open MLAI Portal/);
assert.equal(joinLink(), null);
reply = () => Response.json({ signedIn: false });
await revisit();
assertSignedOut();
reply = () => new Response(null, { status: 503 });
await revisit();
assertSignedOut();
reply = () => { throw new Error("offline"); };
await revisit();
assertSignedOut();

// Hold the response open while the user chooses where to focus.
for (const target of ["join", "events", "sign-in", "moved-away", "body", "signed-out"] as const) {
  reply = () => Response.json({ signedIn: false });
  await revisit();
  const join = joinLink()!;
  const events = browser.document.querySelector('a[href="https://luma.com/australian-ai"]')!;
  let resolveSession!: (response: Response) => void;
  reply = () => new Promise<Response>(resolve => { resolveSession = resolve; });
  await revisit();
  if (target === "join" || target === "signed-out") join.focus();
  else if (target === "sign-in") entry.focus();
  else if (target === "events" || target === "moved-away") {
    if (target === "moved-away") join.focus();
    events.focus();
  } else (browser.document.activeElement as HTMLElement).blur();

  const focusedBefore = browser.document.activeElement;
  assert.ok(join.isConnected, "Join remains available while the session is pending");
  await act(async () => resolveSession(Response.json({ signedIn: target !== "signed-out", initial: "C" })));
  assert.equal(browser.document.activeElement, target === "join" ? entry : focusedBefore,
    `delayed ${target} response preserves the user's keyboard position`);
  assert.equal(joinLink() === null, target !== "signed-out");
}
await act(async () => root.unmount());
await browser.happyDOM.close();
