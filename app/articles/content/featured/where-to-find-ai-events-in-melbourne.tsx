import { Home } from "lucide-react";
import { ArticleHeroHeader } from "~/components/articles/ArticleHeroHeader";
import ArticleConversionCTA from "~/components/articles/ArticleConversionCTA";
import MelbourneEventShortlist from "~/components/articles/MelbourneEventShortlist";
import { ArticleReferences } from "~/components/articles/ArticleReferences";
import ArticleTocPlaceholder from "~/components/articles/ArticleTocPlaceholder";
import { BASE_ARTICLE_SEO_CONFIG } from "~/articles/seo-config";
import { MELBOURNE_AI_EVENTS } from "~/lib/melbourne-ai-events";

export const useCustomHeader = true;
export const CATEGORY = "featured";
export const SLUG = "where-to-find-ai-events-in-melbourne";
export const DATE_PUBLISHED = "2026-06-21";
export const DATE_MODIFIED = "2026-10-29";
export const DESCRIPTION = "Compare source-checked Melbourne and online AI events by date, format, price and admission conditions, then make a practical shortlist before registering.";
const TITLE = "AI events in Melbourne: dated listings and a practical shortlist";
const HERO = "https://firebasestorage.googleapis.com/v0/b/mlai-main-website.firebasestorage.app/o/content-factory%2FU05QPB483K9%2FMLAI-AUS-Inc%2Fmlai-au%2Fimages%2Fhero-63ff824e-6618-4f4b-9b2b-bf426360399f.jpg?alt=media&token=bd28dfd2-ff9d-43bd-b416-dbacabf52574";
export const FEATURED_FOCUS = "ai";
export const articleMeta = { title: TITLE, topic: TITLE, category: CATEGORY, slug: SLUG, datePublished: DATE_PUBLISHED, dateModified: DATE_MODIFIED, description: DESCRIPTION, author: "Content Team", image: HERO, imageAlt: "Illustration accompanying a Melbourne AI event-selection guide", featuredFocus: FEATURED_FOCUS };
export const summaryHighlights = {
  heading: "Choose what you want to do, then check the actual session",
  intro: "For Melbourne readers curious about AI or startups who want a suitable in-person or online event.",
  items: [
    { label: "Where should I start?", description: "Compare the dated organiser listings below, then confirm the topic, level, time, ticket format and admission conditions at the source." },
    { label: "Is a future date enough?", description: "No. A session can be waitlisted, require host approval or offer different online and in-person tickets. This guide is not live ticket inventory." },
    { label: "What will I leave this page with?", description: "A shortlist record: one learning goal, a suitable format, the questions still to ask and an honest registration status." },
  ],
};
export const faqItems = [
  { id: 1, question: "Can I join a Melbourne AI event online?", answer: "Some organisers offer an online session or separate online ticket; check the individual listing. Confirm joining instructions, timing, captions and whether remote attendees can participate. A venue-based listing or livestream link does not mean every session is available online." },
  { id: 2, question: "Does a waitlist mean I have a place?", answer: "No. Keep a waitlist or host-approval request separate from confirmed admission, and do not commit to travel on the assumption that a place will become available." },
  { id: 3, question: "What should an AI-curious beginner choose?", answer: "Look for a topic you can explain, stated prerequisites and an activity you want to do. A discussion or demonstration may fit better than a technical workshop. Ask the organiser about experience level where it is unclear; event titles alone are not a reliable guide." },
];
export const SHORTLIST_RECORD = [
  "My goal / experience level / preferred format:",
  "Event and official listing:",
  "Organiser / date checked / start and end / timezone:",
  "Location or online joining instructions:",
  "Audience / prerequisites / what I will actually do:",
  "Ticket, travel and final cost / cancellation terms:",
  "Accessibility and participation questions:",
  "What I want to learn or contribute:",
  "Information still to confirm / organiser response:",
  "Registration: not submitted / pending / waitlisted / confirmed:",
  "Decision and why / after-event learning and agreed follow-up:",
].join("\n");

