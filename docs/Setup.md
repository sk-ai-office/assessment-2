# Run and review

## Local setup

Use Node.js 24 and npm. From the repository root:

```sh
cd app
npm ci
npm run build
npm start
```

Open http://127.0.0.1:4185. No account, key or database is needed locally. Records are stored in memory and reset when the server stops.

The root is the submission story, with working discovery and childcare apps embedded beside the explanation. The original discovery dashboard retains ministry, platform and AI/service filters, three sort orders, research tabs, sharing and exports. `/discovery` is for government employees. `/walkthrough` follows the provider's journey. `/family`, `/provider` and `/ministry` are separate apps connected to the same API and workspace.

## Follow the story

1. Open **Childcare walkthrough**. A new workspace starts with Alex's fictional provider application.
2. Prepare and submit it. Open Ministry to request a correction. Return to Provider, save a correction privately, then resubmit. Ministry reviews the submitted version and records a separate decision.
3. After approval, Provider confirms operational readiness, then opens intake from **Listing**.
4. In Family, search **Meadow**, open the listing, review Avery's application, consent and send.
5. In Provider → **Family applications**, respond. Return to Family → **My applications** to see that same response and status.

The samples are Alex/Meadow & Pine (Provider), Morgan/Avery (Family), and Jordan (Ministry). These are fictional perspectives, not passwords or real identities. Existing workspaces are preserved. **Preview controls** can explicitly restart the licensing journey or start an already-operational connected example.

## Verify

```sh
npm test
npm run build
```

The tests cover consent, corrections, private drafts, separate decisions, activation, role views, persistence, conflicts and HTTP behavior. They use fictional data and make no AI calls. In an environment that prohibits local listening ports, `CHILDCARE_IN_PROCESS_TESTS=1 npm test` uses the real request handler in process instead; this does not verify the network layer.

The November 27 production build passed all 88 tests on Node 24.22.3, including the normal HTTP transport, before building the site. The live provider application, Ministry correction and decision, operational activation, family consent and provider response were also exercised through the browser. See the [build record](Build-record.pdf) for five expected/actual cases, including failure boundaries.

After deployment, the optional scripts `scripts/verify-live.mjs` and `scripts/verify-operations-live.mjs` accept the verified HTTPS origin as their argument. They create isolated fictional workspaces and exercise actual backend requests. They do not bypass deployment protection or call AI.

## Hosted setup

Import this repository in Vercel with **Root Directory: `app`**. The included configuration runs the tests, builds Vite, and routes `/api` to the Node function. The existing `assessment-2` project is connected to this repository: production deployments identify their source commit, replacing the earlier manual ZIP deployment process.

For persistence, connect the approved Neon database and provide `DATABASE_URL` privately to the server. For a new database, run `npm run db:setup` once from `app`; this creates the required tables. Keep existing schema/data when connecting the existing demo database. Never commit environment files or put secrets in `VITE_` variables.

Leave `AI_HELP_ENABLED` unset for normal review. The source guide and all service workflows remain available. Optional AI explanations require `AI_HELP_ENABLED=true`, a private `OPENAI_API_KEY`, and available API credits. The helper can explain guidance but cannot submit, approve or edit records. It sends a question, role/stage and public guidance, not family profiles or form answers. Usage is rate-limited and budget-reserved; failures leave the source guide available.

Enable **Web Analytics** in each Vercel project and deploy the included `public/analytics.js`. It records pageviews only, removes URL queries/fragments and skips local and embedded previews. Confirm an event in the dashboard before claiming tracking is working. Form values and custom events are not sent.

## Dependencies and services

`package-lock.json` fixes installed versions. Runtime packages are React/React DOM 19.2 (MIT), lucide-react 0.468 (ISC), Leaflet 1.9.4 (BSD-2-Clause), and the Neon driver (MIT). Vite 7.3.8 and its React plugin 5.1 are build dependencies (MIT). Licence notices are in [app/third-party](../app/third-party/).

Hosted services are Vercel and Neon. Maps load OpenStreetMap tiles; the search list still works without the map. OpenAI is optional. ElevenLabs is used to produce narration, not to run the apps. Only public research and fictional sample records are included. Public source links appear beside evidence and service guidance. Evidence counts describe the reviewed sample, not population prevalence.

## Pilot boundary

The prototype does not issue real licences, award funding, submit government forms, verify premises or send email/SMS. Demo role selection is not production authentication. Cookie-isolated workspaces expire after seven days. Drafts stay private until submitted; withdrawal removes in-app provider access but cannot recall information already seen.

Before real use, a government service owner must validate the service rules and content with families, providers and staff; establish real identity/access controls, approved hosting and data residency, privacy/security review, retention and audit rules, accessibility testing, integrations and support. The current function region is `iad1`, not a government hosting approval. Measure completion time, repeated entry and rework before claiming improvement.
