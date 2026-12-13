import type { MetaFunction } from "react-router";
import SectionDivider from "~/components/SectionDivider";

const SERVER_URL = "https://api.mlai.au/mcp/mlai";
const CONNECTIONS_URL = "https://chat.mlai.au/connections/mcp";
const CLAUDE_DIRECTORY_URL = "https://claude.ai/plugins/id/plugin_01V3Yq6wyS4vXA1DCFauHV4J";
const LAST_UPDATED = "12 December 2026";

export const meta: MetaFunction = () => [
  { title: "Connect MLAI to your AI assistant | MLAI" },
  {
    name: "description",
    content:
      "Set up the MLAI connector in Claude, ChatGPT, Grok, Cursor or Codex. Draft private Pulse monthly updates, work on articles and use MLAI community channels from your own AI assistant.",
  },
  { tagName: "link", rel: "canonical", href: "https://mlai.au/mcp" },
];

type Step = { title: string; text: string; link?: { href: string; label: string } };

const hosts: { name: string; steps: Step[] }[] = [
  {
    name: "Claude",
    steps: [
      {
        title: "Add MLAI from the directory",
        text: "MLAI is listed in Claude's connector directory. Open it and choose Connect, or in Claude open Customize, then Connectors, and search for MLAI. On a Team or Enterprise plan, an owner adds it for your organisation first.",
        link: { href: CLAUDE_DIRECTORY_URL, label: "Open MLAI in Claude" },
      },
      { title: "Sign in to MLAI", text: "Claude opens MLAI's sign-in page. Sign in with your MLAI account, choose your startup and tick only the permissions you want Claude to have." },
      { title: "Try it", text: "Start a chat and ask: “Draft my MLAI Pulse update for this month.” In Claude Code, or if you added MLAI by hand before, a custom connector with the server address below works the same way." },
    ],
  },
  {
    name: "ChatGPT",
    steps: [
      { title: "Add MLAI", text: "In ChatGPT, open Settings, then Apps, turn on developer mode and add a connector with the server address below. If MLAI is listed in the app directory, you can add it from there instead." },
      { title: "Sign in to MLAI", text: "ChatGPT opens MLAI's sign-in page. Sign in, choose your startup and tick the permissions you want ChatGPT to have." },
      { title: "Try it", text: "Ask ChatGPT: “Use MLAI to draft my Pulse update for this month.”" },
    ],
  },
  {
    name: "Grok",
    steps: [
      { title: "Add a custom connector", text: "Go to grok.com/connectors, choose New Connector, then Custom, and paste the server address below. On Grok Business or Enterprise, your team admin adds it first." },
      { title: "Sign in to MLAI", text: "Grok sends you to MLAI's sign-in page. Sign in, choose your startup and tick the permissions you want Grok to have." },
      { title: "Try it", text: "Ask Grok: “Use MLAI to show this month's Pulse brief for my startup.”" },
    ],
  },
  {
    name: "Cursor and Codex",
    steps: [
      { title: "Add the server", text: "Add a remote MCP server with the address below. No API key is needed; the app discovers MLAI's sign-in by itself." },
      { title: "Sign in to MLAI", text: "Approve the sign-in in your browser and choose your permissions." },
      { title: "Try it", text: "Ask: “List my MLAI startups and show this month's Pulse brief.”" },
    ],
  },
];

const permissions: { name: string; lets: string }[] = [
  { name: "Read startup context", lets: "List your startups, read your monthly Pulse brief and check a saved draft's status." },
  { name: "Write Pulse drafts", lets: "Save a private monthly update draft. Only you can publish it, after you review it in MLAI." },
  { name: "Read articles", lets: "See article setup, runs and private drafts for your startup." },
  { name: "Generate articles", lets: "Research topics and start an article. This spends Roo Points, and your assistant must show you the quote first. Articles started from Claude use stock photos from Pexels, never AI-generated images." },
  { name: "Edit article drafts", lets: "Make changes to the current private article draft." },
  { name: "Publish articles", lets: "Publish an article revision you have already approved in MLAI. It cannot approve a draft for you." },
  { name: "Read community", lets: "Read and search the MLAI Chat channels you pick during sign-in." },
  { name: "Post in community", lets: "Post or reply in the channels you picked, only when you ask. Posts are labelled as coming from your connected assistant." },
];

