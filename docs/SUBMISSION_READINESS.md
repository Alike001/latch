# H2 submission readiness — 2026-11-25

Official source checked on 2026-11-25:
`https://anjoman.ai/dashboard/hackathon/season-2/rules`.

Deadline: **2026-12-01 23:59 UTC**.

## Remaining before submission (updated 2026-11-30)

1. Upload the new demo video and add its public URL here and in the drafts.
2. Outside tester: awaiting a genuine report on issue #17.
3. Fill in contact, showcase and buyer-introduction choices.
4. Share the work with developers outside the project thread, with hackathon disclosure.
5. Submit both entries on the official H2 website and keep the confirmations.

Everything below is the earlier audit. Where it differs from
`evidence/paid-runs/README.md`, the newer evidence applies.

## Official deliverables

| Requirement | Status | Latch evidence / remaining input |
| --- | --- | --- |
| Team/contact, track, project, mission or Intent | Partial | Tracks, Mission 11 and Intent are complete; final contact value is still required. |
| Working or reviewer-access link | Complete | `https://latch-control-room.onrender.com` and the public Provider are live. |
| GitHub account that starred bounties | Complete | `Alike001`; star previously verified. |
| 2–5 minute demo | Prepared locally; review and upload pending | The current 3:07 MP4 with clearer narration and captions is at `/home/ali/Desktop/Latch-Hackathon-Demo-Clear-Voice.mp4`. It has not been uploaded; a public URL is still required. |
| Beginner-friendly run instructions | Complete | `docs/SUBMISSION_RUNBOOK.md` and `docs/INDEPENDENT_TESTING.md`. |
| Actual network, costs, limits and limitations | Complete | Sepolia/testnet, $0.01 historical spend, simulation boundaries and limitations are explicit. |
| Real evidence | Complete | Receipt, signal, cost, latency, active registration, Provider endpoint, tests and refusal behavior are indexed in `evidence/README.md`. |
| Short public summary | Complete | Separate Apps and Provider copy is in `docs/H2_SUBMISSION_DRAFTS.md`. |
| Showcase permission | User decision required | Choose which public-safe text, images, video and tutorial assets Telegraph may feature. |
| Buyer-introduction permission | User decision required | Choose whether Telegraph may share contact details for possible buyer introductions. |

## Track readiness

The current prepared video records the deployed control room and Provider, plus the
preserved public Telegraph receipt. Its opening and closing show the corrected
landing-page copy from commit `53de26e`, now deployed to Render. On 2026-11-30,
the public page showed `LOCAL VERIFICATION`, GitHub CI passed for commit
`6186505`, and the read-only public app/Provider verification passed. The
clearer narration does not include the unfinished Virtuals extension. Review
and upload the prepared video to obtain a public submission URL. No paid
request was made for the recording; no video upload has occurred.

Reliability refresh on 2026-11-28: `npm run verify:independent` passed 91 tests,
typecheck and all seven fixtures. The new read-only `npm run verify:public`
check passed the deployed control room, Provider health, canonical fresh
integrity-verified telemetry and private-sensor refusal boundary. Evidence is
preserved in `evidence/stage12-reliability/public-service-verification.json`.

2026-11-30 recheck: `npm run verify:independent` passed typecheck, **100 tests**
and all seven fixtures. The first `npm run verify:public` attempt reported the
reviewer page unavailable; a direct HTTPS request returned HTTP 200 and the
expected page, and the immediate second full public check passed all five
checks. Treat the first result as a transient availability observation, not a
confirmed application defect. Recheck the public link immediately before the
recording and submission. No paid request was made during these checks.

Virtuals Commercial Use Case #07 remains in progress. Its registered ACP
offering requires Base mainnet USDC for funded escrow, while Latch's Telegraph
purchase is on Ethereum Sepolia. The owner has no Base USDC and expected a
testnet-only path, so no ACP funding or job is planned without a separate
network and cost decision. Do not include a funded ACP claim in the H2 entry.

### Apps & Agents — ready except final human inputs

- Working app: complete.
- Genuine autonomous Telegraph purchase: complete and preserved.
- Intelligence changed a meaningful machine task: complete (`REBUY` → Gate →
  `CONTINUE`).
- New realistic reviewer input: public safe failure lab works.
- Reasonable failure case: revoked spend and Provider outage end at `HOLD`.
- Reproduction: complete.
- Final video/contact/permissions: outstanding.

### Miners / Providers — ready except final human inputs

- Miner registration `6159`: active.
- Engine provider `7317701`: compatible and reachable.
- Canonical Intent: `SENSOR_TELEMETRY_VERIFY_GENERAL`.
- Public Provider: healthy.
- Refusal behavior: unknown sensor `404`; unsupported metric `422`; automated
  stale, malformed and integrity-failure coverage passes.
- Same-project paid Apps consumption: disclosed accurately.
- Final video/contact/permissions: outstanding.

### Evaluator — do not submit

Registration 243 passed runtime but failed its public quality gate at 9/15. It
was deregistered. Do not retrain, re-register or re-upload the existing material
for this submission.

## Growth and independent evidence

- Three Mission 11 progress updates exist across November 21, 24 and 25.
- Public repository, deployed demo, technical runbook and failure documentation
  are available.
- A specific independent-tester invitation is open:
  `https://github.com/Alike001/latch/issues/17`.
- No independent report exists yet. Do not claim independent adoption or
  activation until another developer files a genuine result.

## Anjoman state

- The public Apps page exposes `https://anjoman.ai/dashboard/apps/submit`.
- The submission form requires an authenticated Anjoman session.
- The automated browser session is not authenticated, so no App listing or H2
  entry has been submitted.

## Remaining critical path

1. Obtain one genuine independent test report if possible before submission.
2. Record and upload the 3:20 screen walkthrough.
3. Supply the final contact value.
4. Choose showcase and buyer-introduction permissions.
5. Sign in to Anjoman and list the app where relevant.
6. Submit Apps & Agents and Miners / Providers through the official H2 website.
7. Preserve both submission receipts or confirmation pages.

