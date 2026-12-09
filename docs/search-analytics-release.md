# Search and analytics release checklist

Keep this checklist open through human review and live verification. Record the candidate commit, build revision, date, reviewer and evidence for each gate in the release record. Keep account exports, tested HTML, screenshots and contact details in the private release record.

## Candidate status

| Recommendation | Repository decision or evidence | Owner of the remaining check and what to record |
| --- | --- | --- |
| Preserve the public article when optional data fails | Calendar suggestions refresh separately. The built-Worker test interrupts optional requests and compares the six hydrated heads, article bodies and raw sitemap responses. | **MLAI Search Console verified owner.** After approved deployment, capture Google's tested HTML and resource log for the six URLs. Compare its revision and canonical with the release before requesting another crawl. |
| Classify exclusions and retain intentional restrictions | Four held articles, account and utility routes, real 404s, and canonical variants retain their intended treatment. The sitemap and internal-link checks run locally. | **MLAI Search Console verified owner.** Export the URL examples for each reason. Classify remaining individual URLs using the instructions below. Review the unused token against approved owners. |
| Keep the separate utility private | No website route or ownership change is required for that host. | **Utility service owner.** Verify authentication privately and decide with the property owner whether to request removal. |
| Attribute public campaigns | The Worker recognises two complete fixed tuples on three destinations. A consenting visit transfers just a fixed label in tab storage for up to one minute. The clean document consumes it once. Unknown referrers and arbitrary parameters suppress measurement. | **MLAI Main analytics editor.** Run the newsletter and social examples in DebugView and check session acquisition after processing. The campaign publisher must use the exact approved URLs. |
| Measure successful Studio forms and offsite intent | The project brief and final builder submit have separate, success-only events. Destination links use click names. No form values go into these events. | **MLAI Main analytics editor.** Compare the two test receipts with server acceptance, check the stream and one page view per visit, then mark the verified successes as key events. Use destination totals for offsite completions. |
| Improve event, home, newsletter and article copy | Six priority guides revised, four adjacent guides read, and all 62 registry entries inventoried. The homepage explains the mission. The Kindness URL carries its recap and the newsletter signup link remains visible when the feed fails. | **Sam Donegan, MLAI President, or nominated editor.** Read the candidate, check event credits against cleared public material, try a reader resource and record sign-off or corrections against the commit. |
| Verify rendering, structured data and newsletter delivery in production | The mobile browser gate checks H1s, overflow, Article/Service markup and the newsletter fallback with failed external services. | **MLAI website release owner.** Approve a release separately, compare the deployed revision, run the Rich Results Test and fetch the feed from the deployed network. |
| Compare performance and separate properties | The checklist defines equal date windows, hostname filters and destination reporting. MedHack has its own site and stream. | **MLAI Main analytics editor** owns the main-site comparison. **MedHack website owner** owns its www canonical and decision about between-event copy. |

## Before release

- [ ] Run the following from the candidate commit with Bun 1.3.5. The repository has no separate lint command. Keep the test token local to the build fixture.
- [ ] Record the existing production revision and rollback version. Compare the header on the actual HTML document with the candidate SHA after an approved release. Also compare the loaded asset URLs, response status, render marker, cache status and robots header. A matching user agent string cannot establish which response Google received.
- [ ] Get the editorial sign-off below, then obtain explicit release approval.

```sh
bun install --frozen-lockfile
bun run typecheck
bun run test:coverage:check
VITE_POSTHOG_PROJECT_TOKEN=phc_local_build_fixture bun run build
bunx playwright install chromium
bun run test:articles:browser
bun run check:search-analytics
node scripts/check-posthog-browser.mjs
```

Set `CHROMIUM_PATH` when using an installed Chromium. The separate `bun run check:indexing:browser` fixture takes the same override or uses installed Google Chrome. Typecheck verifies article links. The build verifies source assets, generated downloads and sitemap coverage. The browser gate runs a built Worker with simulated external services. Its GA assertions inspect the tag queue. A green run leaves the Google account checks open.

## Search and reader access

