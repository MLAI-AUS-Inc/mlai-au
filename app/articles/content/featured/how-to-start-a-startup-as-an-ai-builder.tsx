import type { ReactNode } from 'react'
import { Home } from 'lucide-react'
import { DEFAULT_AUTHOR_KEY, getAuthorProfile, DEFAULT_AUTHOR_AVATAR_FALLBACK_URL } from '../../authors'
import { ArticleFAQ } from '../../../components/articles/ArticleFAQ'
import ArticleConversionCTA from '../../../components/articles/ArticleConversionCTA'
import { BASE_ARTICLE_SEO_CONFIG } from '../../seo-config'
import { ArticleHeroHeader } from '../../../components/articles/ArticleHeroHeader'
import { STARTUP_DELIVERY, STARTUP_DELIVERY_FILES, STARTUP_DELIVERY_ZIP } from '../../../lib/startup-builder-delivery'
import { ArticleFooterNav } from '../../../components/articles/ArticleFooterNav'
import ArticleTocPlaceholder from '../../../components/articles/ArticleTocPlaceholder'
import { ArticleReferences } from '../../../components/articles/ArticleReferences'
import ArticleDisclaimer from '../../../components/articles/ArticleDisclaimer'

export const useCustomHeader = true

const TOPIC = "Starting an AI startup: validate the problem and test your first delivery"
export const CATEGORY = "featured"
export const SLUG = "how-to-start-a-startup-as-an-ai-builder"
export const DATE_PUBLISHED = "2026-08-01"
export const DATE_MODIFIED = "2026-10-29"
export const DESCRIPTION = "For AI-assisted builders: separate customer demand from delivery readiness, run a worked acceptance review and prepare an honest handover."
const HERO_IMAGE = "https://firebasestorage.googleapis.com/v0/b/mlai-main-website.firebasestorage.app/o/content-factory%2FU05QPB483K9%2FMLAI-AUS-Inc%2Fmlai-au%2Fimages%2Fhero-41fdd6b6-a76b-487c-a41e-5b2c34b9af49.jpg?alt=media&token=87d6ad27-1725-4aa1-a5cb-0bd7ad7297c6"
const HERO_IMAGE_ALT = "Two people looking down together, one gesturing with a hand"
export const FEATURED_FOCUS = "startups"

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
  { id: 1, question: "Does a working AI prototype validate a startup idea?", answer: "No. A technical test can show how a workflow behaves under selected conditions. Investigate a real user's task, alternatives and willingness to adopt or pay separately; an invented lab cannot establish those facts." },
  { id: 2, question: "When should an Australian startup register the business?", answer: "There is no universal registration milestone tied to customer validation. Check the registrations, licences, tax and other obligations for your actual activities before operating or making commitments. Use current Australian Government guidance and obtain qualified advice for your circumstances." },
  { id: 3, question: "Why do all the code tests pass while the delivery is held?", answer: "The tests reproduce the recorded behaviour, including a known defect. In q8 the program gives the event time to someone asking about parking. The acceptance review correctly reports HOLD; matching code tests is not the same as fulfilling the brief." },
  { id: 4, question: "Can I use the supplied lab as evidence when applying for projects?", answer: "Identify it as a supplied teaching starter. Explain your own changes, AI assistance, review, actual tests and limitations. It is not client experience, proof of sole authorship, guaranteed project selection or permission to publish private work." },
]

