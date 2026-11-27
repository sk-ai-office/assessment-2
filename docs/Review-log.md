# Focused improvement and verification log

The first 40 entries below preserve the earlier review state. The November 27 addendum records the subsequent restoration, release and actual screen recording. Earlier pending items are historical, not current release claims.

These are 40 focused review passes across requirements, UX, implementation and release readiness. They are not 40 independent participant studies or 40 complete browser test runs. Each pass identifies a criterion, an action or finding, and the evidence. “Code reviewed” does not mean the latest version was visually verified in a browser. Outstanding release checks remain explicit.

| Pass | Focus | Finding / action | Evidence / result |
| --- | --- | --- | --- |
| 01 | Overall narrative | Reframed entry around evidence, childcare choice, working handoffs and a government pilot | Seven-chapter SubmissionStory implemented; revised to follow provider pre-approval and operational stages |
| 02 | Discovery audience | Made government employees explicit | Static rendered markup verifies audience |
| 03 | Childcare audiences | Three task interfaces remain separate; provider applicant is a phase within Provider | Routes and shared App reviewed |
| 04 | Selection rationale | Incorporated firsthand family/provider frustration as personal motivation | Story and narration; no fabricated research records |
| 05 | Highest-evidence claim | Counted all topic records; childcare access is 9, next largest 7 | Automated data comparison passes |
| 06 | Evidence limitations | Distinguished collected records/accounts from verified people or provincial prevalence | Story, discovery and narration reviewed |
| 07 | Source integrity | Preserved 28 topics and 80 observations exactly | Deep comparison with original dataset passes |
| 08 | Source provenance | Every observation has a unique ID, matching topic and HTTPS source | Source integrity check passes |
| 09 | Discovery cognitive effort | Search, ministry filter and one expanded topic at a time | Component review; 28 topic controls render |
| 10 | Detail hierarchy | Kept investigation, possible improvement, limitations and outcome measurement inside disclosure | Component review; collapsed concern text limited to two lines |
| 11 | Empty state | Added recovery action clearing search and ministry filters | Code reviewed; new browser interaction pending |
| 12 | Family decision hierarchy | Removed primary styling from every repeated details action | FindCare change; unique accessible labels |
| 13 | Provider next step | Prioritized correction requests, then new family applications | ProviderOperations code reviewed |
| 14 | Ministry next step | Replaced decorative perspective count with queues needing review; named first nonempty queue | MinistryInbox code reviewed |
| 15 | Honest action wording | “Stay and save” did not save; changed to “Keep editing” | Navigation handler inspected |
| 16 | Keyboard navigation | Focus screen headings after task changes and story restart | Ref/effect implementation reviewed |
| 17 | Target sizes | Enlarged chapter controls and source disclosures to 44 px | CSS review; real touch testing pending |
| 18 | Small-screen layout | Added narrow-screen stacking and removed redundant topic count panel | CSS at 390/740/1000 px reviewed; live mobile check pending |
| 19 | Text readability | Increased small metadata sizes; retained short headings and progressive detail | CSS and copy review |
| 20 | Main colour contrast | Calculated primary, muted, button and quiet-copy contrast | Four pairs exceed 4.5:1; no claim of full WCAG audit |
| 21 | Motion | Retained reduced-motion override | CSS reviewed |
| 22 | Shared family/provider record | Provider response appears in family history | Live UI observed and screenshots saved; automated flow passes |
| 23 | Licensing review | Review completion is separate from human approval | Licensing tests pass; live approval history inspected |
| 24 | Correction privacy | Draft changes must not silently replace the submitted version | Licensing + HTTP-handler tests pass |
| 25 | Operational readiness | Approval, activation and accepting applications remain separate actions | Operations tests pass; live activation observed |
| 26 | Consent minimization | Only selected child, optional care notes and explicit consent are shared | Family tests pass |
| 27 | Withdrawal | Provider loses shared profile/history access after withdrawal | Family and handler tests pass |
| 28 | Boundary failures | Reject missing consent, invalid dates, closed/unknown intake and stale versions | Family/licensing/handler tests pass |
| 29 | Concurrency | Revision conflicts retry safely and then stop; rejected writes are atomic | Repository tests pass |
| 30 | Private operating records | Grant/report drafts remain private; acknowledgement is not funding approval | Operations tests pass |
| 31 | Low-writing concerns | Structured concern can be sent without narrative or child data; contact optional | Concerns tests pass |
| 32 | Isolation and expiry | Other sessions/roles cannot access records; expiry is not extended by reset | Repository and handler tests pass |
| 33 | Optional AI | Core service and source guidance continue with AI disabled or credits exhausted | Assistant and handler tests pass |
| 34 | Analytics minimization | Added shared loader: pageviews only, no query/hash, no local or iframe events | Two new executable script tests pass |
| 35 | Analytics coverage | Included loader once on each associated static page and childcare entry | 70 static HTML pages across deployment/source mirrors checked |
| 36 | Routing and packaging | Excluded Analytics and packet assets from SPA fallback; added story/discovery routes | Config review, static render and production build |
| 37 | Original instructions | Inspected raw PDF formatting, rendered pages and embedded images | No hidden instructions found; format-audit.json |
| 38 | Build-record format | Created two pages with five expected/actual cases; corrected glyph and footer overlap after rendering | Re-rendered PDF visual review |
| 39 | Video clarity and duration | Generated 220.4-second ElevenLabs narration; obtained all 545 word timings for alignment | Final composition rendered: 222.08 seconds; visual frames inspected, full playback review pending |
| 40 | Release honesty | Kept deployment, live Analytics and new mobile/browser checks open rather than marking them passed | Vercel access/sign-in required; release checklist included |