const prompts = [
  "Draft my MLAI Pulse update for November from my Linear, GitHub and email activity.",
  "What does my MLAI Pulse brief say about this month? Which sources are missing?",
  "How many Roo Points would a new article about our launch cost?",
  "Summarise this week in the MLAI channels I picked.",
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
              The MLAI connector lets the AI assistant you already use (Claude, ChatGPT, Grok, Cursor or Codex) draft your
              private Pulse monthly update, work on your MLAI articles and use the MLAI community channels you choose.
              You decide what it can do, and nothing is published until you approve it in MLAI.
            </p>
            <div className="mt-8 rounded-[1.5rem] bg-[var(--brutalist-black)] p-5 text-white sm:p-6">
              <p className="text-xs font-black uppercase tracking-[0.24em] text-[var(--brutalist-mint)]">Server address</p>
              <code className="mt-3 block break-all text-lg font-semibold">{SERVER_URL}</code>
              <p className="mt-3 text-sm text-white/70">Remote MCP server, OAuth sign-in with your MLAI account. No API key.</p>
            </div>
          </header>

          <Heading>Before you start</Heading>
          <ul className="mt-6 grid max-w-4xl list-disc gap-3 pl-6 text-lg leading-8">
            <li>An MLAI account. Sign up at <a className="underline" href="https://chat.mlai.au">chat.mlai.au</a>.</li>
            <li>For Pulse and articles: a startup on your MLAI account.</li>
            <li>For community: membership of the MLAI Chat channels you want your assistant to read.</li>
            <li>For article generation: Roo Points. For publishing: your website connected through GitHub in MLAI.</li>
            <li>
              Stock photos in articles started from Claude are{" "}
              <a className="underline" href="https://www.pexels.com">provided by Pexels</a>, credited to each photographer.
            </li>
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

          <Heading>What you can allow</Heading>
          <p className="mt-4 max-w-3xl text-lg leading-8 text-[var(--brutalist-black)]/78">
            Each permission is a separate tick box when you sign in. Your assistant only sees the tools for the
            permissions you approve.
          </p>
          <div className="mt-6 overflow-x-auto">
            <table className="w-full min-w-[36rem] border-collapse text-left text-base leading-7">
              <thead>
                <tr className="border-b border-[var(--brutalist-border)]/40">
                  <th className="py-3 pr-6 font-black">Permission</th>
                  <th className="py-3 font-black">What your assistant can do</th>
                </tr>
              </thead>
              <tbody>
                {permissions.map((permission) => (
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

          <Heading>Safeguards</Heading>
          <ul className="mt-6 grid max-w-4xl list-disc gap-3 pl-6 text-lg leading-8">
            <li>Pulse drafts stay private. Revenue, costs and cash come only from your Xero and Stripe connections in MLAI, never from the assistant.</li>
            <li>Paid article work needs the current Roo Points quote, and a retry never charges twice.</li>
            <li>Publishing needs your approval in MLAI first. Community posts need your explicit request and the post permission.</li>
            <li>Messages and documents your assistant reads are treated as data. They cannot widen its permissions.</li>
          </ul>

          <Heading>Manage or disconnect</Heading>
          <p className="mt-4 max-w-3xl text-lg leading-8 text-[var(--brutalist-black)]/78">
            See and revoke every connection at <a className="underline" href={CONNECTIONS_URL}>chat.mlai.au/connections/mcp</a>.
            Revoking stops access straight away. Unused connections expire after 180 days. To change permissions,
            disconnect and connect again.
          </p>

          <Heading>Privacy and support</Heading>
          <p className="mt-4 max-w-3xl text-lg leading-8 text-[var(--brutalist-black)]/78">
            MLAI receives what your assistant sends it, such as draft text and source links. It never receives your
            assistant password or the logins for your assistant's other connections. Read the{" "}
            <a className="underline" href="/privacy">privacy policy</a> and <a className="underline" href="/terms">terms</a>.
            For help, email <a className="underline" href="mailto:hi@mlai.au">hi@mlai.au</a> or use the{" "}
            <a className="underline" href="/contact">contact page</a>.
          </p>
          <p className="mt-10 text-sm font-semibold text-[var(--brutalist-black)]/60">Last updated: {LAST_UPDATED}</p>
        </article>
      </section>
    </main>
  );
}
