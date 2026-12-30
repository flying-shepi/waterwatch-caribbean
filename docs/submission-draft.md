# WaterWatch Caribbean — submission article (ready to publish; live URL, source, video, and Agent Toolkit proof filled 2026-12-30)

## The problem

Water leaks and outages are easy to notice and hard to report consistently. In Trinidad and Tobago, a resident may see water running down a street, a burst main, or low pressure, but there is no simple shared place to say what is happening, where, and how serious it feels. I wanted a lightweight way for people to report what they see and for others to confirm it. The goal is not to replace a utility. It is to make local observations visible and useful, starting with a small, honest pilot.

## What I built

WaterWatch Caribbean is a static HTML, CSS, and JavaScript app with no build step. It is a crowdsourced water leak and outage reporting tool for Trinidad and Tobago. The report form captures type (leak, outage, low-pressure, burst-main, contamination), area, street or landmark, severity from 1 to 5, households estimate, description, and an optional name. It uses approximate area map pins, not GPS. Users can search, filter, and sort reports, press “I see this too” to confirm a report, and follow status from reported to acknowledged to in-progress to resolved. A stats panel summarizes the data, and priority is calculated as severity × households + confirmations × 5. Reports can be exported as JSON or CSV. The demo ships with eight synthetic seed reports and localStorage fallback.

## How it works

Everything runs in the browser. Reports persist in localStorage when no backend is available. The priority formula gives a simple, explainable ranking: severity and household impact set the base, and each confirmation adds five points. The seed reports make the app useful on first open without pretending they are real incidents. Approximate area pins avoid implying precise GPS locations. Search, filter, and sort help a user focus on an area or report type. The export buttons create JSON and CSV files for inspection or handoff.

## From local demo to shared backend

I prepared an Amplify Gen 2 backend locally but did not deploy it. The code uses amplify/data/resource.ts and defineData to model a WaterReport in AppSync GraphQL backed by DynamoDB. The public API key allows read, create, and update operations; there is no delete. assets/data-client.js is a no-build GraphQL fetch client. It reads amplify_outputs.json when present and falls back to localStorage when it is absent. Seven local unit tests with mocked fetch pass. This is prepared work, not a live service. The public update path is demo-only. Before a real pilot, I need moderation and authentication, and I need to verify the DynamoDB billing mode at deploy and set a billing alarm.

## My aha moment

The useful part was not a clever feature. It was seeing how confirmations change priority. A single report can be loud, but the same issue confirmed by neighbors becomes more credible and more urgent. The formula makes that visible without hiding the inputs. It also made me keep the demo honest: synthetic seed data and localStorage let me show the workflow, while the prepared backend shows the next step without claiming real users or live data.

## A tip that helped

Keep the no-build constraint. A static app with plain JavaScript is easy to open, inspect, and host. When I added the data client, I kept localStorage as the fallback instead of making the demo depend on cloud credentials. That made local testing simple and kept the submission safe. I also wrote tests around mocked fetch so the GraphQL path could be checked without deploying.

## What it costs to run

For a small pilot, the expected cost is 0 USD within free tiers. Amplify Hosting includes 1,000 build minutes, 5 GB stored, and 15 GB served per month for 12 months. AppSync includes 250,000 query/mutation operations and 250,000 real-time updates per month for 12 months. DynamoDB has an always-free tier of 25 GB plus 25 RCU and 25 WCU provisioned. I must check the table billing mode at deploy; on-demand beyond the allowance is pay-per-request. I would set a billing alarm before inviting anyone.

## What I learned and would do differently

I learned that a small civic tool needs clear boundaries. No photo upload, no SMS or WhatsApp, no utility affiliation, and no live users yet. I would do the deployment and moderation design earlier, and I would test the DynamoDB billing choice before building more UI. I would also make the public update permission a short-lived demo decision rather than a long-term design.

## What is next

The frontend is live on AWS Amplify, the source is public under the MIT license, the demo video is public, and the AWS Agent Toolkit proof was completed on 2026-12-30. The Gen 2 backend is still local-only and needs deployment plus authentication, moderation, a DynamoDB billing-mode check, and a billing alarm before a pilot. The deadline is 2027-01-15 23:59 PST.

## Built with the AWS Agent Toolkit Amplify Skill

```bash
aws agent-toolkit add-skill --skill-name aws-amplify
```

Installed v3 on 2026-12-30, after the first build and deployment; honestly, it was not part of the initial build. I then used it to verify deployment and audit the submission: Gen 2 classification, credential check found no credentials on the build machine, and the live URL returned HTTP 200. Full log: `docs/agent-toolkit-proof.md` in the repo.

## Links

- Live demo: https://waterwatch-caribbean-7oxxr0.amplify.app
- Source: https://github.com/flying-shepi/waterwatch-caribbean
- Video: https://youtu.be/rx1ArPZOEBc

#social-good

## Submission checklist

