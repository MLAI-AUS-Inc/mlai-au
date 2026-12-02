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
Every displayed link points through a signed-in resource route that re-fetches
canonical state and checks release time. No resource rows are copied or released.
Unknown challenge titles still display with no invented artwork. Rural Healthcare
has no logo, preserving the common header alignment.

Before release, verify the five staged rows' grouping and private storage policy
in authorized staging without copying production content into fixtures. A portal
redirect cannot revoke an external file/video URL already known to a viewer.
Raw storage ACLs and video-host visibility are separate release prerequisites.

## Local checks

- `bun test tests/kindness-app.test.ts tests/kindness-portal.test.ts`
- `bun run typecheck` and `bun run build`
- `bunx playwright test --config playwright.kindness.config.ts`

The dedicated browser harness binds to loopback, supplies synthetic auth/team/
resource/offer state, and runs the actual app routes on desktop and mobile. It
never contacts vendors, real accounts, organisers or production APIs. It verifies
native create/join/approve/submission actions against the fixture API; backend
membership enforcement has separate migration-free tests in the companion PR.