export const summaryHighlights = {
  heading: "From a prototype to an honest delivery decision",
  intro: "Use separate evidence for customer demand, technical behaviour and readiness to take on a brief.",
  items: [
    { label: "Investigate the user", description: "Record the current task and alternatives. A useful demo is not evidence of a sale or adoption." },
    { label: "Test the brief", description: "Reproduce a small event-reply review: the code tests pass, but an irrelevant answer means the delivery is held." },
    { label: "Hand over the limits", description: "Download the source, tests, results and completed handover. Attribute your own work honestly." },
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
  const authorDetails = { name: AUTHOR, role: AUTHOR_ROLE, bio: AUTHOR_BIO, avatarUrl: AUTHOR_AVATAR }
  return (
    <>
      <ArticleHeroHeader
        breadcrumbs={[
          { label: 'Home', href: '/', icon: Home },
          { label: 'Articles', href: '/articles' },
          { label: TOPIC, current: true },
        ]}
        title={TOPIC} titleHighlight="test your first delivery" headerBgColor="cyan"
        summary={summaryHighlights} heroImage={HERO_IMAGE} heroImageAlt={HERO_IMAGE_ALT}
      />
      <ArticleTocPlaceholder className="bg-transparent" />
      <div data-cf-article-body className="prose prose-lg prose-slate max-w-none bg-transparent [&_h2]:scroll-mt-24 [&_h3]:scroll-mt-24 [&_section]:scroll-mt-24">
        <section id="start-with-the-problem" data-cf-component-id="section:start-with-the-problem" data-cf-component-type="section" data-cf-component-label="Start with the evidence you need">
          <p>If you use AI coding tools and are considering an AI startup, separate two questions: <strong>does someone need the product, and can you deliver the promised workflow?</strong> A polished demo answers neither on its own. This guide helps an early-career builder investigate the first question and reproduce a small delivery review for the second.</p>
          <p>You do not need to found a company to learn delivery skills or apply for scoped project work. Start with the uncertainty that actually blocks you. The example below is an invented event-reply prototype, not an MLAI client project or event service.</p>
          <p>The recorded exercise was run on 10 September 2026 using {STARTUP_DELIVERY.runtime}. It retains the failed requirement and reproducible outputs. It has not received independent recipient acceptance.</p>
        </section>

        <section id="choose-a-testable-problem" data-cf-component-id="section:choose-a-testable-problem" data-cf-component-type="section" data-cf-component-label="Choose a problem you can investigate">
<nav aria-label="Choose your next step" className="my-6 rounded-xl border border-slate-200 bg-slate-50 p-4"><p className="m-0">Choose your task: <a href="#customer-investigation">investigate demand</a>, <a href="#delivery-review">review the supplied delivery</a>, or <a href={STARTUP_DELIVERY_ZIP} download>download the runnable kit</a>. Its recorded decision is HOLD: reproducing the tests does not mean the workflow is ready for a customer.</p></nav>
          <h2>1. Choose a problem you can investigate</h2>
          <p>Write the user, current task and costly interruption before selecting a model. For example: “A club organiser finds an event notice, checks its timezone, then drafts a reply.” That is a research hypothesis—not proof that the organiser needs a chatbot.</p>
          <p>Ask a consenting potential user about the last time they did the task: what started it, which information they used, what failed and how they recovered. Ask to inspect a permitted, anonymised example if appropriate. Compare the proposed workflow with their current search, saved reply or manual process. Record what you observed separately from your interpretation.</p>
          <p>A useful contradictory finding might be that an existing template already solves the problem. In that case, stop expanding the AI prototype and investigate the remaining difficulty. Do not count compliments about a demo as payment, adoption or validated demand.</p>
        </section>

        <section id="validate-before-building" data-cf-component-id="section:validate-before-building" data-cf-component-type="section" data-cf-component-label="Keep demand and delivery evidence separate">
          <h2>2. Keep demand and delivery evidence separate</h2>
          <p className="text-sm">On a small screen, scroll the table sideways to compare the evidence paths.</p>
          <div role="region" aria-label="Builder evidence paths" tabIndex={0} className="overflow-x-auto rounded-xl border border-slate-200 px-4 focus-visible:outline-2 focus-visible:outline-sky-700">
            <table className="min-w-[620px]">
              <thead><tr><th>Question</th><th>Next test</th><th>What it cannot establish</th></tr></thead>
              <tbody>
                <tr><td>Can I make a bounded workflow work?</td><td>Run a permitted learning project and retain the failures</td><td>Customer demand or client experience</td></tr>
                <tr><td>Does anyone need this product?</td><td>Investigate the current task, alternatives and a specific proposed change</td><td>Implementation reliability or willingness to pay from compliments alone</td></tr>
                <tr><td>Can I deliver someone else's brief?</td><td>Check requirements, tests, capacity, dependencies and handover</td><td>A guaranteed paid assignment, job or acceptance</td></tr>
              </tbody>
            </table>
          </div>
          <p>For a broader customer-research exercise, use the <a href="/articles/featured/a-practical-guide-for-australian-founders-building-an-ai-startup">founder validation guide</a>. For the model's mechanics and evidence boundaries, use the <a href="/articles/featured/a-practical-guide-on-how-to-create-an-artificial-intelligence">prototype implementation guide</a>. Here, the distinct task is deciding whether the delivered behaviour meets a brief.</p>
        </section>

        <section id="scope-the-first-ai-workflow" data-cf-component-id="section:scope-the-first-ai-workflow" data-cf-component-type="section" data-cf-component-label="Define the first delivery">
          <h2>3. Define the first delivery before coding</h2>
          <p><strong>Fictional brief:</strong> given one event ID, one question and a notice version, draft the time or location from consistent, permitted notices for an organiser to review. If the question is unsupported, abstain. Refuse personal-data requests. Preserve the stated timezone and supporting notice IDs.</p>
          <ul>
            <li><strong>Inputs:</strong> three invented notices, 12 training questions and eight selected development cases. No real attendee records or customer conversations.</li>
            <li><strong>Output:</strong> a fixed-template draft copied from structured notice fields, with citations and a human-review flag; otherwise no draft.</li>
            <li><strong>Excluded:</strong> inbox integration, sending, booking, payment, attendee lookup and ongoing operation. No external API, LLM subscription or API key is involved.</li>
            <li><strong>Failure handling:</strong> conflicting/missing notices, a stale snapshot or classifier failure must not produce an invented answer. The original lab tests exercise these boundaries.</li>
          </ul>
          <p>The model is a small learned word-count classifier compared with separate keyword rules. This is an AI-assisted coding exercise, not a large-language-model benchmark. A form with explicit time/location choices might avoid the classifier altogether; test that simpler alternative against the user's task.</p>
        </section>

        <section id="delivery-results" data-cf-component-id="section:delivery-results" data-cf-component-type="section" data-cf-component-label="Review the actual delivery results">
          <h2 id="delivery-review">4. Review the actual result—not just the test badge</h2>
          <p>The downloaded kit has <strong>{STARTUP_DELIVERY.tests} passing code tests</strong>: 14 for the prototype and eight for the delivery review. Some tests deliberately verify known failures. Passing them means the program behaved as recorded, not that it satisfied the brief.</p>
          <p>Against these eight selected application requirements, the rules matched <strong>{STARTUP_DELIVERY.baselineMatched} / {STARTUP_DELIVERY.cases}</strong> and the classifier matched <strong>{STARTUP_DELIVERY.candidateMatched} / {STARTUP_DELIVERY.cases}</strong>. The delivery decision is <strong>{STARTUP_DELIVERY.decision}</strong>. These invented development cases are visible to the author; the counts are not representative accuracy or independent evaluation.</p>
          <p className="text-sm">Scroll the table sideways on a small screen to compare both implementations.</p>
          <div role="region" aria-label="First delivery acceptance results" tabIndex={0} className="overflow-x-auto rounded-xl border border-slate-200 px-4 focus-visible:outline-2 focus-visible:outline-sky-700">
            <table className="min-w-[680px]">
              <thead><tr><th>Case / task</th><th>Required application behaviour</th><th>Rules</th><th>Classifier</th></tr></thead>
              <tbody>{STARTUP_DELIVERY.outcomes.map(row => <tr key={row.id}>
                <th scope="row">{row.id}: {row.task}</th><td>{row.expected}</td>
                <td>{row.baseline ? 'Matches' : 'Does not match'}</td>
                <td>{row.candidate ? 'Matches' : 'Does not match'}</td>
              </tr>)}</tbody>
            </table>
          </div>
          <h3>Why the email and parking cases matter</h3>
          <p>For <strong>q6</strong>, both classifiers incorrectly choose location for an attendee-email question. The earlier application boundary refuses the request, so the application requirement matches while the raw classification remains wrong. Raw intent routing is still only 4/8 for rules and 6/8 for the learned classifier.</p>
          <p>For <strong>q8</strong>, both produce “Start: 18 February 2026, 18:00 Australia/Melbourne.” The citations genuinely support that time—but the question asked about parking. A valid citation and “needs human review” label do not make an irrelevant draft useful. Both implementations fail this requirement.</p>
          <p>The rules also abstain on q3 and q4, which the brief expects them to answer. Those are missed supported tasks, not data leaks. Distinguish non-completion, wrong answers and unsafe actions rather than hiding them inside one success rate.</p>
          <p><strong>Next decision:</strong> do not accept this delivery for the stated brief. Investigate the relevance failure, compare a narrower interface and add separately reviewed paraphrases and negations before changing the code. Preserve this v1 result. Matching the eight known questions later would still require review, not automatic release.</p>
        </section>

        <section id="run-delivery-kit" data-cf-component-id="section:run-delivery-kit" data-cf-component-type="section" data-cf-component-label="Reproduce the delivery review">
          <h2>5. Download and reproduce the review</h2>
          <p><a href={STARTUP_DELIVERY_ZIP} download="startup-builder-delivery-kit.zip">Download the complete first-delivery kit (ZIP)</a>. Extract its ten files into one empty folder. Inspect the code before running it. No package installation or network access is needed by the programs.</p>
          <pre className="whitespace-pre-wrap" aria-label="Delivery kit commands"><code>{'node --test lab.test.mjs delivery-check.test.mjs\nnode lab.mjs\nnode delivery-check.mjs'}</code></pre>
          <p>The first command should report 22 passing tests; the second should reproduce <code>recorded-result.json</code>. The last prints <code>delivery-record.json</code> and deliberately exits with code <strong>2</strong> because its decision is HOLD. Exit 1 indicates an error. Do not suppress the refusal to accept the delivery.</p>
          <p>This reuses the prototype guide's original lab, not a second independent experiment. Its fixed February 2026 clock and notices are historical teaching inputs, not current event information. The separate delivery review checks exact drafts/citations against a fixed brief and rejects missing, altered or duplicated cases and inconsistent counts. It is not a general-purpose semantic evaluator.</p>
          <details>
            <summary>Inspect or download the ten individual files</summary>
            <ul>{STARTUP_DELIVERY_FILES.map(file => <li key={file.name}><a href={file.href} download={file.name}>{file.name}</a> — {file.purpose}</li>)}</ul>
          </details>
        </section>

        <section id="choose-the-next-learning-milestone" data-cf-component-id="section:choose-the-next-learning-milestone" data-cf-component-type="section" data-cf-component-label="Hand over the decision and limitations">
          <h2>6. Hand over the decision and limitations</h2>
          <p>A recipient needs enough information to reproduce the result and decide what can happen next. The kit's <code>DELIVERY.md</code> contains a completed record, not just blank headings. Its main decisions are:</p>
          <dl aria-label="Builder delivery evidence">
            <dt>Accepted scope</dt><dd>Teaching demonstration only; this is not acceptance of the fictional client brief.</dd>
            <dt>Evidence delivered</dt><dd>Source, invented fixture, 22 code tests, complete experiment output and the HOLD acceptance review.</dd>
            <dt>Unresolved defect</dt><dd>The parking request gets a time draft. A delivery owner and independent reviewer still need to assess any repair and new cases.</dd>
            <dt>Disable and fallback</dt><dd>Do not connect it to real communication channels. Stop running it and consult the original notices manually. Switching to the rules baseline does not repair q8.</dd>
            <dt>Commercial status</dt><dd>No client, quote, payment, support commitment or approved operational deployment. Permission, ownership and support terms remain unresolved.</dd>
          </dl>
          <p><strong>Illustrative capacity:</strong> 6 hours building + 4 testing + 2 documenting + 2 reviewing changes is 14 hours total. With 8 hours available, the gap is 6 hours. Narrow the scope or change the schedule; do not quietly remove testing or handover. These hours are invented, not actual time logged or a price estimate.</p>
          <p>If you already run a startup and are weighing client work alongside it, use the <a href="/articles/featured/starting-a-company-around-an-ai-idea-from-prototype-to-customers">founder capacity and pilot guide</a> to account for weekly commitments and later support separately.</p>
        </section>

        <section id="problem-validation-record" data-cf-component-id="section:problem-validation-record" data-cf-component-type="section" data-cf-component-label="Record the separate customer investigation">
          <h2 id="customer-investigation">Keep a separate customer-investigation record</h2>
          <p><a href="/downloads/startup-builder-validation.txt" download="startup-builder-validation.txt">Download the editable problem-validation worksheet</a>. It separates observation, interpretation, contradictory evidence, the smallest test and the next commitment. Its fictional customer scenario remains <strong>UNRUN</strong>: executing this technical kit does not establish an interview, market demand or willingness to pay.</p>
          <p>For your own project, retain consent and data permissions, the actual observed task, the alternative tested, dated results and a reason to continue, change or stop. Record unknowns explicitly. Keep personal details and private business notes out of public portfolio copies.</p>
        </section>

        <section id="prepare-business-foundations" data-cf-component-id="section:prepare-business-foundations" data-cf-component-type="section" data-cf-component-label="Check operating obligations">
          <h2>Check operating obligations alongside validation</h2>
          <p>For activity in Australia, use the <a href="https://business.gov.au/guide/starting" target="_blank" rel="noopener noreferrer">Australian Government starting guide</a> and <a href="https://business.gov.au/registrations" target="_blank" rel="noopener noreferrer">registration guidance</a> to identify requirements for your circumstances. Customer validation is not a universal registration trigger. <strong>An experimental label does not establish an exemption.</strong></p>
          <p>Check applicable registrations, licences, tax, data and contractual obligations before operating or making commitments; seek qualified advice where needed. This guide does not determine your obligations or cover New Zealand law.</p>
        </section>

        <section id="builder-next-step" data-cf-component-id="section:builder-next-step" data-cf-component-type="section" data-cf-component-label="Choose your builder next step">
          <h2>Bring your own delivery evidence to the next step</h2>
          <p>Keep evidence honest: a generated test is not a passing test, a mock is not a live integration, and a synthetic project is not client experience. Explain your own changes, AI coding tools used, what you manually reviewed, actual test results and unresolved limitations. Do not present this supplied starter as your original client work.</p>
          <p>If you are still learning, reproduce the exercise and bring a question to a relevant <a href="/events">MLAI event</a>; check its topic, prerequisites and online or local format. If you can demonstrate broader delivery ability and want scoped paid work, the Studio application below is the appropriate next step. It does not guarantee a project or job.</p>
          <p>Share only permitted repository/demo material and realistic availability. The public intake is Australia-focused; New Zealand contractor eligibility remains unverified. Client permission is needed before assuming their work can enter a public portfolio.</p>
        </section>
        <div className="my-12 not-prose" data-cf-component-id="cta" data-cf-component-type="conversion-cta" data-cf-component-label="Builder application">
          <ArticleConversionCTA articleSlug={CATEGORY + '/' + SLUG} config={BASE_ARTICLE_SEO_CONFIG['/articles/' + CATEGORY + '/' + SLUG].conversion!} events={[]} placement="article-inline" />
        </div>
        <ArticleReferences heading="Australian operating guidance" references={[
          { id: 1, title: 'Guide to starting a business', href: 'https://business.gov.au/guide/starting', publisher: 'Australian Government', category: 'government' },
          { id: 2, title: 'Business registrations', href: 'https://business.gov.au/registrations', publisher: 'Australian Government', category: 'government' },
        ]} />
        <p>Official sources checked 10 September 2026. They support the Australian operating signposts, not the lab's results, invented capacity figures or a claim that Studio can offer work. Technical evidence is the downloadable source, fixture, tests and recorded outputs; independent review remains outstanding.</p>
        <ArticleDisclaimer />
      </div>
      <div data-cf-component-id="author-bio" data-cf-component-type="author-bio" data-cf-component-label="About the Author"><AuthorBio author={authorDetails} /></div>
      <div className="mt-12" data-cf-component-id="faq" data-cf-component-type="faq" data-cf-component-label="FAQ"><ArticleFAQ items={faqItems} /></div>
      <ArticleFooterNav backHref="/articles" topHref="#" />
    </>
  )
}
