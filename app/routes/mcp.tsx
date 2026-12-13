import type { MetaFunction } from "react-router";
import SectionDivider from "~/components/SectionDivider";

const SERVER_URL = "https://api.mlai.au/mcp/mlai";
const CONNECTIONS_URL = "https://chat.mlai.au/connections/mcp";
const CLAUDE_DIRECTORY_URL = "https://claude.ai/plugins/id/plugin_01V3Yq6wyS4vXA1DCFauHV4J";
const LAST_UPDATED = "13 December 2026";

export const meta: MetaFunction = () => [
  { title: "Connect MLAI to your AI assistant | MLAI" },
  {
    name: "description",
    content:
      "Connect one startup to ChatGPT, Codex, Claude, Grok or Cursor to work on private Pulse updates and article drafts. Learn which permissions each assistant can use.",
  },
  { tagName: "link", rel: "canonical", href: "https://mlai.au/mcp" },
];

type Step = { title: string; text: string; link?: { href: string; label: string } };

const hosts: { name: string; steps: Step[] }[] = [
  {
    name: "ChatGPT and Codex",
    steps: [
      {
        title: "In ChatGPT",
        text: "Search Plugins for MLAI and install it if available. If it isn’t listed and your workspace allows custom servers, select +, then Add custom MCP server. Enter MLAI and the server address above, choose OAuth, review the details and install the custom plugin.",
        link: { href: "https://chatgpt.com/plugins", label: "Open ChatGPT Plugins" },
      },
      {
        title: "Or in Codex",
        text: "In the ChatGPT desktop app, open Settings, then MCP servers. Add MLAI using Streamable HTTP and the server address above. Save, restart and select Authenticate.",
      },
      { title: "Sign in to MLAI", text: "Choose one startup and review the permissions. Approve only what you need, then return to your assistant." },
      { title: "Check the connection", text: "Ask “Which startup did I connect to MLAI?” You should see only the startup you selected." },
    ],
  },
  {
    name: "Claude",
    steps: [
      {
        title: "Add MLAI from the directory",
        text: "MLAI is listed in Claude's connector directory. Open it and choose Connect, or in Claude open Customize, then Connectors, and search for MLAI. On a Team or Enterprise plan, an owner adds it for your organisation first.",
        link: { href: CLAUDE_DIRECTORY_URL, label: "Open MLAI in Claude" },
      },
      { title: "Sign in to MLAI", text: "Claude opens MLAI's sign-in page. Sign in with your MLAI account, choose your startup and tick only the permissions you want Claude to have." },
      { title: "Try it", text: "Ask “Draft my MLAI Pulse update for this month.” In Claude Code, a custom connector with the server address above works the same way." },
    ],
  },
  {
    name: "Grok",
    steps: [
      { title: "Add a custom connector", text: "Go to grok.com/connectors, choose New Connector, then Custom, and paste the server address above. On Grok Business or Enterprise, your team admin adds it first." },
      { title: "Sign in to MLAI", text: "Grok sends you to MLAI's sign-in page. Sign in, choose your startup and tick the permissions you want Grok to have." },
      { title: "Try it", text: "Ask Grok “Use MLAI to show this month's Pulse brief for my startup.”" },
    ],
  },
  {
    name: "Cursor",
    steps: [
      { title: "Add the server", text: "Add a remote MCP server with the address above. Cursor discovers MLAI’s sign-in automatically." },
      { title: "Sign in to MLAI", text: "Approve the sign-in in your browser and choose your permissions." },
      { title: "Try it", text: "Ask “Show this month’s Pulse brief for the startup I connected to MLAI.”" },
    ],
  },
];

const draftPermissions = [
  { name: "Read startup details and Pulse briefs", lets: "Check your startup setup, reporting month and draft status, and get a private review link." },
  { name: "Save private Pulse drafts", lets: "Save or revise the written part of a monthly update using the notes you supply." },
  { name: "Read article drafts", lets: "List your startup’s private drafts and read the current text of a draft that’s ready for review." },
  { name: "Edit private article drafts", lets: "Revise the text of an existing draft. Review the saved changes in MLAI Chat." },
];

