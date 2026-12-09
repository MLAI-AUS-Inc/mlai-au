import type { Route } from "./+types/kindness";
import Sponsors from "~/components/kindness/Sponsors";
import { meta as page } from "~/data/kindness";
import tokensCss from "~/styles/kindness/tokens.css?url";
import shellCss from "~/styles/kindness/shell.css?url";
import sponsorsCss from "~/styles/kindness/sponsors.css?url";

export function meta({}: Route.MetaArgs) {
  return [
    { title: page.title },
    { name: "description", content: page.description },
    { property: "og:title", content: page.title },
    { property: "og:description", content: page.description },
    { property: "og:type", content: "website" },
    { property: "og:image", content: page.image },
    { property: "og:image:width", content: "1200" },
    { property: "og:image:height", content: "630" },
    { property: "og:image:alt", content: page.imageAlt },
    { name: "twitter:card", content: "summary_large_image" },
    { name: "twitter:title", content: page.title },
    { name: "twitter:description", content: page.description },
    { name: "twitter:image", content: page.image },
    { name: "theme-color", content: page.themeColor },
  ];
}

export const links: Route.LinksFunction = () =>
  [tokensCss, shellCss, sponsorsCss].map(href => ({ rel: "stylesheet", href }));

export default function KindnessRoute() {
  return (
    <main className="rk-page bg-[#def7fc]">
      <article className="mx-auto max-w-3xl px-6 py-14 text-slate-950 sm:py-20">
        <img src="/kindness/wordmark.webp" alt="" width="1400" height="609" className="mb-6 w-60" />
        <h1 className="text-4xl font-black">Hacks of Kindness 2026</h1>
        <p className="mt-5 text-xl">One day to build something a for-purpose business could use on Monday. That was the brief for Hacks of Kindness, the free December hackathon from Web Directions and MLAI.</p>
        <h2 className="mt-9 text-2xl font-bold">How the weekend worked</h2>
        <p className="mt-3">Friday 4 December was for meeting teammates and hearing the briefs in Sydney and Melbourne. Saturday’s build day included online teams. The pitch had a three-minute limit, so nobody needed a 40-slide deck. A demo and a clear explanation of who could use it were a better use of the time.</p>
        <p className="mt-4">The handover was part of the job. If you’re trying this with your own team, ask the person taking it over to run it while you watch. The first place they get stuck belongs in your instructions.</p>
        <p className="mt-6">For another build day, check the <a className="underline" href="/events">MLAI events calendar</a>. Preparing a demo? Our <a className="underline" href="/articles/featured/how-to-pitch-your-idea">pitch guide</a> will help you decide what fits in those three minutes.</p>
        <p className="mt-6"><a className="underline" href="#sponsors">Meet the partners</a> · <a className="underline" data-marketing-intent="member_app_click" href="/kindness/app">Participant portal</a> · <a className="underline" href="/hackathons">Other MLAI hackathons</a></p>
      </article>
      <Sponsors />
    </main>
  );
}
