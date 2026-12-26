import type { ReactNode } from 'react'
import { Home } from 'lucide-react'
import { DEFAULT_AUTHOR_KEY, getAuthorProfile, DEFAULT_AUTHOR_AVATAR_FALLBACK_URL } from '../../authors'
import { ArticleFAQ } from '../../../components/articles/ArticleFAQ'
import ArticleConversionCTA from '~/components/articles/ArticleConversionCTA'
import { BASE_ARTICLE_SEO_CONFIG } from '~/articles/seo-config'
import { Link } from 'react-router'
import { ArticleHeroHeader } from '../../../components/articles/ArticleHeroHeader'
import { ArticleImageBlock } from '../../../components/articles/ArticleImageBlock'
import { ArticleFooterNav } from '../../../components/articles/ArticleFooterNav'
import ArticleTocPlaceholder from '../../../components/articles/ArticleTocPlaceholder'
import { ArticleReferences } from '../../../components/articles/ArticleReferences'
import ArticleDisclaimer from '../../../components/articles/ArticleDisclaimer'
import QuoteBlock from '../../../components/articles/QuoteBlock'
import { ArticleResourceCTA } from '../../../components/articles/ArticleResourceCTA'

export const useCustomHeader = true

const TOPIC = "Funding an AI startup: milestone, budget and evidence"
export const CATEGORY = "featured"
export const SLUG = "startup-company-investment-for-ai-founders"
// Preserve the public registry date introduced in bea8cc4, not the draft-preview date.
export const DATE_PUBLISHED = "2026-07-27"
export const DATE_MODIFIED = "2026-10-29"
export const DESCRIPTION = "Decide what funding an AI startup must achieve. Use a worked milestone budget, delayed-receipt scenario and editable evidence worksheet before fundraising."
const HERO_IMAGE = "https://firebasestorage.googleapis.com/v0/b/mlai-main-website.firebasestorage.app/o/content-factory%2FU05QPB483K9%2FMLAI-AUS-Inc%2Fmlai-au%2Fimages%2Fhero-09abd229-0994-46d7-b58b-0902fa9b4ef6.jpg?alt=media&token=9252f992-53cf-46c0-bf32-bb025bb61176"
const HERO_IMAGE_ALT = "AI founders reviewing runway plans and funding milestones with an investor at a shared table"
export const FEATURED_FOCUS = "funding"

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
  { id: 1, question: "Is early user interest enough for an AI founder to raise capital?", answer: "Interest alone does not establish funding suitability or availability. Record the evidence, explain the proposed work and investigate the costs and terms rather than treating enthusiasm as a funding decision." },
  { id: 2, question: "When should an AI startup bootstrap rather than fundraise?", answer: "Compare feasible options and their consequences for the milestone, obligations and timing. This guide does not choose a financing path for you; do not assume grants, borrowing or personal funds are available or appropriate." },
  { id: 3, question: "How much runway should an early AI startup plan for?", answer: "No universal duration is established here. Model the work, payment dates, uncertain receipts and delays for your milestone. A historical fundraising rule of thumb is not a current recommendation for every Australian AI startup." },
  { id: 4, question: "What evidence do investors need beyond an AI claim?", answer: "Prepare dated evidence for your actual claims and keep planned work separate. Requirements differ by investor; this article is not an investor checklist or an assurance of investability." },
]