| Item | Status | Notes |
|---|---|---|
| Static frontend, no build step | Done | HTML/CSS/JS; opens locally |
| Report form fields | Done | Type, area, street/landmark, severity 1–5, households estimate, description, optional name |
| Approximate area map pins, not GPS | Done | No precise location claim |
| Search, filter, sort | Done | Local demo behavior |
| Confirm button: “I see this too” | Done | Adds confirmation weight |
| Status workflow | Done | reported → acknowledged → in-progress → resolved |
| Stats panel | Done | Summarizes local data |
| Priority score | Done | severity × households + confirmations × 5 |
| Export JSON/CSV | Done | Client-side export |
| Synthetic seed reports | Done | Eight synthetic reports |
| localStorage fallback | Done | Works without backend output |
| Amplify Gen 2 backend code | Prepared locally, not deployed | amplify/data/resource.ts, defineData |
| AppSync GraphQL + DynamoDB WaterReport model | Prepared locally, not deployed | No live service |
| Public API-key read/create/update, no delete | Prepared locally, not deployed | Public update is demo-only; auth/moderation before real pilot |
| No-build GraphQL fetch client | Done | assets/data-client.js reads amplify_outputs.json when present; localStorage fallback when absent |
| Local unit tests | Passing | 7 tests with mocked fetch |
| Live URL | Done | https://waterwatch-caribbean-7oxxr0.amplify.app (HTTP 200 verified 2026-12-29) |
| GitHub URL | Done | https://github.com/flying-shepi/waterwatch-caribbean (public, HTTP 200 verified 2026-12-29) |
| Demo video | Done | https://youtu.be/rx1ArPZOEBc (public, under 3 minutes) |
| Agent Toolkit proof | Done 2026-12-30 | aws-amplify v3 installed after initial build/deploy, used for deployment verification and submission audit; docs/agent-toolkit-proof.md |
| Deadline | 2027-01-15 23:59 PST | Final submission deadline |
| Cost expectation | Expected 0 USD within free tiers for small pilot | Check DynamoDB table billing mode at deploy; set billing alarm; on-demand beyond allowance is pay-per-request |
| Photo upload | Not included | No claim |
| SMS/WhatsApp | Not included | No claim |
| Utility affiliation | None | No affiliation claim |
| Live users / metrics | None | No fabricated usage data |

## Demo video script (under 3:00)

| Time | Screen | Narration |
|---|---|---|
| 0:00–0:15 | Title card: WaterWatch Caribbean | “This is my submission for the AWS Amplify Your Ideas hackathon, Social Good track. WaterWatch Caribbean is a crowdsourced water leak and outage reporting app starting in Trinidad and Tobago.” |
| 0:15–0:40 | Home and report form | “Residents can report a leak, outage, low pressure, burst main, or contamination, with area, street or landmark, severity, households estimate, description, and optional name. Pins are approximate area pins, not GPS.” |
| 0:40–1:00 | Search/filter/sort and confirm | “I can search, filter, and sort reports, then press ‘I see this too’ to confirm. Each confirmation adds five to priority.” |
| 1:00–1:20 | Status, stats, priority | “Reports move from reported to acknowledged, in-progress, and resolved. The stats panel summarizes data, and priority is severity times households plus confirmations times five.” |
| 1:20–1:40 | Export, seed reports, localStorage | “The demo includes eight synthetic seed reports, localStorage fallback, and JSON and CSV export. It is static HTML, CSS, and JavaScript with no build step.” |
| 1:40–2:10 | Backend code, data client, tests | “I prepared an Amplify Gen 2 backend locally: AppSync GraphQL, a DynamoDB WaterReport model, and a public API key for read, create, and update, with no delete. It is not deployed. The no-build fetch client reads amplify_outputs.json when present and falls back to localStorage. Seven local unit tests with mocked fetch pass. Public update is demo-only; auth and moderation are needed before a real pilot.” |
| 2:10–2:30 | Cost, limitations, next | “For a small pilot, expected cost is 0 USD within free tiers: Amplify Hosting, AppSync, and DynamoDB allowances. I will check billing mode and set an alarm. There is no photo upload, SMS, WhatsApp, utility affiliation, live users, or metrics yet.” |
| 2:30–2:45 | End card: placeholders and tag | “Next is deployment, a live URL, and Agent Toolkit proof. Expected cost is 0 USD within free tiers for a small pilot. #social-good.” |
| Total 2:45 | — | — |

**One-line pitch:** WaterWatch Caribbean is a no-build static web app for crowdsourced water leak and outage reporting starting in Trinidad and Tobago, with approximate area pins, confirmations, priority scoring, and a prepared Amplify Gen 2 backend.

**100-word summary:** WaterWatch Caribbean is a no-build static HTML, CSS, and JavaScript app for crowdsourced water leak and outage reporting, starting in Trinidad and Tobago. Residents can report a leak, outage, low pressure, burst main, or contamination with area, landmark, severity, household estimate, description, and optional name. It uses approximate area pins, not GPS; supports search, filter, sort, and “I see this too” confirmations; tracks reported, acknowledged, in-progress, and resolved status; scores priority from severity, households, and confirmations; and exports JSON or CSV. Eight synthetic seed reports and localStorage make the demo work offline. An Amplify Gen 2 AppSync/DynamoDB backend is prepared locally but not deployed; deployment, authentication, and moderation are pending.