- [ ] On mobile, compare the raw and hydrated head and read the body of the six guides below. Each needs a successful fetch, its own title, a single clean canonical and indexable robots directives. Switch from the Kindness recap into the participant login and back. The login needs its sign-in form, noindex and no canonical. Test the article index, Studio, a withheld article, the top-up utility, a real missing URL and a known redirect.
- [ ] In the main site's Search Console, inspect each exact URL, select **Test live URL**, then **View tested page**. Save the tested HTML, screenshot, loaded resources and JavaScript errors privately. Compare them with the same revision in a mobile browser and with JavaScript disabled. Record the user-declared canonical and fetch/indexing permission. The indexed inspection has the separate Google-selected canonical. If the discrepancy persists, identify the failing response or resource on that revision before changing metadata.
- [ ] After the live checks pass and the release owner approves, request indexing for priority canonical URLs and start validation on the affected issue. Check subsequent crawl dates, indexed status and URL-level impressions on matching windows. A successful live test establishes eligibility.
- [ ] Export each Page indexing reason. Join the examples to the current sitemap and redirects by hostname and URL. For noindex, check publishing status and the rendered document. For crawled but unindexed pages, review the reader task, body, internal links and previous clicks. For a redirect, fix links that still point at an old location and test the complete chain. Retain 404/410 when there is no equivalent page. Leave correctly canonicalised alternates alone. Inspect Google's selected URL for an unresolved duplicate, and decide whether the robots-blocked URL is public before changing its rule. The slash variants of Events and Kindness prefer their slashless pages.
- [ ] The utility host belongs to its service owner. Verify its existing access restrictions privately and use the appropriate Search Console removal process if authorised. Keep endpoints and ownership out of this website change. Have the verified property owner reconcile the unused token with authorised owners before considering removal.
- [ ] Run the Rich Results Test on an article and Studio. Record detected Article/Service data, errors and visible content agreement. Google supports only certain search enhancements. Check mobile home, articles, events and Studio against the actual pages. Record the date and scope of the Search Console experience and HTTPS samples.

### Article sample and copy decisions

All six live under `/articles/featured/`. Keep the author, original publication date, sources, URL and any measured or fictional example attached to its original context.

| Slug | What the reader should be able to do |
| --- | --- |
| `what-is-artificial-intelligence-in-simple-words` | Explain how a spam filter differs from a timer, then try the eight-question quiz. Keep the everyday examples and worked answers. |
| `learn-ai-melbourne` | Choose between a beginner session, technical course or qualification. Read the dated fee comparison and check the next intake with the provider. |
| `startups-in-melbourne-for-ai-builders-and-new-founders` | Choose a first conversation with a teammate or someone who actually does the job. Use the official Victorian support links. |
| `how-to-start-a-startup-as-an-ai-builder` | Ask about the last time someone did the job, then reproduce the delivery test. Keep its failed requirement and HOLD decision. |
| `best-meetup-websites-for-ai-and-startup-communities-in-australia` | Choose a recurring group or city workshop and check its prerequisites before booking. Keep the dated comparison and publisher disclosure. |
| `a-practical-guide-on-how-to-create-an-artificial-intelligence` | Run the local classifier, ask about parking and inspect the wrong answer. Keep the fictional dataset, executable tests and limitations. |

- [ ] An MLAI human editor should read the changed passages sentence by sentence, use one promised resource and review the recap against public event material. Record the editor, date, candidate SHA, corrections and approval. The recap uses the public programme and partner credits. Winner identities, attendance totals and claimed outcomes need separate evidence. Verify the homepage mission of helping create 1,000 Australian startups by 2030, MLAI's volunteer-run not-for-profit status and Sam’s role as President.
- [x] Inventoried the registry, its publication flags and the rendered articles. Checked priority openings, headings, dated examples, links and downloads. The corpus had 58 published articles and four held notices. Tables appeared in 55 published bodies and download links in 47. Keep the data-science job guide's worked portfolio example, the accelerator finder's dated eligibility checks, the Melbourne events guide's dated shortlist and the AGI guide's distinction between definitions. Preserve the four notices covering coding benchmarks, Singapore programme counts, salaries and AI Bits issue 9 until their evidence problems are resolved.
- [ ] Check that the newsletter link leads to the publisher's signup section with the feed empty, rejected or the embed unavailable. Verify the live RSS response from the deployed network. Check the hackathon discovery and contextual article links on mobile.

