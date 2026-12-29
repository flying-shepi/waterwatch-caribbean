# WaterWatch Caribbean

Crowdsourced water leak and outage reporting for Caribbean communities, starting with Trinidad and Tobago.

**Live app:** TBD — placeholder, to be filled in after the AWS Amplify deployment (no URL is claimed here yet)
**Category:** Social Good · `#social-good`
**Event:** AWS Amplify Your Ideas hackathon
**Stack:** Static HTML / CSS / JavaScript — no build step, no dependencies
**Status:** Working front-end demo; Amplify Gen 2 shared-backend code (AppSync + DynamoDB) prepared and verified locally, **not deployed yet** — without a deployed backend the app runs on browser-only data. Not affiliated with, endorsed by, or connected to any water authority or utility.

---

## Problem

Water leaks, burst mains, and unplanned outages are a daily reality in many Caribbean communities. Reporting is often a phone call to a utility hotline, with no shared visibility into what has already been reported, how many households are affected, or whether anyone is working on it. The result is duplicated reports, unclear status, and neighbours who don't know whether their street is the only one affected.

## Who it helps

- **Residents** who want to report a leak or outage in under a minute and follow its status.
- **Community groups and NGOs** who want a shared picture of water issues in their area.
- **Utility crews** who need a triage-ordered list of reports they can export as JSON or CSV.
- **Hackathon judges and reviewers** evaluating a Social Good prototype built on AWS Amplify.

## Features

- **Report a leak or outage** — type, severity, area, approximate map pin, optional description and household count.
- **Priority triage score** — `severity × households + confirmations × 5`, so high-impact reports rise to the top.
- **Map pins** — approximate by area, not precise addresses.
- **Search, filter, and sort** — by type, status, area, severity, or triage score.
- **Confirm** — neighbours confirm an existing report, which raises its triage score.
- **Status tracking** — `reported → acknowledged → in-progress → resolved`.
- **Stats panel** — counts by status, type, and area.
- **Export for crews** — download the current view as JSON or CSV.
- **Seed data** — realistic sample reports so the demo is never empty.
- **localStorage persistence** — data stays in the browser, no server.

## Demo walkthrough

1. **Open the app** and browse the seeded reports. Notice the triage score on each card and how the highest-impact issues sort to the top.
2. **Submit a new report** with a severity, household count, and approximate pin. It appears in the list and in the stats.
3. **Confirm an existing report**, watch its score increase, then advance its status from `reported` through to `resolved`. Finally, **export JSON or CSV** to see what a utility crew would receive.

## Run locally

No build tools, no install step.

```bash
python3 -m http.server 8000
```

