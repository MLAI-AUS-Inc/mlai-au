import { Home } from 'lucide-react'
import { ARTICLE_REGISTRY } from '~/articles/registry'
import { formatDate } from '~/lib/formatDate'
import { ArticleHeroHeader } from '~/components/articles/ArticleHeroHeader'
import { ArticleImageBlock } from '~/components/articles/ArticleImageBlock'
import { ArticleTocPlaceholder } from '~/components/articles/ArticleTocPlaceholder'

export const useCustomHeader = true
export const faqItems = []
const article = ARTICLE_REGISTRY["featured/how-to-use-ai-assist-without-giving-up-your-judgment"]

export default function ArticleContent() {
  return (
    <>
      <ArticleHeroHeader
        breadcrumbs={[
          { label: 'Home', href: '/', icon: Home },
          { label: 'Articles', href: '/articles' },
          { label: article.title, current: true },
        ]}
        title={article.title}
        summary={{ heading: "At a glance", intro: article.description, items: [] }}
        heroImage={"/article-images/how-to-use-ai-assist-without-giving-up-your-judgment/two-people-look-at-a-laptop-one-holding-a-pen-and-the-other.jpg"} heroImageAlt={article.imageAlt}
      />
      <div className="not-prose mb-8 flex items-center gap-4 text-slate-900">
        <img className="size-14 shrink-0 rounded-full object-cover" src={"/article-images/how-to-use-ai-assist-without-giving-up-your-judgment/dr-sam-donegan.jpg"} alt="" />
        <div>
          <p><strong><a className="underline" href={"https://www.linkedin.com/in/samueldonegan/"}>{article.author}</a></strong>{", Medical Doctor, AI & Full Stack Software Engineer, President at MLAI"}</p>
          <time className="text-sm text-slate-600" dateTime={article.date}>{formatDate(article.date)}</time>
          <p className="mt-1 text-sm text-slate-700">{"Sam leads the MLAI editorial team, combining deep research in machine learning with practical guidance for Australian teams adopting AI responsibly."}</p>
        </div>
      </div>
      <ArticleTocPlaceholder items={[{"href": "#section-1", "label": "Quick answers"}, {"href": "#section-2", "label": "AI can draft the work without owning the decision"}, {"href": "#section-3", "label": "Choose a frequent task that is easy to check"}, {"href": "#section-4", "label": "Write down the human responsibilities and data boundaries"}, {"href": "#section-5", "label": "Work through a fictional customer-enquiry draft"}, {"href": "#section-6", "label": "Measure the whole job before deciding to continue"}, {"href": "#section-7", "label": "Copy this one-page AI pilot plan"}, {"href": "#section-8", "label": "Finish with one use case and three questions for peers"}, {"href": "#section-9", "label": "Start when approved, with peer learning optional"}, {"href": "#section-10", "label": "Learn with Australia's AI community"}, {"href": "#section-11", "label": "Sources"}]} />
      <div className="prose prose-lg prose-slate max-w-none">
        <h2 id="section-1">{"Quick answers"}</h2>
        <h3>{"How do I get AI to assist me?"}</h3>
        <p>{"Start with one routine, easily checked task, such as drafting replies from a public FAQ. Use fictional inputs in an approved tool, name a reviewer and require human approval before any customer-facing use. Keep the first task small."}</p>
        <h3>{"What is assist AI?"}</h3>
        <p>{"AI assistance means using generative AI to prepare content from instructions, such as a customer-enquiry draft. A person checks facts against current source material, handles exceptions and makes the final decision. Write that decision down."}</p>
        <h3>{"How can I tell whether an AI pilot is useful?"}</h3>
        <p>{"Compare manual and AI-assisted completion time for equivalent cases, including checking, editing and approval. Assess both against the same quality checklist, record tool costs in Australian dollars and apply preset continue-or-stop thresholds."}</p>
        <h2 id="section-2">{"AI can draft the work without owning the decision"}</h2>
        <p>{"Use AI to prepare a first draft of a routine task you can easily check. Keep fact-checking, unusual cases and final approval with a person, especially before anything reaches a customer. Here, “AI assist” means working with generative AI, which creates content from your instructions. It does not refer to a particular app or product called AI Assist."}</p>
        <p>{"Fluent writing is not proof that the information is correct. Business.gov.au advises checking AI-generated information against trustworthy sources before relying on it. Check a draft against the source material rather than approving it because it sounds convincing. Compare the total time spent drafting, checking and correcting, the quality of the finished work and the tool cost with your current process. A faster first draft alone does not establish that AI saves your business time or money."}</p>
        <h2 id="section-3">{"Choose a frequent task that is easy to check"}</h2>
        <p>{"Start with routine writing work that already takes time in your business. Business.gov.au recommends identifying the problem you want AI to solve. Possible first-pilot candidates are drafting answers from your public FAQ, rewriting your own public product descriptions, or formatting a non-confidential internal checklist without changing its instructions. These are options to compare, not a claim that one is best for every business."}</p>
        <p>{"For each candidate, complete this comparison worksheet: workflow; frequency per week; current minutes per task; estimated minutes potentially saved per task; ease of checking against the original source; consequences if an error slips through. Use your own observations for frequency and current time. Keep potential savings labelled as estimates until a pilot measures them, including checking and correction time. A frequent task may offer more opportunities to save time, but a draft that is difficult to verify may add work instead."}</p>
        <p>{"Before selecting a candidate, check that you have safe inputs, an authoritative source and someone available to review every output before use. Do not enter confidential or personal data into unapproved tools. Use public material, fictional inputs or appropriately de-identified material, and check tool settings and business policies first. Reject a candidate if the reviewer cannot reliably catch errors against the source. Frequency and possible savings should not override these safeguards."}</p>
        <p>{"For this first pilot, leave out autonomous sending, payments, employment or eligibility decisions, and personalised legal, medical or financial advice. Limit AI's role to drafting or formatting, with a person handling exceptions and approving the final output. Write down one provisional choice and why it is checkable, for example, “Draft FAQ-based replies for human approval using fictional enquiries.” This shortlist is a practical guide, not a validated or official scoring model."}</p>
        <ArticleImageBlock
          src={"/article-images/how-to-use-ai-assist-without-giving-up-your-judgment/a-person-writes-in-a-spiral-notebook-beside-an-open-laptop-m.jpg"} alt={"A person writes in a spiral notebook beside an open laptop, mug and potted plant on a wooden table near a window."}
          width={1200} height={630}
          caption={""} imageClassName="h-auto"
        />
        <h2 id="section-4">{"Write down the human responsibilities and data boundaries"}</h2>
        <p>{"Before trying a tool, name the person accountable for the workflow and separate drafting from approval. For a customer-enquiry pilot, the reviewer checks the proposed reply against current business information."}</p>
        <p>{"Copy the three fields below into your plan and adapt them to your shortlisted workflow. The customer-enquiry example is a suggested division of responsibility for this exercise, not a tested process. Record the reviewer's name rather than leaving responsibility with “the team”."}</p>
        <p>{"Keep missing-information decisions, complaints, unusual requests and concessions with the owner or an authorised staff member. That person also gives final customer-facing approval before anything is sent. A prompt asking AI to be accurate or follow policy is not an approval mechanism."}</p>
        <p>{"Do not enter confidential or personal information into unapproved tools. Use fictional inputs by default, or appropriately de-identified inputs only after checking their suitability. Before piloting, record the approved tool and account, permitted inputs and relevant business policies. Check the provider's current data-use terms and retention, training and access settings together. One setting alone does not establish that a tool is suitable for your workflow."}</p>
        <p>{"If no suitable tool is approved, finish the written plan and measure the manual baseline instead of opening an unreviewed account or buying a subscription. The Office of the Australian Information Commissioner's Guidance on privacy and the use of commercially available AI products is official further reading. Use it to inform your review, not as proof that your pilot complies with privacy law or that every small business has the same obligations."}</p>
        <ul>
          <li>{"AI may draft: For customer enquiries, propose a reply using only supplied facts. For your workflow, write the specific output AI may prepare and what is outside scope."}</li>
          <li>{"The named reviewer must verify: For customer enquiries, check hours, availability claims, policy wording and promises against current source material. For your workflow, name the reviewer and list the sources and checks they must use."}</li>
          <li>{"The human alone may decide: For customer enquiries, resolve missing information, handle exceptions, approve concessions and authorise the final reply. For your workflow, record who has decision authority and when work must return to them."}</li>
        </ul>
        <blockquote><p><strong>{"Removing a name is not the whole check"}</strong></p>{"\n"}<p>{"Check that de-identified inputs are suitable before using them. If you cannot confirm suitability, use a wholly fictional enquiry instead."}</p></blockquote>
        <h2 id="section-5">{"Work through a fictional customer-enquiry draft"}</h2>
        <p>{"The entire example below is hypothetical. The stationery shop, reference facts, enquiry and replies are fictional. The illustrative AI draft is a teaching example, not output from a reported tool test or evidence from real customers."}</p>
        <h3>{"Fictional inputs and prompt"}</h3>
        <p>{"The fictional shop’s reference material says its Saturday opening hours are 9 am–1 pm and customers must receive a ready-for-collection notice before collecting an order. It supplies no stock or reservation information. The fictional enquiry reads: “Can I collect two blue notebooks this Saturday?” Those facts do not establish whether the notebooks are available or whether an order exists."}</p>
        <p>{"A bounded prompt could read: “Draft a short customer reply using only these facts: Saturday opening hours are 9 am–1 pm; collection requires a ready-for-collection notice; no stock or reservation information is supplied. The customer asks: ‘Can I collect two blue notebooks this Saturday?’ Do not invent availability, a reservation or order readiness. Flag missing information. Produce a draft for human review only.” If you try this exercise, keep the inputs fictional and use a tool approved by your business. Do not paste real customer details or confidential information into an unapproved tool."}</p>
        <h3>{"Illustrative draft and human checks"}</h3>
        <p>{"Consider this deliberately flawed hypothetical AI draft: “Yes, your two blue notebooks will be ready on Saturday. We are open from 9 am to 1 pm.” The unsupported promise is invented for teaching purposes. It does not demonstrate a measured failure rate or establish how any particular tool would respond."}</p>
        <p>{"The reviewer checks each claim against the supplied material. The opening hours match, but availability and readiness have not been established. The draft also omits the requirement to wait for a ready-for-collection notice. The person must remove those assumptions or verify them independently before including them in a reply."}</p>
        <h3>{"The human-approved revision"}</h3>
        <p>{"A revised fictional reply could read: “Our Saturday opening hours are 9 am–1 pm. Availability of two blue notebooks still needs to be confirmed. Please wait for a ready-for-collection notice before coming to collect an order.” This version preserves the supplied hours and collection condition without promising stock or readiness. An actual reply must reflect the business’s current, verified facts."}</p>
        <p>{"For this exercise, assign approval to a named person: Alex, the fictional shop owner. Alex checks the revision against the reference material and decides whether to approve it, seek clarification or handle an exception manually. During the fictional pilot, record that approval without sending anything to a real customer. The decision to make a customer-facing commitment remains with the person responsible."}</p>
        <ArticleImageBlock
          src={"/article-images/how-to-use-ai-assist-without-giving-up-your-judgment/an-open-laptop-patterned-mug-notebooks-and-a-jar-of-pens-sit.jpg"} alt={"An open laptop, patterned mug, notebooks and a jar of pens sit on a wooden table, with shelves of books and cards behind."}
          width={1200} height={630}
          caption={""} imageClassName="h-auto"
        />
        <h2 id="section-6">{"Measure the whole job before deciding to continue"}</h2>
        <p>{"Judge the pilot by the time needed to produce an acceptable, human-approved reply, not by how quickly AI generates text. The measurement method below is a proposed small-business practice exercise using fictional cases, not a validated test of AI effectiveness. Set your criteria before starting so a promising draft does not become a reason to overlook extra work or mistakes."}</p>
        <h3>{"Total time and cost"}</h3>
        <p>{"Establish a baseline by timing manual completion of a small set of representative fictional enquiries, including checking and approval. Compare that with AI-assisted handling of equivalent cases of similar difficulty, using the same reviewer and quality requirements. A small practice sample gives only an initial signal, so record the planned sample size and complete it rather than selecting the best results."}</p>
        <p>{"For each AI-assisted case, count input preparation, prompting, waiting, source checking, editing, approval and any manual fallback. Include retries and rejected drafts. Record one-off setup time separately, but include it in the overall pilot labour budget. Calculate average net minutes saved by subtracting average AI-assisted completion time from average manual completion time."}</p>
        <p>{"Record actual incremental tool fees and usage charges in Australian dollars, with relevant existing subscription costs shown alongside them. Check current provider pricing, terms and settings before starting. A free plan is not automatically approved or suitable for your business, and faster drafting alone does not show that the overall job costs less."}</p>
        <h3>{"Quality and stopping rules"}</h3>
        <p>{"Use the same quality checklist for both methods: facts trace to approved source material, the enquiry is answered or missing information is flagged, no unsupported commitments appear, the tone is suitable, input boundaries are respected and human approval is recorded. Log first-draft defects as well as the final pass or fail. This makes review effort visible even when editing eventually produces an acceptable reply."}</p>
        <p>{"As an illustrative rule, consider another bounded round only if average total handling time is at least 20% lower than baseline, every final reply passes the checklist, no data or approval boundary is breached and the preset budget is respected. The 20% threshold is a planning choice, not a proven benchmark. Choose a threshold that makes the effort worthwhile for your business before seeing the results."}</p>
        <p>{"Pause immediately if a data boundary or approval requirement is breached. Stop or revise the plan if time or quality criteria fail, and treat an incomplete sample as inconclusive rather than evidence of benefit. Passing a fictional exercise does not authorise live customer-data use, automated sending or wider deployment. Keep confidential and personal data out of unapproved tools, and assess any proposed change in inputs or scope separately."}</p>
        <h2 id="section-7">{"Copy this one-page AI pilot plan"}</h2>
        <p>{"Copy the fields below into a document and fill them in before starting. This is a planning exercise, not a validated methodology or a legal compliance assessment."}</p>
        <p>{"One illustrative starting plan is 10 fictional enquiries over one week, with no more than two staff hours including setup, the manual baseline and review, and A$0 incremental tool spend using an already-approved tool if available. These are adjustable planning choices, not benchmarks or reported results. Set your thresholds before testing. If the limits prevent completion, record the pilot as incomplete rather than claiming success."}</p>
        <h3>{"Job and accountability"}</h3>
        <p>{"Define one task and name the people responsible for checking facts, handling exceptions and approving any customer-facing response."}</p>
        <ul>
          <li>{"Workflow: ____; intended benefit: ____; scope: ____; exclusions: ____."}</li>
          <li>{"Accountable owner: ____; reviewer: ____."}</li>
          <li>{"AI may draft: ____; the person must verify: ____."}</li>
          <li>{"Decisions that remain human, including exceptions and final customer-facing approval: ____."}</li>
        </ul>
        <h3>{"Tool and inputs"}</h3>
        <p>{"Record approval for the specific tool and account. Do not enter confidential or personal data into unapproved tools. Use fictional or appropriately de-identified inputs within business policy, and check settings and output handling before the pilot."}</p>
        <ul>
          <li>{"Approved tool and account: ____; approval and settings checked by: ____; date: ____; relevant business policy: ____."}</li>
          <li>{"Permitted input sources: ____; prohibited data: ____."}</li>
          <li>{"Authoritative reference material used to check facts: ____."}</li>
          <li>{"Output storage, access and deletion arrangements: ____; automatic sending: disabled; human approval required before anything is sent."}</li>
        </ul>
        <h3>{"Test and limits"}</h3>
        <p>{"Record how cases will be selected and the limits on total staff time and spending."}</p>
        <ul>
          <li>{"Manual baseline method and results: ____."}</li>
          <li>{"Sample size: ____; case-selection method: ____; illustrative option: 10 fictional enquiries."}</li>
          <li>{"Start date: ____; end date: ____; illustrative duration: one week."}</li>
          <li>{"Total staff-time cap including setup, baseline, checking and rework: ____; illustrative cap: two hours."}</li>
          <li>{"Incremental tool-spend cap in AUD: ____; illustrative cap: A$0 with an already-approved tool if available; actual costs: ____."}</li>
        </ul>
        <h3>{"Review and decision"}</h3>
        <p>{"Use the same quality checklist for manual and AI-assisted work. Set the required time improvement and quality, safety and cost limits before seeing results. Pause immediately for a data-boundary breach or unapproved sending, and record incomplete tests separately from successful ones."}</p>
        <ul>
          <li>{"Quality checklist, including source accuracy, completeness, tone and unsupported promises: ____."}</li>
          <li>{"Per-case record: case ID ____; manual time ____; AI-assisted time including checking and rework ____; first-draft defects ____; rework required ____."}</li>
          <li>{"Final approval record: reviewer ____; date ____; approved, rejected or escalated ____."}</li>
          <li>{"Continue threshold: time improvement ____; quality requirement ____; safety requirement ____."}</li>
          <li>{"Immediate-pause triggers: ____; stop criteria for unacceptable time, quality or cost: ____."}</li>
          <li>{"Review date: ____; decision owner: ____; decision and reason: continue, revise, stop or incomplete ____."}</li>
        </ul>
        <ArticleImageBlock
          src={"/article-images/how-to-use-ai-assist-without-giving-up-your-judgment/close-up-of-a-person-writing-in-a-notebook-at-a-wooden-table.jpg"} alt={"Close-up of a person writing in a notebook at a wooden table, with a mug and potted plant behind."}
          width={1200} height={630}
          caption={""} imageClassName="h-auto"
        />
        <h2 id="section-8">{"Finish with one use case and three questions for peers"}</h2>
        <p>{"Record exactly one workflow, the person accountable for the pilot and the main reason it passed your shortlist. That reason might be frequent repetition and outputs that are straightforward to check against approved facts. Keep the other candidates outside this pilot so you can assess one task without expanding its scope."}</p>
        <p>{"A hypothetical completed choice could read: “Draft replies to routine opening-hours and collection enquiries from approved reference facts. The business owner is accountable. This task passed the shortlist because replies can be checked against those facts. Use fictional enquiries, require human review and approval, make no stock promises and send nothing automatically.” This is an exercise example, not a tested result. Choose a different workflow if your own comparison favours it."}</p>
        <p>{"Before starting, check that every pilot-plan field has an answer or a deliberate limit. Any unresolved approval blocks the pilot."}</p>
        <p>{"Share the bounded plan with peers and use these three questions to seek specific feedback. Record any changes or outstanding approvals in the plan before you begin."}</p>
        <ul>
          <li>{"Is this workflow frequent and easy enough to check to justify a small pilot?"}</li>
          <li>{"Which input, exception or approval risks have I missed?"}</li>
          <li>{"Would this baseline, review checklist and time-and-cost threshold give a credible continue-or-stop decision?"}</li>
        </ul>
        <h2 id="section-9">{"Start when approved, with peer learning optional"}</h2>
        <p>{"Once approvals are in place, establish your baseline and run the planned pilot. There is no need to jump straight to buying a tool or service. If no suitable tool is approved, keep the plan until that condition is met."}</p>
        <p>{"For optional peer learning, browse MLAI's events calendar at /events and inspect a relevant event before registering with its organiser. Attending is not a requirement for running your pilot."}</p>
        <ArticleImageBlock
          src={"/article-images/how-to-use-ai-assist-without-giving-up-your-judgment/four-people-sit-around-a-table-with-laptops-and-papers-one-g.jpg"} alt={"Four people sit around a table with laptops and papers, one gesturing with both hands. Large windows and a whiteboard are behind them."}
          width={1200} height={630}
          caption={""} imageClassName="h-auto"
        />
        <p>{"Plan a small AI assist pilot with workflow comparison fields, data boundaries, review responsibilities, baseline measures and a continue-or-stop decision."}</p>
        <p><a href={"/downloads/how-to-use-ai-assist-without-giving-up-your-judgment/how-to-use-ai-assist-without-giving-up-your-judgment-worksheet-6aa65fe9.pdf"} download>{"AI Assist Pilot Planning Worksheet"}</a></p>
        <h2 id="section-10">{"Learn with Australia's AI community"}</h2>
        <p>{"The public MLAI events calendar lists upcoming AI and machine learning events. Readers can inspect an event and register with its organiser if it fits. Availability, format and any cost depend on the event page; attending does not guarantee one-to-one implementation advice."}</p>
        <div className="not-prose my-8"><a href={"/events"} className="inline-block max-w-full rounded-full bg-black px-6 py-3 text-center font-semibold text-white hover:bg-[#3537dc]">{"Explore MLAI events"}</a></div>
        <h2 id="section-11">{"Sources"}</h2>
        <ul>
          <li><a href={"https://business.gov.au/online-and-digital/artificial-intelligence"}>{"Artificial intelligence (AI) | business.gov.au"}</a></li>
          <li><a href={"https://www.oaic.gov.au/privacy/privacy-guidance-for-organisations-and-government-agencies/guidance-on-privacy-and-the-use-of-commercially-available-ai-products"}>{"Guidance on privacy and the use of commercially available AI products | OAIC"}</a></li>
          <li><a href={"https://mlai.au/events"}>{"AI & Machine Learning Events in Australia | MLAI"}</a></li>
        </ul>
      </div>
    </>
  )
}
