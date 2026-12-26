import type { ReactNode } from 'react'
import { Home } from 'lucide-react'
import { DEFAULT_AUTHOR_KEY, getAuthorProfile, DEFAULT_AUTHOR_AVATAR_FALLBACK_URL } from '../../authors'
import { ArticleFAQ } from '../../../components/articles/ArticleFAQ'
import ArticleCompanyCTA from '../../../components/articles/ArticleCompanyCTA'
import { ArticleHeroHeader } from '../../../components/articles/ArticleHeroHeader'
import { ArticleImageBlock } from '../../../components/articles/ArticleImageBlock'
import { ArticleFooterNav } from '../../../components/articles/ArticleFooterNav'
import ArticleTocPlaceholder from '../../../components/articles/ArticleTocPlaceholder'
import { ArticleReferences } from '../../../components/articles/ArticleReferences'
import ArticleDisclaimer from '../../../components/articles/ArticleDisclaimer'
import QuoteBlock from '../../../components/articles/QuoteBlock'
import AudienceGrid from '../../../components/articles/AudienceGrid'
import { ArticleResourceCTA } from '../../../components/articles/ArticleResourceCTA'

export const useCustomHeader = true

const TOPIC = "Starting an AI Startup in Melbourne: People, Support and First Steps"
export const CATEGORY = "featured"
export const SLUG = "startups-in-melbourne-for-ai-builders-and-new-founders"
export const DATE_PUBLISHED = "2026-09-13"
export const DATE_MODIFIED = '2026-10-29'
export const DESCRIPTION = "Find Melbourne AI peers, explore Victorian founder support and plan a first week of customer validation with a dated resource map and worked example."
const HERO_IMAGE = "https://firebasestorage.googleapis.com/v0/b/mlai-main-website.firebasestorage.app/o/article-images%2Fhero-da78dd9e-bd65-48aa-819c-f49377d96b65.jpg?alt=media&token=84ba0b79-1709-4762-9d04-036b2fb60b08"
const HERO_IMAGE_ALT = "Illustrative image accompanying a guide to starting an AI business in Melbourne"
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
]

export const summaryHighlights = {
  heading: "Key facts: Startups in Melbourne for AI Builders and New Founders",
  intro: "Choose a resource for the question you need to answer: technical peers, customer evidence, Victorian support or practical business setup.",
  items: [
    { label: "Where can Melbourne founders find connections?", description: "Use official event listings to find relevant conversations, then check the organiser’s current audience, date, location, cost and booking details. Customer research, rather than meetup attendance or peer enthusiasm, provides evidence about demand." },
    { label: "What belongs in an AI startup brief?", description: "A startup\u2019s business proposition needs a defined customer problem, a revenue approach, startup and monthly costs, and a customer-acquisition plan. An interesting AI demonstration alone does not establish customer demand." },
    { label: "Where can founders find official setup guidance?", description: "Business.gov.au provides Australian founders with guidance on defining and planning a business, registration and finance. Business structure affects registration requirements and legal and tax obligations." },
  ],
}