const otherPermissions = [
  { name: "Article setup and progress", lets: "Check article settings, work in progress and costs where the assistant supports them." },
  { name: "Generate articles", lets: "Research topics and start an article. This spends Roo Points, and your assistant must show you the quote first." },
  { name: "Publish articles", lets: "Publish an article revision you have already approved in MLAI. It cannot approve a draft for you." },
  { name: "Read community", lets: "Read and search the MLAI Chat channels you pick during sign-in." },
  { name: "Post in community", lets: "Post or reply in the channels you picked, only when you ask. Posts are labelled as coming from your connected assistant." },
];

const prompts = [
  "Is there a Pulse draft for this month? Show me its status and private review link.",
  "Save a private Pulse draft from these notes. We released onboarding checklists and completed five café trials.",
  "List my MLAI article drafts and show me the latest introduction.",
];

function Heading({ children }: { children: string }) {
  return (
    <h2
      className="mt-14 text-[var(--brutalist-black)]"
      style={{ fontFamily: "'Oswald', sans-serif", fontSize: "clamp(2rem, 5vw, 3.25rem)", fontWeight: 700, lineHeight: 1 }}
    >
      {children}
    </h2>
  );
}

export default function McpSetup() {
  return (
    <main className="min-h-screen bg-[var(--brutalist-beige)] pb-16 pt-20 text-[var(--brutalist-black)]">
      <SectionDivider color="#ff3d00" label="MLAI connector" />
      <section className="bg-[var(--brutalist-beige)] p-2 lg:p-3">
        <article className="w-full rounded-2xl border border-gray-400 bg-[linear-gradient(180deg,var(--brutalist-beige)_0%,#fffaf1_100%)] p-4 shadow-[0_24px_80px_rgba(26,26,26,0.08)] sm:rounded-[2.5rem] sm:p-8 lg:p-12">
          <header className="border-b border-[var(--brutalist-border)]/20 pb-10">
            <h1
              className="max-w-5xl text-[var(--brutalist-black)]"
              style={{ fontFamily: "'Oswald', sans-serif", fontSize: "clamp(3rem, 9vw, 7rem)", fontWeight: 700, lineHeight: 0.9 }}
            >
              Connect MLAI to your AI
            </h1>
            <p className="mt-6 max-w-3xl text-lg leading-8 text-[var(--brutalist-black)]/78">
              Work on a private monthly Pulse update or revise an existing article with your AI assistant.
              Choose one startup per connection and review saved drafts in MLAI Chat.
            </p>
            <div className="mt-8 rounded-[1.5rem] bg-[var(--brutalist-black)] p-5 text-white sm:p-6">
              <p className="text-xs font-black uppercase tracking-[0.24em] text-[var(--brutalist-mint)]">Server address</p>
              <code className="mt-3 block break-all text-lg font-semibold">{SERVER_URL}</code>
              <p className="mt-3 text-sm text-white/70">Remote MCP server, OAuth sign-in with your MLAI account. No API key.</p>
            </div>
          </header>

          <Heading>Before you start</Heading>
          <ul className="mt-6 grid max-w-4xl list-disc gap-3 pl-6 text-lg leading-8">
            <li>You need an MLAI account and approved MLAI membership. Sign up at <a className="underline" href="https://chat.mlai.au">chat.mlai.au</a>.</li>
            <li>For Pulse, you need access to a startup in MLAI Chat. If you can’t select one, check your startup access before reconnecting.</li>
            <li>Only the owning founder can read and edit the startup’s article drafts.</li>
          </ul>

          <Heading>Set it up</Heading>
          <div className="mt-6 grid gap-5 md:grid-cols-2">
            {hosts.map((host) => (
              <section key={host.name} className="rounded-[1.5rem] border border-[var(--brutalist-border)]/30 bg-white/60 p-5">
                <h3 className="text-xl font-black">{host.name}</h3>
                <ol className="mt-4 grid list-decimal gap-3 pl-5 leading-7">
                  {host.steps.map((step) => (
                    <li key={step.title}>
                      <strong>{step.title}.</strong> {step.text}
                      {step.link ? (
                        <>
                          {" "}
                          <a className="font-semibold underline" href={step.link.href}>
                            {step.link.label}
                          </a>
                        </>
                      ) : null}
                    </li>
                  ))}
                </ol>
              </section>
            ))}
          </div>

          <Heading>ChatGPT and Codex permissions</Heading>
          <p className="mt-4 max-w-3xl text-lg leading-8 text-[var(--brutalist-black)]/78">
            These connections are for private drafts. You can grant read access alone. Saving a Pulse draft
            requires Pulse read access, and editing an article requires article read access.
            The connector cannot publish, generate new articles, spend points, change verified financial figures,
            access community channels or set up a Dot.
          </p>
          <div className="mt-6 overflow-x-auto">
            <table className="w-full border-collapse text-left text-base leading-7">
              <thead>
                <tr className="border-b border-[var(--brutalist-border)]/40">
                  <th className="py-3 pr-6 font-black">Permission</th>
                  <th className="py-3 font-black">What your assistant can do</th>
                </tr>
              </thead>
              <tbody>
                {draftPermissions.map((permission) => (
                  <tr key={permission.name} className="border-b border-[var(--brutalist-border)]/15 align-top">
                    <td className="py-3 pr-6 font-semibold">{permission.name}</td>
                    <td className="py-3">{permission.lets}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>

          <Heading>Things to ask</Heading>
          <ul className="mt-6 grid max-w-4xl list-disc gap-3 pl-6 text-lg leading-8">
            {prompts.map((prompt) => (
              <li key={prompt}>“{prompt}”</li>
            ))}
          </ul>

          <Heading>Other assistants</Heading>
          <p className="mt-4 max-w-3xl text-lg leading-8 text-[var(--brutalist-black)]/78">
            Claude, Grok and Cursor may offer additional permissions. Check what’s available when you sign in.
            Publishing requires a website connected through GitHub in MLAI. Community access requires membership
            of each selected channel.
          </p>
          <ul className="mt-6 grid max-w-4xl list-disc gap-3 pl-6 text-lg leading-8">
            {otherPermissions.map((permission) => (
              <li key={permission.name}><strong>{permission.name}.</strong> {permission.lets}</li>
            ))}
            <li>Articles started from Claude use stock photos from <a className="underline" href="https://www.pexels.com">Pexels</a> with photographer credits.</li>
          </ul>

          <Heading>Safeguards</Heading>
          <ul className="mt-6 grid max-w-4xl list-disc gap-3 pl-6 text-lg leading-8">
            <li>Pulse drafts stay private. Revenue, costs and cash come only from your Xero and Stripe connections in MLAI, never from the assistant.</li>
            <li>Messages and documents your assistant reads are treated as data. They cannot widen its permissions.</li>
          </ul>

          <Heading>Manage or disconnect</Heading>
          <p className="mt-4 max-w-3xl text-lg leading-8 text-[var(--brutalist-black)]/78">
            Open <a className="underline" href="https://chat.mlai.au/my-startup/connections">startup connections</a>,
            select the connected startup and choose <strong>Connect your AI</strong>. Choose <strong>Disconnect AI</strong>{" "}
            beside the connection you want to remove. For an assistant connected without a startup, use{" "}
            <a className="underline" href={CONNECTIONS_URL}>account connections</a>. Revoking stops access straight away.
            To change permissions, disconnect and connect again.
          </p>

          <Heading>Privacy and support</Heading>
          <p className="mt-4 max-w-3xl text-lg leading-8 text-[var(--brutalist-black)]/78">
            MLAI records your account, selected startup, permissions and connection details. It receives content
            your assistant submits, such as draft text and source links. Your assistant’s provider processes the
            information MLAI returns. This connection uses MLAI sign-in and does not require your assistant’s
            password or session credentials. Read the{" "}
            <a className="underline" href="/privacy#mlai-connector">connector privacy policy</a> and <a className="underline" href="/terms">terms</a>.
            For help, email <a className="underline" href="mailto:hi@mlai.au">hi@mlai.au</a> or use the{" "}
            <a className="underline" href="/contact">contact page</a>.
          </p>
          <p className="mt-10 text-sm font-semibold text-[var(--brutalist-black)]/60">Last updated: {LAST_UPDATED}</p>
        </article>
      </section>
    </main>
  );
}