Then open [http://localhost:8000](http://localhost:8000) in your browser. Any static file server works; opening `index.html` directly may break localStorage behaviour in some browsers.

To reset the demo, clear the site's localStorage in your browser's developer tools.

## Project structure

```
.
├── index.html              # Single-page app shell
├── assets/
│   ├── styles.css          # All styling, no framework
│   ├── data-client.js      # Optional AppSync GraphQL client (no build, no deps)
│   └── app.js              # State, rendering, export; localStorage fallback
├── amplify/                # Amplify Gen 2 backend definition (not deployed yet)
│   ├── backend.ts          # defineBackend({ data })
│   └── data/resource.ts    # WaterReport model: AppSync + DynamoDB
├── tests/                  # node:test unit tests for the data client (mocked fetch)
├── scripts/                # Demo-video assembly from local screenshots + TTS
├── amplify.yml             # Amplify Hosting build settings (static publish)
├── package.json            # Gen 2 devDependencies + sandbox/typecheck/test scripts
└── docs/
    ├── submission-draft.md       # Builder Center article + checklist + video script
    ├── backend-evaluation.md     # Gen 2 cost/workload assessment, local verification
    ├── waterwatch-demo.mp4       # Demo video (< 3 min, captions burned in + .srt)
    └── agent-toolkit-proof.md    # Placeholder — proof of Amplify skill use
```

## Architecture

**What is actually built:**

- Static files served by **AWS Amplify Hosting** (no build step).
- **Shared backend code, prepared locally and not yet deployed:**
  Amplify Gen 2 Data (`amplify/data/resource.ts`) defines a `WaterReport`
  model on **AppSync GraphQL + DynamoDB**, public API-key
  read/create/update, no delete. The front end talks to it through
  `assets/data-client.js`, a dependency-free GraphQL client that reads
  the generated `amplify_outputs.json` when present.
- **Fallback:** with no deployed backend (no `amplify_outputs.json`), all
  state lives in **browser localStorage**, seeded with sample reports on
  first load. The hero note in the app states which mode is active.
- Map pins are **approximate by area**; there is no geocoding service.
- Export is generated client-side as JSON and CSV.
- Verified locally: backend typechecks against `@aws-amplify/backend`,
  and 7 unit tests cover the data client with mocked fetch. See
  `docs/backend-evaluation.md` for cost/workload assessment and the
  remaining deploy steps. No live backend, users, or metrics are claimed.

**Production path (future — not built, not claimed):**

- **Amplify Auth** (Cognito) for resident and crew accounts, replacing
  demo-only public API-key update.
- Moderation, rate limiting, and duplicate detection before any report
  is shown publicly in a real pilot.
- **Amazon S3** for optional photo uploads with pre-signed URLs.
- **Amazon SNS** for status-change alerts to subscribers.

## Deploy to AWS Amplify

### Path A — Amplify console (manual, fastest)

1. Push this repository to GitHub.
2. In the AWS Amplify console, choose **Host a web app** → **GitHub**, and connect the repository.
3. Set **no build command** (leave it empty) and set the **publish directory** to `.` (the repository root).
4. Deploy, then open the generated public URL and confirm the app loads and a report can be submitted.

### Path B — Agent Toolkit (assisted)

Per AWS documentation; verify exact flags against the current docs, as these commands evolve.

```bash
# 1. Install and configure the AWS CLI, then install the Amplify skill
aws agent-toolkit add-skill --skill-name aws-amplify

# 2. Restart your coding agent so it picks up the new skill
#    (confirm the skill is present with `list-installed-skills` if your CLI version exposes it)

# 3. Prompt the agent to deploy the app with Amplify Gen 3, or run the documented
#    `aws amplifygen3 create` / `aws amplifygen3 deploy` commands directly

# 4. Verify the public URL printed by the deploy step
```

Do not treat this section as a tested transcript. It documents the intended workflow; the owner must run it and record the real output.

## Proof of Amplify skill

This repository does **not** contain fabricated proof. `docs/agent-toolkit-proof.md` is a placeholder until the owner runs the steps above.

What to capture when you do:

- Terminal output of `aws agent-toolkit add-skill --skill-name aws-amplify`.
- Output of `list-installed-skills`, if your CLI version provides it.
- A screenshot of the skill listed and/or the successful deploy.
- Save the text to `docs/agent-toolkit-proof.md` and describe the process in the submission write-up.

## Cost

Expected cost is **0 USD** within free tiers for a small pilot: Amplify Hosting (1,000 build min, 5 GB stored, 15 GB served/month, 12 months), AppSync (250,000 query/mutation ops/month, 12 months), and DynamoDB always-free (25 GB, 25 RCU/WCU provisioned). Check the DynamoDB table billing mode at deploy time and set a budget alarm; usage beyond free allowances bills per request. Pricing and limits change — see `docs/backend-evaluation.md` for the full assessment.

## Privacy & safety

- Without a deployed backend, **no data leaves your browser** (localStorage only). Once the Gen 2 backend is deployed, reports are shared via AppSync/DynamoDB and visible to everyone — the app's hero note says which mode is active.
- **Do not enter sensitive personal information** — names, phone numbers, home addresses, or anything you would not want a stranger to see.
- This is a prototype, **not an emergency service**. For burst mains, contamination, or no-water emergencies, contact your local water authority or emergency services directly.
- Reports are community-sourced and unverified. Treat statuses as indicative, not official.

## Accessibility

- Semantic HTML landmarks and labelled form controls.
- Keyboard-operable buttons, filters, and status controls.
- Sufficient colour contrast, and status is conveyed by text as well as colour.
- Responsive layout for small screens.
- Known gaps: no formal screen-reader audit yet, and no offline support. Contributions welcome.

## Roadmap

- [ ] Deploy to Amplify and add the live URL to this README.
- [x] Write Gen 2 shared-backend code (AppSync + DynamoDB) with localStorage fallback; typecheck + unit tests pass locally.
- [ ] Deploy the backend, verify `amplify_outputs.json`, DynamoDB billing mode, and two-browser sharing.
- [ ] Photo uploads to S3 with pre-signed URLs.
- [ ] SNS notifications on status changes.
- [ ] Area-level aggregation and duplicate detection.
- [ ] Light/dark theme toggle and an accessibility audit.
- [ ] Trinidad and Tobago area list reviewed by local contributors.

## License

MIT — see `LICENSE`.

## Acknowledgements

Built for the **AWS Amplify Your Ideas** hackathon under the **Social Good** category (`#social-good`). Seed data is illustrative and synthetic. This project is an independent prototype and is **not affiliated with any water authority or utility**; no real outage data, user counts, or live metrics are claimed.
