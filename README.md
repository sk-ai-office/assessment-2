# Assessment 2 · Zaid Soomro

**From public evidence to a working childcare service.**

[**Open the submission**](https://assessment-v2.zaidsoomro.me/) · [**Watch the 3-minute walkthrough**](https://assessment-v2.zaidsoomro.me/#watch)

[![Watch the narrated walkthrough](app/public/walkthrough/poster.png)](https://assessment-v2.zaidsoomro.me/#watch)

| Review | What you get |
| --- | --- |
| [Submission website](https://assessment-v2.zaidsoomro.me/) | Government discovery dashboard and three connected childcare apps |
| [Video walkthrough](https://assessment-v2.zaidsoomro.me/#watch) | 3:08 · Real app interactions, narration and English captions · [Download MP4](https://assessment-v2.zaidsoomro.me/walkthrough/submission-walkthrough.mp4) |
| [Build record](docs/Build-record.pdf) | Two pages: architecture, decisions, AI use, tests and pilot boundaries |
| [Source code](app/) | Frontend, shared API, sample records and automated tests |
| [Setup instructions](docs/Setup.md) | Run locally or deploy; dependencies and service access |

The story starts with public evidence, then follows a provider through application, Ministry review and operations. A family applies; the provider responds; the family sees the same saved result. Family, Provider and Ministry have separate apps on one backend.

## Run locally

Use Node.js 24. No external account is needed for the local example.

```sh
cd app
npm ci
npm run build
npm start
```

Open http://127.0.0.1:4185. Run `npm test` for the automated checks.

**Verification:** 88 automated tests passed in the Node 24 production build. The provider correction, separate approval, activation and family/provider handoff were also exercised in the live browser.

Use fictional information only. Demo roles are not production authentication. Runtime AI is optional; the normal workflow works without it.
