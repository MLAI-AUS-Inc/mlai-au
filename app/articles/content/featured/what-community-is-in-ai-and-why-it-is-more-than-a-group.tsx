import type { ReactNode } from 'react'
import { Home } from 'lucide-react'
import { DEFAULT_AUTHOR_KEY, getAuthorProfile, DEFAULT_AUTHOR_AVATAR_FALLBACK_URL } from '../../authors'
import { ArticleFAQ } from '../../../components/articles/ArticleFAQ'
import ArticleConversionCTA from '../../../components/articles/ArticleConversionCTA'
import { BASE_ARTICLE_SEO_CONFIG } from '../../seo-config'
import { ArticleHeroHeader } from '../../../components/articles/ArticleHeroHeader'
import { ArticleFooterNav } from '../../../components/articles/ArticleFooterNav'
import ArticleTocPlaceholder from '../../../components/articles/ArticleTocPlaceholder'
import { ArticleEventPreference } from '../../../components/articles/ArticleEventPreference'
import { DESK_READING_RECORD, PARTICIPATION_BLANK, PARTICIPATION_DOWNLOAD, PARTICIPATION_FIELDS, PARTICIPATION_PATH, PARTICIPATION_PROVENANCE, PUBLIC_CONTRIBUTIONS } from '../../../lib/community-participation'

export const useCustomHeader = true

const TOPIC = "What an AI community is: examples and your first contribution"
export const CATEGORY = "featured"
export const SLUG = "what-community-is-in-ai-and-why-it-is-more-than-a-group"
export const DATE_PUBLISHED = "2026-07-26"
export const DATE_MODIFIED = "2026-09-11"
export const DESCRIPTION = "See two public MLAI contributions, distinguish review from self-merge, and prepare a small contribution and permission-based follow-up for a suitable AI event."
const HERO_IMAGE = "https://firebasestorage.googleapis.com/v0/b/mlai-main-website.firebasestorage.app/o/content-factory%2FU05QPB483K9%2FMLAI-AUS-Inc%2Fmlai-au%2Fimages%2Fhero-224f0dfd-4f1d-493c-b646-bcc4df200d8d.jpg?alt=media&token=8d14687e-44aa-4fa4-a4c1-02c095ddc973"
const HERO_IMAGE_ALT = "Two people facing each other in conversation (illustrative image)"
export const FEATURED_FOCUS = "ai"

const AUTHOR_PROFILE = getAuthorProfile(DEFAULT_AUTHOR_KEY)
const AUTHOR = AUTHOR_PROFILE?.name ?? 'Dr Sam Donegan'
const AUTHOR_ROLE = AUTHOR_PROFILE?.role ?? AUTHOR_PROFILE?.credentials ?? 'Founder'
const AUTHOR_BIO = AUTHOR_PROFILE?.bio ?? ''
const AUTHOR_AVATAR = AUTHOR_PROFILE?.avatarUrl ?? DEFAULT_AUTHOR_AVATAR_FALLBACK_URL

interface FAQ {
  id: number
  question: string
  answer: ReactNode
}

type AuthorDetails = {
  name: string
  role: string
  bio: string
  avatarUrl: string
}

function AuthorBio({ author }: { author: AuthorDetails }) {
  const initials = author.name
    .split(/\s+/)
    .filter(Boolean)
    .slice(0, 2)
    .map((part) => part[0]?.toUpperCase() ?? '')
    .join('')
  return (
    <section className="rounded-3xl border border-slate-200 bg-slate-50 px-6 py-6">
      <div className="flex flex-col gap-4 sm:flex-row sm:items-center">
        <div
          role="img"
          aria-label={author.name}
          className="flex h-20 w-20 items-center justify-center rounded-full bg-slate-200 bg-cover bg-center text-lg font-semibold text-slate-700"
          style={author.avatarUrl ? { backgroundImage: `url(${author.avatarUrl})` } : undefined}
        >
          {author.avatarUrl ? null : initials}
        </div>
        <div>
          <p className="text-lg font-semibold text-slate-900">{author.name}</p>
          <p className="text-sm font-medium uppercase tracking-[0.18em] text-slate-500">{author.role}</p>
        </div>
      </div>
      {author.bio ? <p className="mt-4 text-base leading-7 text-slate-700">{author.bio}</p> : null}
    </section>
  )
}