export const summaryHighlights = {
  heading: "Prepare the milestone before the funding pitch",
  intro: "Decide whether to raise, what work needs capital and which claims the evidence supports.",
  items: [
    { label: "What would the capital help test?", description: "Name the milestone and separate existing evidence from planned work." },
    { label: "What does the plan cost?", description: "Track payment dates, assumptions and a delayed scenario rather than using a universal runway target." },
    { label: "What remains unresolved?", description: "Prepare questions about costs, evidence and terms; this guide does not assess investment suitability." },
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
          { label: TOPIC, current: true },
        ]}
        title={TOPIC}
        titleHighlight={TOPIC}
        headerBgColor="cyan"
        summary={summaryHighlights}
        heroImage={HERO_IMAGE}
        heroImageAlt={HERO_IMAGE_ALT}
      />

      <ArticleTocPlaceholder className="bg-transparent" />

      <div className="prose prose-lg prose-slate max-w-none bg-transparent">
        <div id="why-ai-founders-need-a-pre-raise-case" data-cf-component-id={"section:why-ai-founders-need-a-pre-raise-case"} data-cf-component-type={"section"} data-cf-component-label={"Startup Company Investment Starts With a Clear Case"} data-cf-source-section-id={"why-ai-founders-need-a-pre-raise-case"}>
        <p><strong>{TOPIC}</strong> — {"Startup company investment is most useful when the capital has a clear job: helping the business reach its next meaningful milestone. For an AI founder, that might mean moving from early validation to a more structured stage of growth. A working product and interest from early users can make fundraising timely, but they do not by themselves explain why the company needs to raise now."}</p>
        <p>This guide helps you prepare a funding discussion; it does not measure current investor appetite or decide whether raising is suitable. Separate what your company has demonstrated from what new capital might let it investigate. A compelling story does not establish customer demand.</p>
        </div>
        <nav aria-label="Funding preparation steps"><p>Decide <a href="#decide-whether-to-raise-now">whether to raise</a>, check the <a href="#set-the-round-milestone-and-budget">worked cash plan</a>, then <a href="/downloads/founder-funding-preparation.md" download>download the preparation worksheet</a>.</p></nav>
        <div id="decide-whether-to-raise-now" data-cf-component-id={"section:decide-whether-to-raise-now"} data-cf-component-type={"section"} data-cf-component-label={"Decide Whether Raising Is the Right Next Move"} data-cf-source-section-id={"decide-whether-to-raise-now"}>
          <h2>{"Decide Whether Raising Is the Right Next Move"}</h2>
          <p>Name the immediate constraint and compare feasible alternatives, including a smaller scope or delaying the project. Do not assume grants, personal savings or borrowing are available or appropriate. Record the consequences and unresolved questions for each option rather than applying a rule that one financing path is always better.</p>
          <p>Write a testable explanation: “We propose to spend [amount, based on dated costs] on [work] to investigate [specific milestone], with [decision criteria].” Keep the amount conditional until costs, obligations and timing have been checked. Choosing a funding instrument or offering terms needs advice appropriate to your circumstances.</p>
          <div data-cf-component-id={"image:decide-whether-to-raise-now"} data-cf-component-type={"image"} data-cf-component-label={"Image: Decide Whether Raising Is the Right Next Move"} data-cf-source-section-id={"decide-whether-to-raise-now"}>
          <ArticleImageBlock
            src="https://firebasestorage.googleapis.com/v0/b/mlai-main-website.firebasestorage.app/o/content-factory%2FU05QPB483K9%2FMLAI-AUS-Inc%2Fmlai-au%2Fimages%2Finline-f29b6ced-51f3-4da5-944d-1fea309adf5e.jpg?alt=media&token=40a5d8ae-6a0f-4cfd-a1c2-059bb2d181a7"
            alt="Founder\u2019s handwritten funding milestone notes beside a coffee cup and laptop on a cluttered desk"
            caption="Decide Whether Raising Is the Right Next Move"
            width={1200}
            height={800}
          />
          </div>
          <QuoteBlock title="Keep the test simple" variant="purple">
            {"Investor interest in AI does not replace a clear explanation of why this company needs capital now."}
          </QuoteBlock>
        </div>
        <div id="set-the-round-milestone-and-budget" data-cf-component-id={"section:set-the-round-milestone-and-budget"} data-cf-component-type={"section"} data-cf-component-label={"Define the Milestone Your Round Must Buy"} data-cf-source-section-id={"set-the-round-milestone-and-budget"}>
          <h2>{"Define the Milestone Your Round Must Buy"}</h2>
          <p>{"For an early AI company, that proof point might be moving from early validation to a product that can reach more users or showing clearer market demand."}</p>
          <p>Build a dated cash plan from the actual work and obligations, including team, delivery, infrastructure and other applicable costs. Separate confirmed receipts from uncertain ones. Test delays instead of adding an unexplained buffer.</p>
          <p><strong>Runway clarification, 9 September 2026:</strong> the previous article presented 12 to 18 months as a general planning recommendation. Geoff Ralston's <a href="https://www.ycombinator.com/blog/how-to-raise-a-seed-round">January 2016 YC seed-fundraising guide</a> describes that interval in a historical venture context. It is not evidence of the appropriate duration, raise amount or financing terms for an Australian AI startup today.</p>
          <p>The Australian Government's <a href="https://business.gov.au/finance/funding/pitch-for-venture-capital">venture-capital preparation guide</a> asks founders to explain the capital required, its use and expected achievement. Use these as preparation questions, not a guarantee that funding is suitable or available. Both sources were checked on 9 September 2026.</p>
          <h3>Stress-test one milestone budget</h3>
          <p><strong>Fictional teaching scenario, AUD—not a recommended raise:</strong> a team has $30,000 available after accounting for its other obligations. It estimates a three-month test at $12,000 per month, plus $6,000 of setup costs. No revenue or new investment is assumed. This simplified example omits tax, financing costs and other obligations; a real plan must include everything applicable.</p>
          <div role="region" aria-label={"Stress-test one milestone budget — Scenario, Illustrative cash needed, Gap against $30,000"} tabIndex={0} className="min-w-0 max-w-full overflow-x-auto"><table><thead><tr><th>Scenario</th><th>Illustrative cash needed</th><th>Gap against $30,000</th></tr></thead><tbody>
            <tr><td>Three months as planned</td><td>3 × $12,000 + $6,000 = $42,000</td><td>$12,000</td></tr>
            <tr><td>Two extra months at the same cost</td><td>5 × $12,000 + $6,000 = $66,000</td><td>$36,000</td></tr>
          </tbody></table></div>
          <h3 id="completed-funding-plan">Complete the budget behind the headline</h3>
          <p><strong>Illustrative assumptions dated 29 October 2026:</strong> the $12,000 monthly allowance comprises $8,000 team payments, $1,500 inference/hosting, $1,000 evaluation and security work, $500 customer research and $1,000 contingency. The separate $6,000 setup allowance is $4,000 implementation plus $2,000 access/data preparation. None is a supplier quote or a measured cost; tax and statutory obligations still need to be added where applicable.</p>
          <p><strong>Milestone:</strong> complete one review-only pilot against agreed acceptance cases, record failures and ask whether the buyer wants a paid continuation. <strong>Owner:</strong> the fictional founder owns cash planning; a named delivery owner and buyer reviewer must be confirmed before commitment. <strong>Stop:</strong> missing data permission, no reviewer or a cash gap without an agreed solution stops the pilot. No paid adoption is assumed.</p>
          <div role="region" aria-label={"Separate delayed receipts from extending the project"} tabIndex={0} className="min-w-0 max-w-full overflow-x-auto"><table><caption>Separate delayed receipts from extending the project</caption><thead><tr><th>Three-month scenario</th><th>Month-end balances from $30,000</th><th>What changes</th></tr></thead><tbody><tr><td>No receipts</td><td>$12,000; $0; −$12,000</td><td>$42,000 of planned outflows exceed cash by $12,000.</td></tr><tr><td>Hypothetical $6,000 receipt in month two</td><td>$12,000; $6,000; −$6,000</td><td>Still a $6,000 closing gap; no financing is assumed.</td></tr><tr><td>The same receipt delayed until month four</td><td>$12,000; $0; −$12,000</td><td>$6,000 more cash is needed during the three-month window than in the receipt-on-time scenario.</td></tr></tbody></table></div>
          <p>These balances assume the $6,000 setup payment in month one and $12,000 outflow each month. They are month-end checkpoints, not a daily liquidity model. A negative balance represents unresolved funding, not an available overdraft. The hypothetical receipt is not a sale or a forecast.</p>
          <p><a href="/downloads/founder-funding-preparation.md" download>Save the worksheet with this completed plan and blank fields</a>. Keep valuation mechanics separate in the <a href="/articles/featured/how-vcs-value-startups">share-count and option-pool guide</a>.</p>
          <p>The delay adds $24,000 under these assumptions. Neither gap is automatically the amount to raise: the example does not price financing, show payment dates within each month, or establish that the milestone is worth pursuing. Revise the scope and verify obligations with appropriate advisers before committing; an expected future investment is not cash in hand.</p>
          <p>Attach a testable outcome to the budget—for example, a permission-cleared pilot with specified acceptance criteria and a recorded stop decision if they are not met. Completing a budget period is not itself evidence of customer demand.</p>
          <div data-cf-component-id={"image:set-the-round-milestone-and-budget"} data-cf-component-type={"image"} data-cf-component-label={"Image: Define the Milestone Your Round Must Buy"} data-cf-source-section-id={"set-the-round-milestone-and-budget"}>
          <ArticleImageBlock
            src="https://firebasestorage.googleapis.com/v0/b/mlai-main-website.firebasestorage.app/o/content-factory%2FU05QPB483K9%2FMLAI-AUS-Inc%2Fmlai-au%2Fimages%2Finline-3df2d06f-a75f-4673-a8af-3c3a37310e9f.jpg?alt=media&token=7fd591e8-3b0c-4c6d-839f-d5d990f24dcd"
            alt="Define the Milestone Your Round Must Buy"
            caption="Define the Milestone Your Round Must Buy"
            width={1200}
            height={800}
          />
          </div>
          <QuoteBlock title="Key point" variant="purple">
            {"The amount is not the strategy; the evidence of what the money will achieve is the strategy."}
          </QuoteBlock>
          <h3>{"Make the milestone testable"}</h3>
          <p>Keep required costs visible even when they do not directly build a product: compliance, security, support and existing commitments can still matter. A milestone budget is not permission to omit inconvenient obligations.</p>
        </div>
        <div id="make-the-ai-business-case-investable" data-cf-component-id={"section:make-the-ai-business-case-investable"} data-cf-component-type={"section"} data-cf-component-label={"Make the AI Business Case Checkable"} data-cf-source-section-id={"make-the-ai-business-case-investable"}>
          <h2>{"Make the AI Business Case Checkable"}</h2>
          <p>Describe the customer task, current alternative and proposed change. Identify what the AI does, what a person must check, and the failure cases that would make the change unacceptable. Access to a model is not evidence that this workflow has improved.</p>
          <p>For a comparison with alternatives, use dated observations and explicit criteria: setup effort, permitted data access, exceptions, operating cost and handover. Label untested advantages as hypotheses. This article does not establish a competitive moat or a market-wide investment trend.</p>
          <QuoteBlock title="" variant="purple">
            {"A generic AI solution is harder to defend than a clear solution to a defined customer problem."}
          </QuoteBlock>
        </div>
        <div id="prepare-investor-testable-evidence" data-cf-component-id={"section:prepare-investor-testable-evidence"} data-cf-component-type={"section"} data-cf-component-label={"Prepare Evidence Investors Can Test"} data-cf-source-section-id={"prepare-investor-testable-evidence"}>
          <h2>{"Prepare Evidence Investors Can Test"}</h2>
          <p><strong>Fictional example, not MLAI research:</strong> a team has twelve discovery interviews, two organisations that agreed to a pilot, and no paying customers.</p>
          <div role="region" aria-label={"Prepare Evidence Investors Can Test — Record, Defensible statement, Not established"} tabIndex={0} className="min-w-0 max-w-full overflow-x-auto"><table><thead><tr><th>Record</th><th>Defensible statement</th><th>Not established</th></tr></thead><tbody>
            <tr><td>Twelve interviews</td><td>We discussed the workflow with twelve people; retain the questions and responses.</td><td>Population-wide demand or willingness to pay</td></tr>
            <tr><td>Two pilot agreements</td><td>Two organisations agreed to the specified trial, subject to its terms.</td><td>Two paying customers, successful delivery or renewal</td></tr>
            <tr><td>No paying customers</td><td>We have not demonstrated paid adoption.</td><td>Revenue, retention or proven unit economics</td></tr>
          </tbody></table></div>
          <p>Describe what the pilot must test and how permission, acceptance and failures will be recorded. Do not rename pilot interest as sales to make a funding update stronger.</p>
          <p>Use a claim-to-evidence table instead of turning every sign of interest into traction. A conversation, a trial agreement, an active user and a paid renewal describe different events. Preserve dates, sample limits and permission to share.</p>
          <p>For each planned milestone, specify what result would change the next decision. A failed pilot may be useful evidence; it should not disappear from an update because it makes the story less tidy.</p>
          <div data-cf-component-id={"image:prepare-investor-testable-evidence"} data-cf-component-type={"image"} data-cf-component-label={"Image: Prepare Evidence Investors Can Test"} data-cf-source-section-id={"prepare-investor-testable-evidence"}>
          <ArticleImageBlock
            src="https://firebasestorage.googleapis.com/v0/b/mlai-main-website.firebasestorage.app/o/content-factory%2FU05QPB483K9%2FMLAI-AUS-Inc%2Fmlai-au%2Fimages%2Finline-804912d9-e640-4e81-99b9-978fe650a621.jpg?alt=media&token=c9849d87-259f-4067-9f7c-e0e7c398899b"
            alt="Founders reviewing product evidence on a laptop, hand gesturing at an Australian startup meetup"
            caption="Prepare Evidence Investors Can Test"
            width={1200}
            height={800}
          />
          </div>
          <QuoteBlock title="Keep the proof concrete" variant="purple">
            {"Do not treat a large market as proof that a startup is investable."}
          </QuoteBlock>
        </div>
        <div id="raise-for-the-next-proof-point" data-cf-component-id={"section:raise-for-the-next-proof-point"} data-cf-component-type={"section"} data-cf-component-label={"Raise for the Next Proof Point"} data-cf-source-section-id={"raise-for-the-next-proof-point"}>
          <h2>{"Raise for the Next Proof Point"}</h2>
          <p>Before outreach, review the plan with the people responsible for delivery and any advisers needed for financing or legal questions. An unresolved dependency or unpriced obligation is a reason to investigate further, not to fill the gap with a confident forecast.</p>
          <p>Use the worksheet below to keep evidence, costs and uncertainties together. Decide separately whether to pursue external funding; completing the worksheet does not certify readiness or assure that an investor will agree.</p>
          <ul>
            <li>{"Name one next milestone that capital will help achieve."}</li>
            <li>{"Build a dated cost model and record what it excludes."}</li>
          </ul>
          <div data-cf-component-id={"image:raise-for-the-next-proof-point"} data-cf-component-type={"image"} data-cf-component-label={"Image: Raise for the Next Proof Point"} data-cf-source-section-id={"raise-for-the-next-proof-point"}>
          <ArticleImageBlock
            src="https://firebasestorage.googleapis.com/v0/b/mlai-main-website.firebasestorage.app/o/content-factory%2FU05QPB483K9%2FMLAI-AUS-Inc%2Fmlai-au%2Fimages%2Finline-a15b577b-8094-4161-a54f-da0f62cc3fdc.jpg?alt=media&token=c62f6b1f-da4a-4411-a5ac-e751d09e4fa7"
            alt="Startup founders reviewing growth metrics and funding milestones during a casual team meeting"
            caption="Raise for the Next Proof Point"
            width={1200}
            height={800}
          />
          </div>
        </div>
        <div data-cf-component-id={"resource-cta"} data-cf-component-type={"resource-cta"} data-cf-component-label={"Get the resource"}>
          <ArticleResourceCTA
            eyebrow="Editable preparation worksheet"
            title={"Founder Funding Preparation Worksheet"}
            description="Save and edit a Markdown worksheet covering milestone evidence, dated cash assumptions and delay scenarios. Includes a completed example and blank fields; it is a preparation aid, not a raise-readiness assessment."
            buttonLabel="Download the editable worksheet"
            buttonHref="/downloads/founder-funding-preparation.md"
            accent="purple"
            previewCards={[
              {
                title: "Milestone evidence",
                subtitle: 'Markdown',
                color: "bg-[#ff3d00]",
                textColor: "text-white",
                rotationClass: "rotate-[-6deg]",
              },
              {
                title: "Cash and delay assumptions",
                subtitle: 'Markdown',
                color: "bg-[#00ffd7]",
                textColor: "text-black",
                rotationClass: "rotate-[7deg]",
              },
            ]}
          />
        </div>

      <ArticleReferences references={[
        { id: 1, href: "https://business.gov.au/finance/funding/pitch-for-venture-capital", title: "Pitch for venture capital", publisher: "Australian Government", description: "Preparation questions, not a funding approval or assessment.", category: "guide" },
        { id: 2, href: "https://www.ycombinator.com/blog/how-to-raise-a-seed-round", title: "A Guide to Seed Fundraising (January 2016)", publisher: "Y Combinator", description: "Historical source for the runway clarification; not current Australian financing guidance.", category: "guide" },
      ]} heading="Sources and their scope" />

        <ArticleDisclaimer />

        <section id="funding-discussion-record">
          <h2>Prepare one question for a founder discussion</h2>
          <p>This page serves founders learning how to explain a capital need. Reading about fundraising does not imply that you want to deliver client projects as a contractor. Before a community conversation, separate your evidence from what you still hope to prove.</p>
          <pre className="whitespace-pre-wrap" aria-label="Funding discussion preparation">{[
            'Milestone we want to investigate:',
            'Evidence we already have and permission to share it:',
            'Assumptions that remain untested:',
            'Work, dependencies and costs still to verify:',
            'Question for a qualified adviser, if needed:',
            'One non-confidential question for peer discussion:',
          ].join('\n')}</pre>
          <p>If your actual next task is reporting progress, <Link to="/vibe-raising">explore Vibe Raising for preparing a founder update</Link>. Keep the update grounded in real milestones, metrics and risks. A reporting tool does not verify those claims or establish that a company is investable.</p>
        </section>

        <div className="my-12 not-prose" data-cf-component-id={"cta"} data-cf-component-type={"company-cta"} data-cf-component-label={"Company CTA"}>
          <ArticleConversionCTA articleSlug={CATEGORY + '/' + SLUG} config={BASE_ARTICLE_SEO_CONFIG['/articles/' + CATEGORY + '/' + SLUG].conversion!} events={[]} placement="article-inline" />
        </div>
      </div>

        <div data-cf-component-id={"author-bio"} data-cf-component-type={"author-bio"} data-cf-component-label={"About the Author"}>
          <AuthorBio author={authorDetails} />
        </div>

        <div className="mt-12" data-cf-component-id={"faq"} data-cf-component-type={"faq"} data-cf-component-label={"FAQ"}>
          <ArticleFAQ items={faqItems} />
        </div>

        <ArticleFooterNav backHref="/articles" topHref="#" />
    </>
  )
}
