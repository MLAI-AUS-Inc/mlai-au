import type { MetaFunction } from "react-router";
import SectionDivider from "~/components/SectionDivider";

const SERVER_URL = "https://api.mlai.au/mcp/mlai";
const CONNECTIONS_URL = "https://chat.mlai.au/connections/mcp";
const CLAUDE_DIRECTORY_URL = "https://claude.ai/plugins/id/plugin_01V3Yq6wyS4vXA1DCFauHV4J";
const OPENAI_DIRECTORY_URL = "https://chatgpt.com/plugins/plugin_asdk_app_6b1e6c3723a48191b8ac8ae13d330acd";
const PULSE_URL = "https://chat.mlai.au/my-startup/updates";
const LAST_UPDATED = "25 December 2026";

const agents = [
  { id: "claude-duet", name: "Claude Duet", description: "Ask Duet to check your private MLAI inbox, or set a schedule in Claude." },
  { id: "openai-dot", name: "ChatGPT Dot", description: "Message your Dot, mention it in a conversation or ask it to draft a Pulse update." },
  { id: "grok-bot", name: "Grok Bot", description: "Send your bot a private message and manage routines and approvals in Grok." },
  { id: "meta-muse", name: "Meta Muse", description: "Ask Muse to check your private MLAI inbox on demand or on a schedule." },
];

export const meta: MetaFunction = () => [
  { title: "Proactive agents in MLAI Chat | MLAI" },
  {
    name: "description",
    content:
      "Set up Claude Duet, ChatGPT Dot, Grok Bot or Meta Muse in MLAI Chat. Find setup instructions and manage existing app permissions.",
  },
  { tagName: "link", rel: "canonical", href: "https://mlai.au/mcp" },
];

type Step = { title: string; text: string; link?: { href: string; label: string } };

