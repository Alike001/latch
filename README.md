# Latch

**Trusted signals before machines move.**

Latch is a software-only machine intelligence recovery layer being built for **Telegraph / Anjoman Season II — Mission 11: Autonomous Systems, Route 2 (Machines trade telemetry)**.

When an autonomous controller lacks a trusted operational reading, Latch buys the missing telemetry through Telegraph, validates the returned evidence, and then decides whether the machine should **CONTINUE, REBUY, HOLD, or ESCALATE**.

## One real operator pain

Imagine a cold-chain operator moving frozen medicine through a warehouse run by
another company. The autonomous cart reaches a zone where the temperature feed
it needs is unavailable or stale. Today the operator has three bad choices:

1. continue and risk moving the shipment through an unsafe environment;
2. stop the workflow and wait for a person to investigate; or
3. build and maintain a custom integration for every warehouse, sensor vendor
   and data owner the fleet may encounter.

Latch gives the controller a fourth option. Within an operator-approved budget,
it buys the missing reading through Telegraph, checks the sensor identity,
metric, unit, value, observation time, freshness, plausible range and integrity,
then records one explicit decision:

- **CONTINUE** when the evidence is trustworthy;
- **REBUY** when policy permits another attempt;
- **HOLD** when the evidence or spending authority is insufficient; or
- **ESCALATE** when a human must take over.

The customer is not paying to read its own sensor. The value appears when a
machine crosses an operator, vendor or site boundary and needs intelligence it
does not already own or directly integrate.

## Why Latch exists

While validating Telegraph's live telemetry market, we independently checked USGS station `01646500`.

Ground truth at the test time:

- Metric: gage height
- Value: **2.70 ft**
- Observed: `2026-11-21T05:50:00-05:00`

A paid request to the top-ranked telemetry Provider returned **10.2** and did not provide usable sensor identity, unit, or observation timestamp. A specialist USGS Provider (`sen-usgs`, miner `170064`) was active/scored but returned HTTP 503 through a pinned Engine Ask before payment.

Latch is built around the principle that **HTTP 200 is not permission for a machine to act**.

## Product flow

```text
Machine task
→ required telemetry unavailable/stale
→ check spending authority
→ paid Telegraph request
→ Provider response
→ Evidence Gate
→ CONTINUE / REBUY / HOLD / ESCALATE
→ preserve cost, latency, receipt and decision evidence
```

## Qualifying contributions

Latch currently has two distinct working contributions from one system:

- **Apps & Agents:** the autonomous recovery buyer;
- **Miners / Providers:** the canonical telemetry Provider, registration `6159`
  / Engine provider `7317701`.

Evaluator research and failure evidence are preserved, but the rejected 9/15
adapter is not presented as a qualifying submission.

## Commercial extension in progress

Latch is officially taking on **Commercial Use Case #07 — Virtuals: Telegraph
Intelligence Marketplace for ACP**. The intended flow reuses Latch rather than
creating another app:

```text
Virtuals ACP client creates a verified-telemetry job
→ ACP escrow funds the job
→ Latch purchases specialist intelligence through Telegraph
→ Latch runs the Evidence Gate
→ ACP deliverable returns the result + Telegraph receipt + decision evidence
→ client completes or rejects the job
```

The strict job contract and fail-closed Virtuals ACP lifecycle preparation are
implemented and covered by the repository test suite. The buyer, seller and
`$0.01` `verifiedTelemetry` offering are registered as pre-graduated EconomyOS
agents. A qualifying demonstration still requires the currently supported
restricted-signer path, a funded job and a completed result alongside the
existing real Telegraph testnet evidence. The adapter refuses to guess a chain
or manufacture success when either payment or evidence is missing.

## Safety boundary

Latch does **not** replace collision avoidance, emergency stop, certified functional safety, or other local machine-safety systems. Telegraph intelligence is used for operational task continuation and recovery.

## Try Latch safely

Public reviewer preview: **[latch-control-room.onrender.com](https://latch-control-room.onrender.com)**

The preview runs on Render's free tier. It sleeps after 15 minutes without
inbound traffic and can take about one minute to wake on the next request.
Because preview sessions are held in memory, a sleep, restart, or redeploy
resets the current browser scenario. This deployment is for reproducible
review and does not enable live Telegraph spending or contain wallet secrets.

Independent developers can run the complete failure lab without a wallet,
private key, API key, or testnet funds:

```bash
npm install
npm run verify:independent
npm run start:web
```

Maintainers can also run a read-only production smoke check. It verifies the
public UI, Provider health, canonical fresh telemetry and the private-sensor
refusal boundary without initiating a Telegraph purchase:

```bash
npm run verify:public
```

Open `http://127.0.0.1:4173/control-room`. The default mode cannot spend real
or testnet funds and never fabricates a Telegraph receipt. Follow the
[independent testing guide](docs/INDEPENDENT_TESTING.md) to reproduce missing,
stale, wrong-unit, corrupted-integrity, Provider-outage, and revoked-spend
scenarios, then submit an **Independent test report** through GitHub Issues.

### How to become the independent tester

You do not need to know the project team. Open
[independent tester request #17](https://github.com/Alike001/latch/issues/17),
follow the linked guide from a fresh clone, and file an **Independent test
report** using the repository issue form. Report failures and confusing steps
honestly; a failed reproduction is useful evidence. Do not use live-payment mode
or include secrets.

## Continuity

**AI agents and future chats must read `AGENTS.md` first, then `docs/HANDOFF.md` before changing scope or implementation.**

The project is already committed to Mission 11 Route 2. Do not restart idea selection unless a documented hard blocker invalidates the current plan.

## Current stage

Mission 11 claim: **recorded** under `@Alike001`.

Current build stage: **Apps & Agents paid autonomous recovery and the live
Miner/Provider are working and locked for submission verification**.

Paid proof: `SENSOR_TELEMETRY_VERIFY_GENERAL` → `cold-zone-b-temp` / `temperature` returned **-18.4 C** with all canonical fields accepted at a cost of **$0.01**.

Evaluator status: registration `243` passed its public runtime but ordered only
9/15 public pairs correctly, below the 70% floor. It was rejected and safely
deregistered. Latch does not currently claim a qualifying Evaluator entry.

Next: **Complete the real Virtuals ACP integration without delaying the working
Apps and Miner entries.** The public-safe reviewer path remains documented in
the [submission verification runbook](docs/SUBMISSION_RUNBOOK.md), and the
commercial-extension boundary is recorded in
[`docs/COMMERCIAL_USE_CASE_STRATEGY.md`](docs/COMMERCIAL_USE_CASE_STRATEGY.md).