export default function ArticleContent() {
  return <>
    <ArticleHeroHeader breadcrumbs={[{ label: "Home", href: "/", icon: Home }, { label: "Articles", href: "/articles" }, { label: TITLE, current: true }]} title={TITLE} titleHighlight="a practical shortlist" headerBgColor="cyan" summary={summaryHighlights} heroImage={HERO} heroImageAlt={articleMeta.imageAlt} />
    <ArticleTocPlaceholder className="bg-transparent" />
    <div data-cf-article-body className="mx-auto min-w-0 max-w-5xl px-4 py-8 prose prose-lg prose-indigo [&_h2]:scroll-mt-28 [&_section]:scroll-mt-28">
      <section id="intro" data-cf-component-id="section:intro" data-cf-component-type="section" data-cf-component-label="Choose a useful session">
        <p><strong>Start with one thing you want to learn, discuss or try—not a list of every event with AI in its title.</strong> A participant-led discussion, a hackathon and a founder workshop offer different kinds of participation. The comparison below helps you choose between them without assuming you want to hire a developer, take contract work or raise capital.</p>
        <p>Three upcoming listings were checked against public organiser pages and Luma event records on <time dateTime="2026-10-29">29 October 2026</time>. MLAI organises two and is the Melbourne community partner for Stranger Builds. The six September records remain dated historical examples. This small selection is not a quality ranking; no attendance, ticket purchase or attendee outcomes are claimed.</p>
        <p><a href="#melbourne-event-shortlist">Compare current listings</a> or <a href="#shortlist-record">start your shortlist worksheet</a>. For broader founder resources, use the <a href="/articles/featured/startups-in-melbourne-for-ai-builders-and-new-founders">Melbourne AI founder starting guide</a>.</p>
      </section>

      <section id="event-type" data-cf-component-id="section:event-type" data-cf-component-type="section" data-cf-component-label="Match participation to your goal">
        <h2>Choose the participation you need</h2>
        <ul>
          <li><strong>A specific question:</strong> consider office hours. Bring a short, shareable description of what you tried and where you are stuck; discussion time and follow-up are not guaranteed.</li>
          <li><strong>An introduction to a use case:</strong> a panel or demo can give you vocabulary and questions. Check whether the session is accessible to non-specialists and whether you can ask questions.</li>
          <li><strong>Technical discussion:</strong> inspect the talk topics and prerequisites. An engineering night is not automatically a supervised workshop, recruitment opportunity or chance to build a portfolio project.</li>
          <li><strong>Hands-on building:</strong> look for explicit code-along time, provided materials, setup instructions and laptop requirements. The Stranger Builds listing describes a hackathon; check its actual requirements rather than expecting a supervised class.</li>
        </ul>
        <p>For remote participation, compare the actual online ticket—not the cheapest ticket on the page. Ask whether Q&A, captions or a recording are included, and check the displayed timezone. “Online” removes travel, not every access or scheduling constraint.</p>
      </section>

      <div id="melbourne-event-shortlist" data-cf-component-id="section:dated-listings" data-cf-component-type="section" data-cf-component-label="Dated Melbourne and online event comparison">
        <MelbourneEventShortlist />
      </div>

      <section id="past-listings" data-cf-component-id="section:conference-calendars" data-cf-component-type="section" data-cf-component-label="Past-date examples">
        <h2>Two old listings not to mistake for the next event</h2>
        <p>At the 10 September review, <a href="https://australia.theaisummit.com/">The AI Summit Australia</a> still advertised <strong>7–9 September 2026</strong> at MCEC, and <a href="https://enterpriseai-mel.coriniumintelligence.com/">Enterprise AI Melbourne</a> listed <strong>2 September 2026</strong>. Both sets of dates had passed. Their surviving booking buttons do not establish a later edition. Select “Include past-date examples” above to inspect the historical comparison.</p>
        <p>A passed date is not evidence that an event was cancelled or that its organiser is inactive. It simply removes that listing from a future-event shortlist until a new dated event is verified. Do not shift the year or assume an annual recurrence to keep a guide looking current.</p>
      </section>

      <section id="research-hubs" data-cf-component-id="section:research-hubs" data-cf-component-type="section" data-cf-component-label="Sources to check when no listing fits">
        <h2>Where to look if these dates or topics do not fit</h2>
        <p><a href="https://www.melbconnect.com.au/ai-melbourne/colloquium-series">Melbourne Connect's AI Colloquium Series</a> is a research-talk discovery route. Open an individual event to check the date, public access, prerequisites and format; a series description is not a verified next session. Its <a href="https://www.melbconnect.com.au/innovation-week">Innovation Week programme</a> listed 7–11 September 2026 and a livestream link at this review, but that does not establish remote access to every session or a future programme after those dates.</p>
        <p>The <a href="https://globalai.community/chapters/melbourne/">Global AI Melbourne chapter</a> described an AI learning community but showed <strong>no upcoming events</strong> when checked on 10 September. That is a useful follow-up source, not an invented recurring booking. If a specialist calendar has no suitable event, broaden the search using the <a href="/articles/featured/best-meetup-websites-for-ai-and-startup-communities-in-australia">Australian meetup-platform comparison</a> or the <a href="/articles/featured/how-to-find-networking-events">event search and follow-up routine</a>. For Sydney, use the separate <a href="/articles/featured/how-to-find-an-ai-and-tech-meetup-in-sydney">Sydney finder</a>.</p>
      </section>

      <section id="worked-shortlist" data-cf-component-id="section:worked-shortlist" data-cf-component-type="section" data-cf-component-label="Fictional worked event decision">
        <h2>Historical worked choice: interested in the topic, unable to travel</h2>
        <p><strong>Fictional September decision, not a current booking recommendation or an attendee account:</strong> an AI-curious Melbourne office worker wants to understand healthcare applications, has an AUD $20 ticket budget and cannot travel on 15 September. A discussion fits better than a coding class.</p>
        <p>In the reviewed <a href="https://luma.com/mlai-nu4n">AI Hype to Practice listing</a>, Standard was AUD $24.60, while Join Online was AUD $12.50. The cheaper early-bird ticket was sold out. The reader provisionally chooses the online option—not because it promises the same experience as attending in person, but because it could meet the topic, travel and budget constraints.</p>
        <p><strong>The next action is to check, not to claim a booking:</strong> confirm online joining instructions, participation in Q&A, captions, final charges and cancellation terms. The overall event window is three hours; the description separately mentions a 90-minute panel plus Q&A and networking. Do not assume all three hours are streamed. Registration is <strong>not submitted</strong>, and attendance or learning outcomes are <strong>not observed</strong>.</p>
        <p>A useful question to take is: “What evidence would distinguish a helpful administrative AI workflow from an impressive demonstration?” Keep examples synthetic or permission-cleared, without sharing patient, customer or employer information.</p>
      </section>

      <section id="shortlist-record" aria-label="Event shortlist worksheet" data-cf-component-id="resource-cta:event-shortlist-resource" data-cf-component-type="resource-cta" data-cf-component-label="Event shortlist worksheet">
        <h2>Copy an event shortlist before registering</h2>
        <p>Use one record per candidate. Keep “pending approval”, “waitlisted” and “confirmed” separate. Contact the organiser about unresolved accessibility or participation needs before you commit. The downloadable text file contains a blank worksheet and the complete fictional decision above; it does not contain live ticket data.</p>
        <pre className="max-w-full whitespace-pre-wrap break-words"><code>{SHORTLIST_RECORD}</code></pre>
        <p><a href="/downloads/melbourne-event-shortlist.txt" download>Download the shortlist worksheet and worked example (TXT)</a></p>
        <p>After an event, record one useful takeaway and any follow-up that was actually agreed. Do not treat attendance as consent to add participants to a sales list, or as proof you found a customer, cofounder or job.</p>
      </section>

      <div data-cf-component-id="cta" data-cf-component-type="company-cta" data-cf-component-label="Choose a relevant MLAI event">
        <p>Your shortlist now has a goal, format and unanswered questions. The MLAI events link carries your Melbourne-in-person or online preference into the events page, where you can change or clear it. The events page retains that preference as a reminder; its full calendar is not filtered by format. Confirm the actual ticket format and admission on the organiser's page; your preference is not a reservation.</p>
        <ArticleConversionCTA articleSlug="featured/where-to-find-ai-events-in-melbourne" config={BASE_ARTICLE_SEO_CONFIG["/articles/featured/where-to-find-ai-events-in-melbourne"].conversion!} events={[]} placement="article-inline" />
      </div>

      <section id="method" data-cf-component-id="section:method" data-cf-component-type="section" data-cf-component-label="Source and maintenance method">
        <h2>How this comparison is maintained</h2>
        <p>We added three organiser-backed October/November listings and retained six September examples with their original check dates. The two 31 October events overlap; do not plan to attend both full programmes. The fundraising event has a 10 am listing start and 10:30 am description start, so its card exposes that conflict for confirmation. Selection is editorial, not a popularity or satisfaction score. Dates and admission screens are separate evidence: generic event metadata can say “scheduled” while the visible screen is waitlisted, and a venue-based event can still have a separate online ticket.</p>
        <p>Prices are the displayed amounts at the source check, not verified final checkout totals. Exact locations are not inferred from a conflicting directory when the registration page withholds the address. Accessibility, stream quality and actual attendee experience remain unverified. Source checking is not an independent event review.</p>
        <p>MLAI editorial owns this record. Recheck individual sources by <time dateTime="2026-11-05">5 November 2026</time>, and sooner following a reported change. The page marks old time windows and overdue checks without changing its recorded review date. A new review must update the affected facts and sources, not merely refresh the article's year.</p>
      </section>
      <ArticleReferences heading="Organiser sources and discovery routes" references={[
        ...MELBOURNE_AI_EVENTS.map((event, index) => ({ id: index + 1, title: event.name + " — organiser listing", href: event.sourceUrl, publisher: event.organiser, category: "Organiser statement; checked " + event.checkedAt.slice(0, 10) })),
        { id: 100, title: "Enterprise AI Melbourne — historical registration packages", href: "https://enterpriseai-mel.coriniumintelligence.com/registration-packages", publisher: "Corinium", category: "Published price and eligibility, not a current offer" },
        { id: 101, title: "AI Colloquium Series", href: "https://www.melbconnect.com.au/ai-melbourne/colloquium-series", publisher: "Melbourne Connect", category: "Research-talk discovery route" },
        { id: 102, title: "Innovation Week programme", href: "https://www.melbconnect.com.au/innovation-week", publisher: "Melbourne Connect", category: "Dated programme; session-level access requires checking" },
        { id: 103, title: "Global AI Melbourne chapter", href: "https://globalai.community/chapters/melbourne/", publisher: "Global AI Community", category: "Chapter listing, not a verified upcoming event" },
      ]} />
    </div>
  </>;
}
