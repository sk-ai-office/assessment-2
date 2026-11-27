# Assessment 2 · Zaid Soomro

**From public evidence to a working childcare service.**

The discovery dashboard helps government employees investigate service problems. The childcare story follows a provider from application and Ministry review into operations, family intake and a shared response. Family, Provider and Ministry have separate apps on one backend.

| Start here | What you get |
| --- | --- |
| [Open the submission website](https://assessment-v2.zaidsoomro.me/) | Visual story, discovery dashboard and three working app entry points |
| **Video walkthrough — in progress** | Revised recording with introduction, real app interactions and closing; public watch link pending |
| [Read the build record](docs/Build-record.pdf) | Two pages: architecture, decisions, AI use, tests and pilot considerations |
| [Inspect the source](app/) | Current frontend, shared API, sample records and tests |
| [Run or deploy it](docs/Setup.md) | Setup, services, dependencies and access instructions |

**Release status:** the revised video and hosted-service verification are still in progress. This repository is the current implementation; it is not yet marked submission-ready.

## Run locally

Use Node.js 24. No external account is needed for the local example.

```sh
cd app
npm ci
npm run build
npm start
```

Open http://127.0.0.1:4185. Run `npm test` for the automated checks.

Use fictional information only. Demo roles are not production authentication. Runtime AI is optional; the normal workflow works without it.