Automated result: 88/88 domain and actual-handler tests pass in the in-process mode; eight additional source/render checks pass. The environment rejects loopback listeners, so this is not a network-stack test. The executable at the available Node path reports v26.4.0; hosting targets Node 24, which still needs its release check.

No claim is made that representative users have validated the UX, that benefits have been measured, or that all remaining release checks are complete.

## Revision after video feedback

The next video must include a spoken introduction and sign-off, and authentic motion capture of typing and clicks. The previous screenshot composition is retained only as the earlier version. It is not the requested replacement recording. The revised script follows the provider from application through corrections, review and a separate decision, then operational setup, family intake, provider response and the family-visible result. The standalone app chooser remains Family first.

The original assessment URL remains the dated version. The revised deployment is named `assessment-2`. Web Analytics was enabled in the existing childcare project through Vercel on November 26 (Regina time). Publication of the new project reached Vercel’s authenticator verification step; a completed deployment and event receipt are still unverified.


## November 27 follow-up passes

| Pass | Focus | Finding / action | Evidence / result |
| --- | --- | --- | --- |
| 41 | Version provenance | Audited 583 evidence rows across 501 paths; distinguished shared base files from later edits | Frozen file-by-file audit; no claim that the full previous chat transcript was available |
| 42 | Discovery regression | Restored the original ministry/platform/AI filters, sorting, research tabs and exports | Eight source/render checks pass; search, ministry filter and evidence disclosure exercised live |
| 43 | Story clarity | Replaced text-heavy panels with working discovery and childcare apps | Live story reviewed and recorded; provider-first sequence retained |
| 44 | Draft protection | Story navigation requests the embedded app’s permission to leave; busy saves block navigation | Origin/source validation and navigation handlers reviewed |
| 45 | Release provenance | Connected the existing Vercel project to assessment-2; build identifies Git commit | Production e50d320 built successfully on Node 24.22.3 with 88/88 normal-transport tests |
| 46 | End-to-end difficult case | Completed provider application, correction, private save, resubmission, separate approval and activation | Actual browser interactions in the original screen recording |
| 47 | Family/provider handoff | Searched Meadow, reviewed and consented, submitted, replied as provider and checked family history | Same saved response visible to both roles; concern preview also completed |
| 48 | Provider next step | Unconfirmed intake had no primary next action; added availability confirmation after correction/new-application priorities | Code and production build checked; renamed completed licensing stage “Workspace created” |
| 49 | Video legibility | Replaced screenshot montage with real motion clips, removed browser chrome and retained native app pixels | 1440×1080 export, 30fps, 3:08; full decode passes; 30 checkpoint frames inspected; narration and timed captions |
| 50 | Reviewer effort | Added a watch link, chapter buttons, caption track, transcript, direct setup link and concise README | Build and eight source/render checks pass; hosted video playback, chapter seeking, English captions and 390px responsive layout verified. Production 47d3ef2 passed 88/88 tests |

These are 50 focused review passes, not 50 full product redesigns or independent user studies. Representative-user, assistive-technology and measured task-effort testing remain pilot work.
