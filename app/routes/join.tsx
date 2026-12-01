import { redirect, useLoaderData, type MetaFunction } from "react-router";
import {
  canonicalJoinPath,
  memberJoinUrl,
  memberSignInUrl,
  normalizeMemberJoinIntent,
  type MemberJoinIntent,
} from "~/lib/member-entry";

const responseHeaders = {
  "Cache-Control": "no-store",
  "Referrer-Policy": "no-referrer",
};

export function loader({ request }: { request: Request }) {
  const url = new URL(request.url);
  const selectedIntent = normalizeMemberJoinIntent(url.searchParams.get("intent"));
  const canonical = canonicalJoinPath(selectedIntent);
  if (`${url.pathname}${url.search}` !== canonical) {
    throw redirect(canonical, { status: 302, headers: responseHeaders });
  }
  return { selectedIntent };
}

export function headers() {
  return responseHeaders;
}

export const meta: MetaFunction = () => [
  { title: "Join the MLAI community | MLAI" },
  { name: "description", content: "Join Australia's AI community. Learn, meet other builders, volunteer or work on your startup with one MLAI community account." },
  { tagName: "link", rel: "canonical", href: "https://mlai.au/join" },
];

const options: { intent: MemberJoinIntent; title: string; description: string }[] = [
  { intent: "explore", title: "Explore the community", description: "Meet people building and learning with AI." },
  { intent: "learn", title: "Learn with others", description: "Find conversations, shared experience and people to learn alongside." },
  { intent: "volunteer", title: "Get involved as a volunteer", description: "Explore opportunities and ways to contribute." },
  { intent: "startup", title: "Build my startup", description: "Continue into My startup with your existing company or a new idea." },
];

export default function Join() {
  const { selectedIntent } = useLoaderData<typeof loader>();
  return (
    <main className="min-h-screen bg-[var(--brutalist-beige)] px-5 py-16 lg:pl-[260px] lg:pr-12">
      <div className="mx-auto max-w-5xl">
        <p className="text-sm font-bold uppercase tracking-widest text-black/60">The MLAI community</p>
        <h1 className="mt-4 max-w-3xl text-5xl font-black tracking-tight sm:text-7xl">Find your people. Build what comes next.</h1>
        <p className="mt-6 max-w-2xl text-lg leading-8 text-black/75">
          Join MLAI to learn, connect and contribute to Australia's AI community.
          You'll continue in our member app to verify your email and complete your community profile.
        </p>
        <a href={memberJoinUrl(selectedIntent)} className="mt-8 inline-flex min-h-12 items-center rounded-full bg-black px-7 py-4 font-bold text-white hover:bg-black/80 focus-visible:outline-2 focus-visible:outline-offset-4">
          {selectedIntent === "volunteer" ? "Continue to Volunteer" : selectedIntent === "startup" ? "Continue to My startup" : "Continue to MLAI"}
          <span aria-hidden="true" className="ml-3">→</span>
        </a>
        <p className="mt-5 text-sm text-black/70">Already joined the community? <a href={memberSignInUrl()} className="font-bold underline underline-offset-4">Member sign in</a></p>

        <section className="mt-16" aria-labelledby="join-purpose">
          <h2 id="join-purpose" className="text-3xl font-bold tracking-tight">What brings you to MLAI?</h2>
          <p className="mt-3 text-black/70">Choose where you'd like to start. You can explore other member sections later.</p>
          <div className="mt-6 grid gap-4 sm:grid-cols-2">
            {options.map(option => (
              <a key={option.intent} href={memberJoinUrl(option.intent)} className="group rounded-3xl border border-black/15 bg-white p-7 transition-colors hover:bg-black/5 focus-visible:outline-2 focus-visible:outline-offset-4">
                <h3 className="text-xl font-bold">{option.title} <span aria-hidden="true">→</span></h3>
                <p className="mt-3 leading-7 text-black/70">{option.description}</p>
              </a>
            ))}
          </div>
        </section>

        <section className="mt-12 rounded-3xl border border-black/10 p-7" aria-labelledby="joining-next">
          <h2 id="joining-next" className="text-2xl font-bold">One account, a simple start</h2>
          <ol className="mt-5 list-decimal space-y-3 pl-5 leading-7 text-black/75">
            <li>Verify your email with a six-digit code in the member app.</li>
            <li>Complete the short community joining step with your name and the current community terms.</li>
            <li>Continue to your chosen section, subject to the existing membership and access rules.</li>
          </ol>
          <p className="mt-5 leading-7 text-black/70">Optional interests and newsletter preferences can be managed in Settings. Use the same email if you already have an MLAI account.</p>
        </section>
      </div>
    </main>
  );
}
