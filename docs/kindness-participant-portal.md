# Kindness participant portal

The native `/kindness/app` routes retain the existing MLAI session, team creation,
join approval, submission and organiser release handlers. The visual reference
supplies artwork and layout only. Credits appears after the canonical current-team
API confirms membership; the Credits loader and backend endpoint enforce that
independently of navigation. A pending join or Luma registration is not membership.
No separate password. All participant routes stay out of the sitemap, static
allowlist and marketing analytics and use private/no-store responses and noindex.

Credits content is a protected backend runtime payload, not a frontend constant.
See [backend draft #1493](https://github.com/MLAI-AUS-Inc/mlai-backend/pull/1493) and its `docs/kindness-participant-credits.md` for the schema, source-content
checklist, unresolved terms, provisioning requirements and backend-first sequence.
No live configuration is written by this change. Missing content shows an
unavailable state; ineligible direct requests return 403 without content.

Brief cards are constructed only from released canonical resource rows. One row
may contain its primary link and HTTPS links in its plain-text/Markdown body;
separate rows with matching titles and brief/video suffixes group together.
Every fallback link points through a signed-in resource route that re-fetches
canonical state and checks release time. Released, valid YouTube URLs additionally
render inline using a youtube-nocookie.com embed. Embeds are constructed only
after the per-row release filter and HTTPS/no-credentials validation; sealed or
invalid destinations never enter participant loader data. No resource rows are copied or released.
Unknown challenge titles still display with no invented artwork. Rural Healthcare
has no logo, preserving the common header alignment.

The canonical staged naming convention is one `: brief` row and one `: video`
row for each of **HomeScore**, **MLAI Volunteering**, **Pausentry**, **Rural Healthcare**
and **Stone &amp; Chalk**. The literal `&amp;` and decoded `&` spelling group together.
These ten labels produce five cards and four logos (HomeScore uses the supplied
La Vie artwork); Rural Healthcare remains unbranded. A missing sibling, future or invalid
release timestamp, or unavailable resource response never makes a row released
by inference from its matching title. Unknown released titles remain unbranded. Synthetic unit and
browser fixtures use these exact labels without any real destinations.
Before release, verify private storage policy in authorized staging without
copying production content into fixtures. A portal
redirect cannot revoke an external file/video URL already known to a viewer.
Raw storage ACLs and video-host visibility are separate release prerequisites.

Home and Submit retain main's admin-driven `getSubmissionDeadline` /
`effectiveDeadline` behavior, including fallback, moved and closed deadlines.
Submit refetches the deadline on POST; the backend also enforces its own deadline.

Navigation reads the active child loader's `hasTeam` solely for presentation.
Home, Team, Submit and Credits reuse their existing server team lookup instead of
repeating one in the layout; Briefs makes one lookup. No membership cache spans
requests. Credits still rechecks the canonical team server-side and calls the
independently authorized backend endpoint. Revocation wins even if the earlier
team lookup or a stale client navigation indicated membership.

## Local checks

- `bun test tests/kindness-app.test.ts tests/kindness-portal.test.ts`
- `bun run typecheck` and `bun run build`
- `bunx playwright test --config playwright.kindness.config.ts`

The dedicated browser harness binds to loopback, supplies synthetic auth/team/
resource/offer state, and runs the actual app routes on desktop and mobile. It
never contacts vendors, real accounts, organisers or production APIs. It verifies
native create/join/approve/submission actions against the fixture API; backend
membership enforcement has separate migration-free tests in the companion PR.

The browser checks start at `/kindness/app`, exercise approved/pending/revoked
access (including document, data and direct fixture API requests), and compare
Home/Submit after the synthetic admin deadline moves and closes while a form is
open. They assert one frontend team request per full page, five paired challenge
cards, four logos, released inline players with fallback links, sealed/resealed
absence and direct-link denials at desktop and 320px mobile widths. YouTube is
stubbed locally; real player playback, email login, ORM membership and production
secrets/storage ACLs require the approved staging smoke. No live data was used.