export const articleMeta = {
  title: "Starting an AI Startup in Melbourne: People, Support and First Steps",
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

const faqSchemaItems = [
  { question: "Where can Melbourne founders find connections?", answer: "Use official event listings to find relevant conversations, then check the organiser’s current audience, date, location, cost and booking details. Customer research, rather than meetup attendance or peer enthusiasm, provides evidence about demand." },
  { question: "What belongs in an AI startup brief?", answer: "A startup\u2019s business proposition needs a defined customer problem, a revenue approach, startup and monthly costs, and a customer-acquisition plan. An interesting AI demonstration alone does not establish customer demand." },
  { question: "Where can founders find official setup guidance?", answer: "Business.gov.au provides Australian founders with guidance on defining and planning a business, registration and finance. Business structure affects registration requirements and legal and tax obligations." },
]

const faqStructuredData = faqSchemaItems.length
  ? JSON.stringify({
      '@context': 'https://schema.org',
      '@type': 'FAQPage',
      mainEntity: faqSchemaItems.map((item) => ({
        '@type': 'Question',
        name: item.question,
        acceptedAnswer: {
          '@type': 'Answer',
          text: item.answer,
        },
      })),
    })
  : null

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
        <div id="intro" data-cf-component-id={"section:intro"} data-cf-component-type={"section"} data-cf-component-label={"Where should a new Melbourne founder start?"} data-cf-source-section-id={"intro"}>
        <p><strong>{TOPIC}</strong> — {"Start with the gap you need to close. To find founder or technical conversations, browse LaunchVic’s event and community listings, then verify each event with its organiser. LaunchVic’s site now directs readers to Innovation Victoria, so follow current official links rather than relying on an old directory description."}</p>
        <p>{"For AI-focused learning and peer connections, MLAI is an Australian not-for-profit, volunteer community that runs events and offers founder-oriented tools. Check its current event calendar rather than assuming a particular Melbourne event or venue will be available."}</p>
        <p>{"Community participation is different from setting up a business. When you are ready to operate, use business.gov.au\u2019s starting-a-business guide to work through readiness, your customer and market, planning, business structure, registration, finances and getting customers. The best first move is the one that addresses your immediate uncertainty: the problem, the people needed to build, or the practical steps to trade."}</p>
        </div>
        <section id="resource-map">
          <h2>A resource map for your next decision</h2>
          <p>This is a starting guide for people building in Melbourne, not a directory of companies or an endorsement of a programme. Official links below were checked on 29 October 2026; individual event and programme terms still need their own check.</p>
          <div role="region" aria-label="Melbourne founder resource map" tabIndex={0} className="max-w-full overflow-x-auto"><table className="min-w-[42rem]"><thead><tr><th>Need</th><th>Source</th><th>Audience / geography</th><th>Next check</th></tr></thead><tbody>
            <tr><td>Find a dated event</td><td><a href="https://launchvic.org/featured-events/">LaunchVic events</a>; <a href="/articles/featured/where-to-find-ai-events-in-melbourne">MLAI Melbourne event shortlist</a></td><td>Startup events across Victoria; the shortlist separates Melbourne and online formats.</td><td>Organiser date, audience, address, price and admission.</td></tr>
            <tr><td>Find technical peers</td><td><a href="/events">MLAI event calendar</a></td><td>AI learners, builders and founders; check each city and level.</td><td>Bring one technical question; an event is not a promised mentor or cofounder match.</td></tr>
            <tr><td>Find founder support</td><td><a href="https://www.innovationvictoria.com/">Innovation Victoria</a></td><td>Victorian innovation ecosystem; LaunchVic’s site points to this current organisation.</td><td>Open the specific programme to establish eligibility, dates and obligations.</td></tr>
            <tr><td>Prepare to trade</td><td><a href="https://business.gov.au/guide/starting">business.gov.au starting guide</a></td><td>Australian business setup; requirements depend on the business and location.</td><td>Confirm the structure, registrations and licences relevant to your activity.</td></tr>
          </tbody></table></div>
        </section>
        <section id="first-week">
          <h2>A completed first-week plan</h2>
          <p><strong>Fictional example:</strong> Priya can build a prototype but does not know whether small repair businesses need a job-request summariser. Her gap is customer evidence, not an investor list.</p>
          <ul><li><strong>Monday:</strong> write the question “Where are job details lost before scheduling?” and a six-hour weekly time allowance. No savings claim or customer evidence yet.</li><li><strong>Tuesday–Wednesday:</strong> request two conversations, with permission to take notes. Use the <a href="/articles/featured/how-to-get-the-first-customers-for-my-startup-in-2026">customer-validation guide</a>; record refusals and contradictions as well as interest.</li><li><strong>Thursday:</strong> shortlist one relevant technical event and bring an invented request. Registration is not submitted; no attendance or useful introduction is assumed.</li><li><strong>Friday:</strong> compare what was actually learned with the original problem. If conversations do not substantiate it, change or stop the prototype. Before trading, work through the <a href="/articles/featured/how-to-startup-a-small-business-in-australia">Australian setup guide</a>.</li></ul>
          <p><strong>Completed planning record:</strong> audience = repair-business scheduler; unresolved fact = recurring lost details; first action = ask for conversations; success evidence = specific recent examples, not compliments; decision = investigate before building. All observations remain unknown until the work occurs.</p>
        </section>
        <div id="launchvic-events" data-cf-component-id={"section:launchvic-events"} data-cf-component-type={"section"} data-cf-component-label={"Find Melbourne startup events through current organiser sources"} data-cf-source-section-id={"launchvic-events"}>
          <h2>{"Find Melbourne startup events through current organiser sources"}</h2>
          <p>{"LaunchVic\u2019s Events & Networking page is a useful starting point for finding startup events in Victoria. Its calendar includes founder meetups, pitch nights, workshops and investor sessions in Melbourne and regional locations, as well as online events. Treat it as a statewide discovery tool rather than assuming every listing is in Melbourne."}</p>
          <p>{"Open the organiser’s listing and check the audience, current date, location or online format, cost and booking availability. Choose an event because it helps answer your question. If you need to understand a customer’s actual work, a direct conversation may be more useful than a general founder meetup."}</p>
          <p>{"Choose the format based on the conversation you need. A founder meetup may suit peer discussion, while a workshop can be useful when you want to learn around a defined topic. Pitch nights and investor sessions are different settings again, so it helps to arrive with a clear question rather than treating every event as the same networking opportunity."}</p>
          <p>{"For contact that continues after a single event, look at specialised community groups. LaunchVic describes these groups as networks organised around shared industries, experiences or startup stages, with regular meetups and ongoing peer support. A group that matches your immediate question is likely to make follow-up conversations more relevant."}</p>
          <div data-cf-component-id={"image:launchvic-events"} data-cf-component-type={"image"} data-cf-component-label={"Image: Find Melbourne startup events through current organiser sources"} data-cf-source-section-id={"launchvic-events"}>
          <ArticleImageBlock
            src="https://firebasestorage.googleapis.com/v0/b/mlai-main-website.firebasestorage.app/o/article-images%2Finline-2131a3f3-8f83-45ea-a8f8-dfd0205ed5f9.jpg?alt=media&token=3453e634-00a5-49ce-94bd-87339567ee8c"
            alt="Blurred hand passing notebooks, coffee cups and event flyers on a Melbourne startup meetup table"
            caption="Find Melbourne startup events through current organiser sources"
            width={1200}
            height={800}
          />
          </div>
          <QuoteBlock title="Before you book" variant="purple">
            {"Check the organiser\u2019s current date, format, location, cost and attendance requirements before booking."}
          </QuoteBlock>
        </div>
        <div id="ai-community" data-cf-component-id={"section:ai-community"} data-cf-component-type={"section"} data-cf-component-label={"Use an AI community for learning and collaboration"} data-cf-source-section-id={"ai-community"}>
          <h2>{"Use an AI community for learning and collaboration"}</h2>
          <p>{"MLAI describes itself as a not-for-profit, volunteer community focused on AI and machine learning in Australia. Its website lists AI events and founder tools, including workshops and playbooks. Consider these activities for technical learning and peer discussion, rather than as evidence of customer demand."}</p>
          <p>{"Use technical conversations for technical questions. For example, you might ask how others approach an AI workflow, prototype or data problem. Use prospective customer conversations for a different question: whether the problem matters, how it is handled now and whether someone would consider your proposed solution. One type of conversation does not replace the other."}</p>
          <p>{"Check MLAI\u2019s current event and activity details before relying on a particular way to participate. Melbourne events and online options can change, and attendance or places should not be assumed."}</p>
        </div>
        <div data-cf-component-id={"audience-grid:choose-your-conversation"} data-cf-component-type={"audience-grid"} data-cf-component-label={"Which conversation do you need first?"}>
          <AudienceGrid
            heading="Which conversation do you need first?"
            cards={[
            {
              title: "Have a prototype? Seek customer insight",
              description: "Find a relevant organiser listing and verify its audience and location. Bring a question about the customer’s existing workflow, then distinguish peer feedback from direct customer research.",
              variant: "orange",
            },
            {
              title: "Know the problem? Seek technical perspective",
              description: "Consider MLAI\u2019s learning and community activities to discuss AI workflows, prototypes or data questions with peers. Check current Melbourne or online participation details before making plans.",
              variant: "orange",
            },
            ]}
          />
        </div>
        <div id="customer-problem-brief" data-cf-component-id={"section:customer-problem-brief"} data-cf-component-type={"section"} data-cf-component-label={"Give your AI idea a customer and a cost model"} data-cf-source-section-id={"customer-problem-brief"}>
          <h2>{"Give your AI idea a customer and a cost model"}</h2>
          <p>{"Start with a short business brief before asking for feedback. A lean plan should state the problem, the customer, how the business could make money, its startup and monthly costs, and how it expects to acquire customers. This gives people something specific to challenge, rather than asking whether an AI demo seems interesting."}</p>
          <p>{"Describe the person or organisation that experiences the problem, how they handle it now, and what you still need to learn. That may include whether the problem is frequent enough to matter, who would pay, and what route could reach prospective customers. Market research can help founders understand customers, competitors and whether a product or service is likely to succeed."}</p>
          <p>{"For example, a hypothetical founder might test an AI tool that drafts routine course-enquiry responses for a training provider. The first version need not automate every customer interaction. The founder could focus on a narrow set of common enquiries, then ask whether drafted responses are useful enough for staff to review and send."}</p>
          <p>{"Keep the first AI test conservative. Use synthetic or permissioned examples, retain human review, and compare the draft-assisted workflow with the existing process. These are practical test-design suggestions, not legal requirements. Record costs that need investigation, including model or API use and the founder's time to review outputs, alongside the wider startup and ongoing costs in the business brief."}</p>
          <div data-cf-component-id={"image:customer-problem-brief"} data-cf-component-type={"image"} data-cf-component-label={"Image: Give your AI idea a customer and a cost model"} data-cf-source-section-id={"customer-problem-brief"}>
          <ArticleImageBlock
            src="https://firebasestorage.googleapis.com/v0/b/mlai-main-website.firebasestorage.app/o/article-images%2Finline-7fa5d9c3-9e2e-461a-a7e5-6ee5d0da9b0e.jpg?alt=media&token=e795f0a4-02d3-472d-96f8-d89d11aa03ab"
            alt="Notebook with customer personas, cost calculations, and startup notes on a shared workspace desk"
            caption="Give your AI idea a customer and a cost model"
            width={1200}
            height={800}
          />
          </div>
          <h3>{"Define the customer and the problem"}</h3>
          <p>{"Complete this working note before your next conversation: \u201cMy prospective customer is ___. They need to ___, currently using ___. My idea would ___. The payer could be ___, and I would reach them through ___. Estimated startup costs are ___ and monthly costs are ___. The assumption I most need to test is ___.\u201d Mark guesses as untested; this is a planning exercise, not evidence of demand."}</p>
          <h3>{"Keep the first AI test narrow"}</h3>
          <p>{"For the hypothetical course-enquiry tool, write a trial note identifying which enquiry types are in scope, what the current response process looks like, what reviewers will check, and what would make you stop or revise the test. Record review time, corrections and model or API costs alongside whether the drafts are useful. Decide your acceptance criteria before testing; no results are assumed."}</p>
        </div>
        <div id="useful-conversations" data-cf-component-id={"section:useful-conversations"} data-cf-component-type={"section"} data-cf-component-label={"Turn a meetup conversation into a useful follow-up"} data-cf-source-section-id={"useful-conversations"}>
          <h2>{"Turn a meetup conversation into a useful follow-up"}</h2>
          <p>{"Startup meetups, pitch nights, workshops and investor sessions can create useful opportunities to meet people at a similar stage or with relevant experience. Arrive with a short customer brief: the problem you are exploring, who experiences it, and one question you have not resolved. This is more useful than a broad claim that you want to use AI, because it gives the other person something specific to respond to."}</p>
          <p>{"A practical opening question is: \u201cHow do you handle this task today, and what makes it difficult?\u201d It asks about the current workflow rather than asking someone to agree with your proposed solution. Listen for the steps involved, the points of friction and the terms people use to describe the problem. Those details can help you refine market research and a lean business plan."}</p>
          <p>{"If the conversation surfaces a relevant uncertainty, ask permission for a small, concrete follow-up. For example, you might ask whether the person would be willing to discuss a non-sensitive workflow example or talk through what a small test would need to show. State what you want to learn and make it easy for them to decline."}</p>
          <p>{"Peer feedback can sharpen a question, but it is not evidence of customer demand. A busy event, enthusiastic comments or a conversation with an investor does not validate a product or secure funding. Treat each interaction as one input, then look for direct customer research and evidence that people have a real problem worth solving."}</p>
          <div data-cf-component-id={"image:useful-conversations"} data-cf-component-type={"image"} data-cf-component-label={"Image: Turn a meetup conversation into a useful follow-up"} data-cf-source-section-id={"useful-conversations"}>
          <ArticleImageBlock
            src="https://firebasestorage.googleapis.com/v0/b/mlai-main-website.firebasestorage.app/o/article-images%2Finline-88f451c6-fbb7-4a3f-9556-efa382128d8b.jpg?alt=media&token=ca41f028-faa8-4bff-af41-ab8e2a7c7b36"
            alt="Close-up of two founders swapping phone numbers after a startup meetup conversation"
            caption="Turn a meetup conversation into a useful follow-up"
            width={1200}
            height={800}
          />
          </div>
        </div>
        <div id="business-foundations" data-cf-component-id={"section:business-foundations"} data-cf-component-type={"section"} data-cf-component-label={"Use official guidance for business setup"} data-cf-source-section-id={"business-foundations"}>
          <h2>{"Use official guidance for business setup"}</h2>
          <p>{"Before committing to a Melbourne startup, assess whether you are ready for the work and financial uncertainty involved. Business.gov.au says founders need a solid idea, funding, business skills, resilience and discipline. It also recommends considering whether the activity is a business or a hobby, as the obligations can differ. Start with a clear view of the problem you will solve, the customer, how the venture will earn money and the costs you expect to carry."}</p>
          <p>{"Choose a legal structure based on your circumstances rather than copying another founder. Business.gov.au notes that structure affects required registrations and legal and tax obligations. Sprintlaw similarly describes trade-offs around cost, control, tax and liability. A sole trader, partnership and company can suit different levels of risk, ownership and growth plans; there is no single default structure for an AI startup. Seek business, legal or tax advice if the choice or its obligations are unclear."}</p>
          <p>{"Use the official business.gov.au starting-a-business guide to work through defining and planning the business, registration and finance. Its guide also provides a checklist in PDF and Word formats. As your plan becomes more specific, identify the registrations, licences and permits that apply to your situation, and keep financial planning part of the setup rather than an afterthought."}</p>
        </div>
        <div id="next-move" data-cf-component-id={"section:next-move"} data-cf-component-type={"section"} data-cf-component-label={"Choose one place and one question to start with"} data-cf-source-section-id={"next-move"}>
          <h2>{"Choose one place and one question to start with"}</h2>
          <p>{"Start with the uncertainty that would most change your next decision. If you need to learn whether a customer problem is real, bring a short note describing the customer, problem and your current assumption to a conversation with a prospective customer. A relevant founder meetup, workshop or community group can help you refine the question or seek introductions, but is not a substitute for customer research. Melbourne and Victoria have events and networks for founders at different stages, including idea validation and co-founder searches."}</p>
          <p>{"If your question is about setting up the business, begin with the official business.gov.au starting guide. Its sequence covers defining and planning the business, registration, finances and getting customers. Write down the points that need professional advice, such as legal structure, tax or other obligations, rather than guessing or delaying the question."}</p>
          <p>{"Progress does not mean joining every network or rushing to seek investment. It means replacing one important unknown with clearer evidence, a useful conversation or a documented next step."}</p>
          <div data-cf-component-id={"image:next-move"} data-cf-component-type={"image"} data-cf-component-label={"Image: Choose one place and one question to start with"} data-cf-source-section-id={"next-move"}>
          <ArticleImageBlock
            src="https://firebasestorage.googleapis.com/v0/b/mlai-main-website.firebasestorage.app/o/article-images%2Finline-75087437-03d8-45bf-8ea8-daa3972d9c76.jpg?alt=media&token=db4f3d25-ec93-4577-a053-0228c1a152d6"
            alt="Small team discussing customer problem notes at a caf\u00e9 table before choosing their next research question"
            caption="Choose one place and one question to start with"
            width={1200}
            height={800}
          />
          </div>
        </div>
        <div data-cf-component-id={"resource-cta"} data-cf-component-type={"resource-cta"} data-cf-component-label={"Get the resource"}>
          <ArticleResourceCTA
            eyebrow="Free worksheet"
            title={"Melbourne AI Startup Discovery Worksheet"}
            description="A fill-in worksheet for clarifying an AI startup idea, choosing relevant Melbourne or online events, preparing customer conversations and tracking setup questions."
            buttonLabel="Download editable worksheet (Markdown)"
            buttonHref="/downloads/melbourne-startup-discovery.md"
            accent="purple"
            previewCards={[
              {
                title: "Customer Brief Prompts",
                subtitle: "Markdown",
                color: "bg-[#ff3d00]",
                textColor: "text-white",
                rotationClass: "rotate-[-6deg]",
              },
              {
                title: "Event Planning",
                subtitle: "Markdown",
                color: "bg-[#00ffd7]",
                textColor: "text-black",
                rotationClass: "rotate-[7deg]",
              },
            ]}
          />
        </div>

      <ArticleReferences
          references={[
            {id: 1, href: "https://launchvic.org/featured-events/", title: "Featured Events | LaunchVic", publisher: "launchvic.org", category: "guide"},
            {id: 2, href: "https://sprintlaw.com.au/articles/business-startup-checklist/", title: "Business Startup Checklist Australia | Sprintlaw Australia", publisher: "sprintlaw.com.au", category: "guide"},
            {id: 3, href: "https://business.gov.au/guide/starting", title: "Guide to starting a business | business.gov.au", publisher: "business.gov.au", category: "guide"},
            {id: 4, href: "https://mlai.au/", title: "MLAI | Empowering Australia's AI Community", publisher: "mlai.au", category: "guide"},
          ]}
          heading="Sources & further reading"
        />

        <p><small>Resource map checked 29 October 2026 against the LaunchVic handoff, Innovation Victoria homepage, organiser-backed Melbourne listings and business.gov.au. The plan is fictional; no interviews, event attendance, acceptance or business outcomes are claimed.</small></p>
        <ArticleDisclaimer />

        <div className="my-12 not-prose" data-cf-component-id={"cta"} data-cf-component-type={"company-cta"} data-cf-component-label={"Company CTA"}>
          <ArticleCompanyCTA
            title="Find an AI community conversation"
            body="MLAI is an Australian not-for-profit, volunteer AI community. Browse its event calendar and check current locations, formats and attendance details for an activity that fits your technical question."
            buttonText="Explore MLAI events"
            buttonHref="https://mlai.au/events"
          />
        </div>
      </div>

        <div data-cf-component-id={"author-bio"} data-cf-component-type={"author-bio"} data-cf-component-label={"About the Author"}>
          <AuthorBio author={authorDetails} />
        </div>

        <ArticleFooterNav backHref="/articles" topHref="#" />
    </>
  )
}