const hosts: { name: string; steps: Step[] }[] = [
  {
    name: "ChatGPT and Codex",
    steps: [
      {
        title: "Add MLAI from the directory",
        text: "MLAI is listed in ChatGPT. Open it and choose Connect. ChatGPT and Codex share the listing. On a work or school plan, an admin may need to allow it first.",
        link: { href: OPENAI_DIRECTORY_URL, label: "Open MLAI in ChatGPT" },
      },
      {
        title: "Or add it to Codex by hand",
        text: "In the ChatGPT desktop app, open Settings, then MCP servers. Add MLAI using Streamable HTTP and the server address above. Save, restart and select Authenticate.",
      },
      { title: "Sign in to MLAI", text: "Choose one startup, then choose Allow monthly updates. For articles, open Choose permissions and tick only what you need." },
      {
        title: "Draft your update",
        text: "On your Pulse page, choose ChatGPT, then Draft with ChatGPT. A chat opens with your request filled in. Check it and press Send. Your private draft opens in Pulse, and covers only the startup you selected.",
        link: { href: PULSE_URL, label: "Open Pulse" },
      },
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
      {
        title: "Draft your update",
        text: "On your Pulse page, choose Claude, then Draft with Claude, or ask “Draft my MLAI Pulse update for this month from my connected apps.” In Claude Code, a custom connector with the server address above works the same way.",
        link: { href: PULSE_URL, label: "Open Pulse" },
      },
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
  { name: "Save private Pulse drafts", lets: "Save or revise the written part of a monthly update using your notes and anything you ask your assistant to use." },
  { name: "Read article drafts", lets: "List your startup’s private drafts and read the current text of a draft that’s ready for review." },
  { name: "Edit private article drafts", lets: "Revise the text of an existing draft. Review the saved changes in MLAI Chat." },
];

const otherPermissions = [
  { name: "Article setup and progress", lets: "Check article settings, work in progress and costs where the assistant supports them." },
  { name: "Generate articles", lets: "Research topics and start an article. This spends Roo Points, and your assistant must show you the quote first." },
  { name: "Check article publishing", lets: "See where an article stands on your website and get the link where you publish it. Your assistant can’t publish for you." },
  { name: "Read community", lets: "Read and search the MLAI Chat channels you pick during sign-in." },
  { name: "Post in community", lets: "Post or reply in the channels you picked, only when you ask. Posts are labelled as coming from your connected assistant." },
];

const prompts = [
  "Draft my MLAI Pulse update for this month from the work apps I connected. Save it as a private draft.",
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
      <SectionDivider color="#ff3d00" label="MLAI Chat" />
      <section className="bg-[var(--brutalist-beige)] p-2 lg:p-3">
        <article className="w-full rounded-2xl border border-gray-400 bg-[linear-gradient(180deg,var(--brutalist-beige)_0%,#fffaf1_100%)] p-4 shadow-[0_24px_80px_rgba(26,26,26,0.08)] sm:rounded-[2.5rem] sm:p-8 lg:p-12">
          <header className="border-b border-[var(--brutalist-border)]/20 pb-10">
            <h1
              className="max-w-5xl text-[var(--brutalist-black)]"
              style={{ fontFamily: "'Oswald', sans-serif", fontSize: "clamp(3rem, 9vw, 7rem)", fontWeight: 700, lineHeight: 0.9 }}
            >
              Proactive agents
            </h1>
            <p className="mt-6 max-w-3xl text-lg leading-8 text-[var(--brutalist-black)]/78">
              Give your agent a task in a private MLAI Chat conversation. Choose an agent to check
              availability and review the access it needs before you connect.
            </p>
            <ul className="mt-8 grid gap-4 sm:grid-cols-2">
              {agents.map((agent) => (
                <li key={agent.id}>
                  <a
                    className="block h-full rounded-2xl border border-[var(--brutalist-border)]/30 bg-white/60 p-5 hover:border-current focus-visible:outline-2"
                    href={`https://chat.mlai.au/apps?offering=${agent.id}`}
                  >
                    <span className="text-xl font-black underline underline-offset-4">{agent.name}</span>
                    <span className="mt-2 block leading-7">{agent.description}</span>
                  </a>
                </li>
              ))}
            </ul>
            <p className="mt-6 max-w-3xl leading-7">
              To review or disconnect a personal agent, open{" "}
              <a className="font-bold underline" href="https://chat.mlai.au/apps">Apps &amp; agents</a>{" "}
              and find it under <strong>Your connections</strong>.
            </p>
          </header>

          <details className="mt-8" id="connector">
            <summary className="cursor-pointer text-xl font-bold">App permissions and MCP connector setup</summary>
            <p className="mt-4 max-w-3xl text-lg leading-8">
              Use these instructions for apps that access MLAI from another service. For private Pulse
              and article drafts, choose one startup per connection and review saved drafts in MLAI Chat.
            </p>
            <div className="mt-8 rounded-[1.5rem] bg-[var(--brutalist-black)] p-5 text-white sm:p-6">
              <p className="text-xs font-black uppercase tracking-[0.24em] text-[var(--brutalist-mint)]">Server address</p>
              <code className="mt-3 block break-all text-lg font-semibold">{SERVER_URL}</code>
              <p className="mt-3 text-sm text-white/70">Remote MCP server, OAuth sign-in with your MLAI account. No API key.</p>
            </div>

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
              You publish an article yourself, with one press in MLAI Chat. Community access requires membership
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
              select the connected startup and choose <strong>Manage app permissions</strong>. Choose <strong>Disconnect AI</strong>{" "}
              beside the connection you want to remove. For an assistant connected without a startup, use{" "}
              <a className="underline" href={CONNECTIONS_URL}>account connections</a> and choose <strong>Manage app permissions</strong>. Revoking stops access straight away.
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
          </details>
          <p className="mt-10 text-sm font-semibold text-[var(--brutalist-black)]/60">Last updated: {LAST_UPDATED}</p>
        </article>
      </section>
    </main>
  );
}