export const faqItems: FAQ[] = [
  { id: 1, question: "Can an online AI group be a community?", answer: "Yes, an online AI group can be a community when members share a meaningful purpose, build relationships, and participate over time. A Discord server or mailing list alone is only a channel." },
  { id: 2, question: "Is attending one AI event enough to create community?", answer: "No, a single AI event can start connections, but community develops through repeated interaction, shared norms, and follow-through. People need reasons and opportunities to return and participate together." },
  { id: 3, question: "How can members contribute without being AI experts?", answer: "Members can contribute by asking thoughtful questions, sharing what they have tried, making introductions, helping at events, or creating space for others to participate. Useful contribution is not limited to technical expertise." },
  { id: 4, question: "Does a merged contribution prove that it was reviewed?", answer: "No. A merge records acceptance into the repository, but the author may have merged it themselves. Check the review history separately. Even another person's approval does not prove every behaviour was tested or establish attendance, payment or career outcomes." },
  { id: 5, question: "Does attending give me access to paid projects?", answer: "No. Event participation is separate from an application for paid work and does not guarantee introductions, contracts or a job. Choose an event for its stated learning or participation purpose." },
]

export const summaryHighlights = {
  heading: "Start with a question, not a membership count",
  intro: "A newcomer can learn from public work before choosing how to participate.",
  items: [
    { label: "Read a real contribution", description: "Two public MLAI changes show different records of contribution and response. Neither is a testimonial or proof of a job outcome." },
    { label: "Prepare something small", description: "Use the completed desk-reading example and editable record to separate your question, actual observations and proposed follow-up." },
    { label: "Choose a suitable next interaction", description: "Check the event's topic, prerequisites, location and format. Listening is a valid starting point; a contribution is optional." },
  ],
}

export const articleMeta = {
  title: TOPIC,
  topic: TOPIC,
  category: CATEGORY,
  slug: SLUG,
  description: DESCRIPTION,
  datePublished: DATE_PUBLISHED,
  dateModified: DATE_MODIFIED,
  author: AUTHOR,
  image: HERO_IMAGE,
  imageAlt: HERO_IMAGE_ALT,
  featuredFocus: FEATURED_FOCUS,
}



