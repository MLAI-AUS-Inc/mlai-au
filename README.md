# MLAI website

The public MLAI website at [mlai.au](https://mlai.au). The production build
renders public HTML and serves it through Cloudflare. The website does not
sign members in or refresh sessions. **Log in** opens [MLAI Chat](https://chat.mlai.au/);
founders write [monthly Pulse updates](https://chat.mlai.au/my-startup/updates?view=new) there.

## Start here

New to the wider MLAI platform? Read the cross-repository guide in
[`mlai-engineering`](https://github.com/MLAI-AUS-Inc/mlai-engineering), then
return here for repository-specific commands. Until that repository is
published, use [`docs/NEW_DEVELOPER_SETUP.md`](docs/NEW_DEVELOPER_SETUP.md).

AI coding agents must read [`AGENTS.md`](AGENTS.md) before changing this
repository.

## What this repository owns

- Public pages, event guides, Studio intake, articles and downloadable resources
- Static HTML generation, public feed data and legacy URL redirects
- Public previews of MLAI founder tools; the member workspace lives in Chat

Old event dashboards link to public guides. Existing Roo account links go to Chat. Roo top-up links open a static,
session-free purchase review; only explicit terms acceptance can open Stripe
Checkout. The website does not process old app form submissions. Operations signs administrators in on its own domain. Deploy
the Operations login before rolling out this website change.

Routes are declared centrally in [`app/routes.ts`](app/routes.ts). Feature code
generally lives under `app/routes`, `app/components`, and `app/lib`.

## Requirements

- Bun 1.2.15 or newer (the package manager version is pinned in `package.json`)
- Node.js 18 or newer

## Local development

```bash
bun install --frozen-lockfile
test -f .dev.vars || cp .dev.vars.example .dev.vars
bun run dev
```

The development server is available at <http://localhost:5173>. Example values
are enough to render the public site shell. Features that call external
services need explicitly provisioned development or staging credentials; never
use production credentials for routine local development.

Common routes include:

| Area | Local path |
| --- | --- |
| Public website | `/` |
| Articles | `/articles` |
| Member login (redirect) | `/login` or `/platform/login` |
| Founder Tools public introduction | `/founder-tools/start` |
| HealthHack guide | `/healthhack` |
| Hackathon directory | `/hackathons` |

The build renders the canonical public pages, article URLs and directory pages
with the built Worker in an isolated local runtime. It does not require feed
credentials. On the first visit the browser refreshes events, newsletter
listings and time-sensitive article information using public loaders.
Query-specific views, redirects and errors still go through the Worker.

## Checks

For code changes, the minimum repository gates are:

```bash
bun run typecheck
bun run build
```

`bun run test:coverage:check` runs the full suite. IndexNow submission is a
separate manual command. `bun run typecheck` also validates internal article links.

## Configuration and deployment

- Client-visible values use `import.meta.env.VITE_*`.
- Server-side Worker bindings are accessed through the React Router loader or
  action environment, not `process.env`.
- Local Worker values live in the untracked `.dev.vars` file.
- Production bindings are configured in Cloudflare and `wrangler.jsonc`.
- Normal production deployment happens through the repository's reviewed
  GitHub workflow after merge. New engineers should not deploy during setup.

See [`AGENTS.md`](AGENTS.md) for the invariants that apply when porting code
from other frontend projects.

### Public event feeds

The homepage, events calendar and article cards read two server-only Worker
secrets. `LUMA_AUSTRALIAN_AI_API_KEY` belongs to [Australian AI](https://luma.com/australian-ai).
`LUMA_API_KEY` keeps existing MLAI events visible during the transition. Each
source can run independently. When retiring MLAI, remove its binding only
after checking that Australian AI covers every required public event.

The [Luma calendar API](https://docs.luma.com/reference/get_v1-calendars-events-list)
returns both managed and listed events when both access levels are requested.
The website keeps public Luma events only, prefers Australian AI on shared
event IDs and caches each source independently for ten minutes. Inspect
`/events.data` after a release and confirm the registration URLs and private
event exclusions. Initial document snapshots are built without credentials,
then the browser refreshes these feeds after hydration.

## Documentation map

- [`docs/NEW_DEVELOPER_SETUP.md`](docs/NEW_DEVELOPER_SETUP.md): onboarding for
  the original website/backend/Roo repository group
- [`AGENTS.md`](AGENTS.md): repository rules for AI coding agents

Keep task scratchpads, handoff notes, PR drafts, dated audits, and generated
reports local. Common filenames and output directories are gitignored; use
`.local/` for other working files. Commit maintained documentation and shared
configuration, and put review summaries in the pull request itself.

MLAI Chat drafts and publishes this site's articles through its GitHub connection.

## Public website analytics

Set `VITE_POSTHOG_PROJECT_TOKEN` to the public token for US PostHog project 782600 in the production Cloudflare **build environment** to enable the integration. Rebuild without the variable to disable it. Test and preview domains are excluded. Eligible public documents emit one `$pageview` and eligible links to the member portal emit `portal_link_clicked`. Both carry `surface=website` and `public_path`.

The SDK uses an in-memory anonymous identifier for the document. Global Privacy Control and Do Not Track suppress PostHog. Page titles, identity, referrers, query strings and fragments are excluded from its event payloads.

To verify the published page markup and SDK together, build locally with `VITE_POSTHOG_PROJECT_TOKEN=phc_local_build_fixture bun run build`, then run `node scripts/check-posthog-browser.mjs`. The check intercepts every browser request and inspects the event payloads locally.