For editing, compare the opening with other pieces in its genre. Keep a beginner explanation concrete and leave the source limitations in the technical guides. Cut repeated setup, change long noun phrases back to verbs and keep the author's local phrasing. Read the sentences in order before adding a joke. The research found genre effects, different patterns in editing and generation, and loss of stylistic variety during rewriting. These are editing checks. [Genre study](https://aclanthology.org/2026.findings-emnlp.1375/) · [Editing study](https://aclanthology.org/2026.emnlp-main.1725/) · [Linguistic diversity study](https://www.nature.com/articles/s41562-026-02550-0)

## Campaigns, consent and outcomes

- [ ] Use only the HTTPS apex and the exact public landings `/`, `/kindness` and `/mlai-studio`. The two campaign links below use fixed labels. Confirm these labels with the campaign owner before distribution. Other values receive no attribution. Never add audience names, email addresses, identifiers, free text or provider tokens.

```text
?utm_source=newsletter&utm_medium=email&utm_campaign=mlai_updates
?utm_source=linkedin&utm_medium=social&utm_campaign=mlai_updates
```

- [ ] Use a fresh browser profile. Test before choosing analytics, after declining, after granting, and with DNT or GPC. Compare clean Events with clean Kindness under identical settings. With consent, an approved campaign reloads on the clean canonical URL and configures the main Google tag before one manual page view. Refresh again and check that the handoff was consumed. Test duplicate keys, extra keys, unknown values, a private referrer, query/hash, authenticated paths and the participant login. SDKs and campaign values must stay out of protected documents. Repeat through an internal link and browser Back.
- [ ] Confirm the **MLAI Main** stream's measurement ID matches the website config. Use **Admin → Data display → DebugView**, select the test device, then repeat the journeys and expand event parameters. Use a device-only analytics debugger or approved local override with debug mode enabled before tag initialisation. Tag Assistant URLs can add a query which intentionally disables analytics. Keep the public URL guard intact. In **Reports → Realtime**, check the hostname and stream. Check the network payload and page title/location/referrer for accidental form values. Verify Enhanced Measurement history changes, form interactions and outbound-link settings against the single manual page view and bounded click events.
- [ ] Grant analytics on the public site, submit an authorised test Studio project brief and builder application, and confirm a successful server response for the final submit. Watch for exactly one respective `studio_project_brief_submitted` or `studio_builder_application_submitted`. Try a validation error, failed request, retry and double click. From the success receipt, follow an internal link, go Back and Forward, and refresh. The event total must stay at one. Send a second independent test brief and expect the total to reach two. A partial builder lead, CTA click or form consent alone must never count. The forms have no marketing SDK. A consenting successful submit shows the receipt on a clean Studio document. A denied submit retains the inline confirmation.
- [ ] Treat `studio_booking_click`, `volunteer_application_click`, `newsletter_subscribe_click`, `event_registration_click` and `member_app_click` as interest only. Calendar bookings, volunteer submissions in MLAI Chat, Substack subscriptions and Luma registrations finish with the destination operator. Reconcile their confirmed aggregate counts by provider, event and date window. Record discrepancies without joining identities or inferring individual conversions. Embedded newsletter interactions are outside the link-click count.
- [ ] Only after confirmation in DebugView and Realtime, the main-property editor can open **Admin → Data display → Events**, find each verified success event and mark it as a key event. Record its exact name, counting method and activation date. Leave existing purchase configuration for its owner. Do not mark `article_conversion` or intent clicks alongside a Studio success.
- [ ] In acquisition reporting, verify session source, medium and campaign for the two test links after processing. Compare branded and non-branded search by landing page, country and device on equal date windows. Compare engagement, outcomes and mobile journeys separately. Keep the MedHack property and www event site separate. Its owner should decide between an event recap and next-edition signposting and verify its preferred www canonical before considering any cross-domain setup.

Google's [URL Inspection guidance](https://support.google.com/webmasters/answer/9012289), [campaign configuration reference](https://developers.google.com/analytics/devguides/collection/ga4/reference/config), [DebugView instructions](https://support.google.com/analytics/answer/7201382) and [key-event instructions](https://support.google.com/analytics/answer/13128484) describe the account-side checks.