export default function ArticleContent() {
  const authorDetails = {
    name: AUTHOR,
    role: AUTHOR_ROLE,
    bio: AUTHOR_BIO,
    avatarUrl: AUTHOR_AVATAR,
  }

  return (
    <>
      <ArticleHeroHeader
        breadcrumbs={[
          { label: 'Home', href: '/', icon: Home },
          { label: 'Articles', href: "/articles" },
          { label: 'AI community participation', current: true },
        ]}
        title={TOPIC}
        headerBgColor="cyan"
        summary={summaryHighlights}
        heroImage={HERO_IMAGE}
        heroImageAlt={HERO_IMAGE_ALT}
      />

      <div data-cf-article-body className="prose prose-lg prose-slate mx-auto w-full min-w-0 max-w-4xl bg-transparent [overflow-wrap:anywhere] [&_th]:text-left [&_th]:p-3 [&_td]:p-3 [&_td]:align-top">
        <ArticleTocPlaceholder className="bg-transparent" />
        <section data-cf-component-id="section:what-community-is" data-cf-component-type="section" data-cf-component-label="Community and shared practice">
          <h2 id="what-community-is">What makes an AI group a community?</h2>
          <p>An AI community is people building ongoing relationships around learning about, using or making AI. A chat group is a channel; community depends on what people do together. For an Australian newcomer, look for opportunities to ask a question, contribute on your own terms and see what happens next—not just a large membership count.</p>
          <p>A community of practice is a narrower concept. Etienne and Beverly Wenger-Trayner describe three elements: a shared domain, interaction between members, and a developing practice of resources and experience. A website or shared job title alone does not establish it. Their framework is about collective learning, not a ranking of AI communities or proof of employment outcomes. <a href="https://www.wenger-trayner.com/introduction-to-communities-of-practice/">Read their June 2015 introduction</a>.</p>
          <p>You do not have to join a formal community of practice to benefit from a talk. A one-off event can be worthwhile, and you can listen before deciding whether you want a more active role. This guide is for curious participants, not a promise of expert mentoring or project placement.</p>
        </section>
        <section data-cf-component-id="section:public-contributions" data-cf-component-type="section" data-cf-component-label="Public contribution evidence">
          <h2 id="public-contributions">Two public MLAI contributions you can inspect</h2>
          <p>A pull request is a proposed change to a shared code repository. Its change view shows what was edited; its conversation shows recorded responses. A merge incorporates the change. You can read these public records without installing the project or submitting anything.</p>
          <p>The following records were checked on 10 September 2026. They show contribution and acceptance, with an important difference in the review history. They do not establish the contributors&apos; age, location, experience level, use of AI coding tools, motivation or whether they were paid.</p>
          <div role="region" aria-label="Public MLAI contribution comparison" tabIndex={0} className="max-w-full overflow-x-auto rounded-xl border border-slate-300 focus-visible:outline-2 focus-visible:outline-offset-2">
            <table className="w-full min-w-[52rem] table-fixed">
              <caption className="p-3 text-left text-sm">Public source comparison (UTC dates)</caption>
              <thead><tr><th>Contribution</th><th>What changed</th><th>Recorded response</th><th>What this supports—and does not</th></tr></thead>
              <tbody>{PUBLIC_CONTRIBUTIONS.map(row => <tr key={row.number} data-public-contribution={row.number}>
                <th scope="row"><a href={row.url}>{row.label} (#{row.number})</a><br /><span className="font-normal">By {row.author}<br /><time dateTime={row.mergedAt}>Merged {row.mergedAt.slice(0, 10)} UTC</time></span></th>
                <td>{row.change}</td><td>{row.response}</td><td>{row.limit}</td>
              </tr>)}</tbody>
            </table>
          </div>
          <p className="text-sm">On a small screen, scroll the table sideways to read each column. Keyboard users can focus the table region and use the arrow keys.</p>
          <p>The first record shows a contributor&apos;s proposal and a different maintainer&apos;s response. The second leaves a shared reference but does not show that exchange. That distinction is more informative than treating every contribution count as evidence of reciprocity. Neither record tells us whether a newcomer felt welcome or returned to an event.</p>
          <h3>Try a three-question reading exercise</h3>
          <p>Open either record and ask: what was contributed, who responded, and what outcome is actually documented? For the sidebar change, you do not need to understand every line of code to ask why a shortcut should ignore someone typing in a form.</p>
          <details id="reading-check" className="rounded-xl border border-slate-300 p-5">
            <summary className="cursor-pointer font-semibold">Compare your reading with the recorded evidence</summary>
            <ul>
              <li><strong>Contribution:</strong> #1586 changes navigation code; #1514 changes onboarding documentation.</li>
              <li><strong>Response:</strong> drsamdonegan approved #1586, then merged it. The approval contains no written explanation. #1514 was self-merged; no review was recorded.</li>
              <li><strong>Outcome:</strong> both changes were merged. That does not tell us whether either contributor attended an event, got paid, found a job or improved another person&apos;s experience.</li>
            </ul>
          </details>
        </section>
        <section data-cf-component-id="section:signals-of-real-ai-community" data-cf-component-type="section" data-cf-component-label="Choose a participation format">
          <h2 id="signals-of-real-ai-community">Choose the interaction you actually want</h2>
          <p>The following are suggested fit checks, not observations of every MLAI session. Verify the individual event listing and ask the organiser when the format is unclear.</p>
          <ul>
            <li><strong>Understand an idea:</strong> look for an introductory talk with questions. Check assumed knowledge, whether questions are supported, and local or online attendance.</li>
            <li><strong>Try something:</strong> look for a hands-on workshop. Check laptop, account, software, cost and access requirements; do not assume individual troubleshooting is included.</li>
            <li><strong>Compare a problem:</strong> look for a discussion or build session. Check whether work-in-progress sharing fits the agenda and what may be shown publicly.</li>
          </ul>
          <p>For a location-based shortlist, use the <a href="/articles/featured/where-to-find-ai-events-in-melbourne">Melbourne event guide</a> or <a href="/articles/featured/how-to-find-an-ai-and-tech-meetup-in-sydney">Sydney event guide</a>, then check the organiser&apos;s current listing. If you are planning participation for others, the <a href="/articles/featured/how-to-foster-community-engagement">organiser&apos;s feedback-cycle guide</a> answers that separate task.</p>
          <p>After attending, use observable signals: did you understand one idea better, receive a useful correction, or agree on a specific next exchange? A busy chat, large membership count or friendly first impression alone does not establish technical reliability or a suitable long-term fit.</p>
          <p>If a session pressures you to buy, share confidential work or accept unwanted contact, you can decline or leave. Ask the organiser about conduct and reporting arrangements rather than assuming membership makes a space safe.</p>
        </section>
        <section data-cf-component-id="section:ai-tools-and-human-trust" data-cf-component-type="section" data-cf-component-label="Sharing with permission">
          <h2 id="ai-tools-and-human-trust">Use AI assistance without overstating what happened</h2>
          <p>You might use an AI tool to organise your own non-sensitive notes or draft a follow-up. Check names, claims and promised actions yourself before sharing. A generated summary is not evidence that a speaker agreed with it, and an automated introduction is not the other person's consent to be contacted.</p>
          <p>Prefer a small public example you own over customer screenshots or private chat logs. If your contribution involves AI-generated code, explain what you tested and what remains uncertain. Helpful participation can also be a question, a correction or simply careful listening.</p>
        </section>

        <section data-cf-component-id="section:newcomer-plan" data-cf-component-type="section" data-cf-component-label="Your first participation plan">
          <h2 id="newcomer-plan">Your first participation plan</h2>
          <p>If you are AI-curious and unsure where to start, choose one manageable interaction rather than trying to become an expert before attending. The following is a suggested newcomer journey, not a report of an actual member's experience or a promise about every MLAI event.</p>
          <ol>
            <li><strong>Before choosing:</strong> write one question you want to explore. Read the event's topic, prerequisites, online/in-person format, timezone, cost and accessibility information. Ask the organiser about anything material that is unclear before registering.</li>
            <li><strong>At the session:</strong> briefly explain what you are curious about, listen to the answer and leave space for others. A beginner's specific question can be a contribution; you do not need to deliver an expert talk.</li>
            <li><strong>Offer something small:</strong> share a relevant public source, describe a test you tried, or identify a confusing instruction. Ask before taking over someone else's problem or offering an introduction.</li>
            <li><strong>Afterwards:</strong> follow up only where interest is mutual. Send the agreed resource or correction, not an unsolicited pitch or a message to everyone on an attendee list.</li>
            <li><strong>Decide whether to return:</strong> record what you learned and what still needs work. Choose a later relevant session if it helps; there is no obligation to attend repeatedly or provide unpaid work.</li>
          </ol>
          <h3>A contribution that does not require a client story</h3>
          <p><strong>Illustrative example:</strong> you try an openly available tutorial and find that one step is unclear. You can say, “I followed these instructions on this setup, expected this result and got this error. Is there a step I misunderstood?” Include only information you have permission to share. If you use an MLAI article lab, distinguish its synthetic exercise from a real customer deployment.</p>
          <p>A useful non-technical contribution might instead be a plain-language question about a claim in a talk: “What was measured, and what is still an assumption?” You are helping others understand the evidence, not claiming expertise you do not have.</p>
          <h3>A completed preparation record—not an attendance story</h3>
          <p>{PARTICIPATION_PROVENANCE} It demonstrates how to keep a proposed next step separate from something already done.</p>
          <dl aria-label="Completed desk-reading record" className="rounded-xl border border-slate-300 p-5">{PARTICIPATION_FIELDS.map((field, index) => <div key={field} className="mb-4 last:mb-0"><dt className="font-semibold">{field}</dt><dd className="ml-0 mt-1">{DESK_READING_RECORD[index]}</dd></div>)}</dl>
          <h3>Use the record for your own participation</h3>
          <pre className="max-w-full whitespace-pre-wrap break-words" aria-label="Community participation record">{PARTICIPATION_BLANK}</pre>
          <p><a href={PARTICIPATION_DOWNLOAD} download="mlai-community-participation-record.txt">Download the editable participation record (.txt)</a>. It includes the two source records, completed desk-reading example and blank fields. Open it in a text editor and update it after your interaction; it is saved locally, not submitted to MLAI.</p>
          <p>Keep names and contact details private, and obtain permission before publishing someone else's words, photo or work. Do not upload private conversations to an AI summariser without appropriate permission and data safeguards. Event attendance does not include guaranteed introductions, projects, jobs or individual advice.</p>
        </section>
        <ArticleEventPreference articlePath={PARTICIPATION_PATH} idPrefix="community" description="Choose a calendar preference for your next interaction. Only this preference travels to the Events page; your participation notes are not sent. This does not register you or guarantee a suitable session is available." />
        <div className="my-12 not-prose" data-cf-component-id="cta" data-cf-component-type="conversion-cta" data-cf-component-label="Newcomer event invitation">
          <ArticleConversionCTA articleSlug={CATEGORY + '/' + SLUG} config={BASE_ARTICLE_SEO_CONFIG['/articles/' + CATEGORY + '/' + SLUG].conversion!} events={[]} placement="article-inline" />
        </div>
        <div className="mt-12" data-cf-component-id={"faq"} data-cf-component-type={"faq"} data-cf-component-label={"FAQ"}>
          <ArticleFAQ items={faqItems} />
        </div>
      </div>

        <div data-cf-component-id={"author-bio"} data-cf-component-type={"author-bio"} data-cf-component-label={"About the Author"}>
          <AuthorBio author={authorDetails} />
        </div>

        <ArticleFooterNav backHref="/articles" topHref="#" />
    </>
  )
}
