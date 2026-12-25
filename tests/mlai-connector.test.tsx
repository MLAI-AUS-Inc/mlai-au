import { expect, test } from "bun:test";
import { Window } from "happy-dom";
import { renderToStaticMarkup } from "react-dom/server";
import McpSetup from "../app/routes/mcp";
import Privacy from "../app/routes/privacy";

const guide = new Window().document;
guide.body.innerHTML = renderToStaticMarkup(<McpSetup />);

test("the guide opens with personal agents and keeps app permissions separate", () => {
  const header = guide.querySelector("header")!;
  for (const [id, name] of [
    ["claude-duet", "Claude Duet"], ["openai-dot", "ChatGPT Dot"],
    ["grok-bot", "Grok Bot"], ["meta-muse", "Meta Muse"],
  ]) {
    expect(header.querySelector(`a[href="https://chat.mlai.au/apps?offering=${id}"]`)?.textContent).toContain(name);
  }
  expect(header.querySelector('a[href="https://chat.mlai.au/apps"]')).toBeTruthy();
  expect(header.textContent).not.toMatch(/MCP|Cursor|Codex/);
  expect(guide.querySelector("code")?.closest("details")?.open).toBe(false);
  expect(guide.body.textContent).toContain("Manage app permissions");
});

test("setup opens the approved listing and requires an eligible single-startup connection", () => {
  expect(guide.querySelector("code")?.textContent).toBe("https://api.mlai.au/mcp/mlai");
  expect(guide.body.textContent).toContain("approved MLAI membership");
  expect(guide.body.textContent).toContain("Only the owning founder");
  const openai = guide.querySelector('a[href^="https://chatgpt.com/plugins/plugin_"]')?.closest("section");
  expect(openai?.textContent).toContain("Allow monthly updates");
  expect(openai?.textContent).toContain("Draft with ChatGPT");
  expect(openai?.querySelector('a[href="https://chat.mlai.au/my-startup/updates"]')).toBeTruthy();
  expect(openai?.textContent).toContain("Streamable HTTP");
  expect(openai?.textContent).toContain("only the startup you selected");
});

test("four OpenAI draft permissions stay separate from other assistants’ capabilities", () => {
  const rows = Array.from(guide.querySelectorAll("tbody tr"));
  expect(rows.map((row) => row.querySelector("td")?.textContent)).toEqual([
    "Read startup details and Pulse briefs",
    "Save private Pulse drafts",
    "Read article drafts",
    "Edit private article drafts",
  ]);
  expect(guide.querySelector("table")?.textContent).not.toMatch(/publish|community|generate|Roo|points|Dot/i);
  expect(guide.body.textContent).toContain("cannot publish");
  expect(guide.body.textContent).toContain("Claude, Grok and Cursor");
  expect(guide.querySelector('a[href^="https://claude.ai/plugins/"]')).toBeTruthy();
  expect(guide.querySelector('a[href="https://chat.mlai.au/connections/mcp"]')).toBeTruthy();
  expect(guide.querySelector('a[href="https://chat.mlai.au/my-startup/connections"]')).toBeTruthy();
  expect(guide.body.textContent).toContain("Disconnect AI");
});

test("privacy link goes directly to OAuth handling and preserves the separate Dot disclosure", () => {
  const policy = new Window().document;
  policy.body.innerHTML = renderToStaticMarkup(<Privacy />);
  expect(guide.querySelector('a[href="/privacy#mlai-connector"]')).toBeTruthy();
  expect(policy.querySelector('a[href="#mlai-connector"]')).toBeTruthy();
  expect(policy.getElementById("mlai-connector")?.textContent).toContain("MLAI connector");
  expect(policy.body.textContent).toContain("separate from the optional ChatGPT Dot bridge");
  expect(policy.body.textContent).toContain("The bridge stores your ChatGPT session tokens");
  expect(policy.body.textContent).toContain("Manage app permissions");
  expect(policy.body.textContent).toContain("one startup per connection");
  expect(policy.body.textContent).toContain("OAuth tokens and grant records");
  expect(policy.body.textContent).toContain("Unused startup connections expire after 180 days by default");
  expect(policy.body.textContent).toContain("https://chat.mlai.au/my-startup/connections");
  expect(policy.body.textContent).toContain("Saved drafts stay with your account");
});
