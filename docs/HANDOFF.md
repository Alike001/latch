# Latch — Telegraph Season II Continuity Handoff

## Purpose

This is the source-of-truth handoff for any future ChatGPT conversation, coding agent, or contributor.

Do not restart idea selection. Continue from the documented stopping point.

## Current state

- **Product:** Latch
- **Repo:** `Alike001/latch`
- **Mission:** 11 — Autonomous Systems
- **Route:** Route 2 — Machines trade telemetry
- **Status:** COMMIT
- **Implementation:** software-only
- **Target tracks:** Apps & Agents + Miners/Providers. Evaluator is preserved
  research only and is not a planned submission.
- **Mission claim:** recorded under `@Alike001` in `telegraphprotocol/bounties#199`
- **Claim bot timestamp:** `2026-11-21T15:34:37Z`

### 2026-11-25 submission and commercial checkpoint

- Apps & Agents and Miner/Provider are the only planned submission tracks.
- `npm run verify:independent` last passed 90 tests plus typecheck and all seven
  fixtures.
- Miner registration `6159` / Engine provider `7317701` is active and healthy.
- Evaluator registration `243` was deregistered after its 9/15 public quality
  result; do not retrain, re-register or re-upload the 40 rows for this submission.
- Direction A — Instrument Panel is approved for the final UI/UX pass.
- Telegraph administrator guidance prioritizes finished Apps & Agents and
  reusable commercial extensions, particularly Tencent, ByteDance and Virtuals.
- The strongest gated follow-on is Virtuals — Telegraph Intelligence Marketplace
  for ACP, confirmed by the administrator as Commercial Use Case #07. Its local
  contract, CLI adapter and buyer/seller SDK runtime are implemented; the SDK
  runtime still needs local verification. It must not be claimed as a completed
  commercial use case until a real pre-graduated ACP job and both payment
  layers are preserved.
- Commercial guidance and opportunity analysis:
  `docs/COMMERCIAL_USE_CASE_STRATEGY.md`.
- UI and expansion execution plan:
  `.thoughts/plans/2026-11-25-ui-commercial-expansion.md`.
- Exact next submission action: obtain one genuine independent test report and
  record the 2–5 minute demo. In parallel, start user-controlled Virtuals
  sandbox identity setup for confirmed use case #07.
- The Instrument Panel UI is now deployed, CI passed, and public smoke tests
  passed. The independent-tester invitation is GitHub issue `#17`; the timed
  recording script is `docs/DEMO_RECORDING_SCRIPT.md`; current official-form
  readiness is tracked in `docs/SUBMISSION_READINESS.md`.

## Builder rule

The project exists to solve a Telegraph problem, not to build a random hackathon app and bolt Telegraph onto it.

Process used:
1. study official Season II problems/rules;
2. inspect current competitors;
3. validate live Providers/Intents;
4. reject weak/crowded directions;
5. select an under-served mission-native route;
6. reverse-engineer strong OSS architecture patterns;
7. build around Telegraph;
8. preserve proof/failure evidence.

Do not restart broad ideation unless a hard blocker invalidates Mission 11 Route 2.

## Important Season II rules previously verified

- 100 points per track.
- 70/100 minimum overall.
- Apps need at least 24/35 technical quality.
- Apps need a working Telegraph purchase.
- Reproducibility and a real failure case matter.
- Growth/developer activation matter.
- Multi-track entries are allowed only when each contribution is genuinely distinct.
- Testnet/simulation is acceptable when honestly labelled.
- Do not present self-dealing as independent adoption.
- Main deadline previously verified: **December 1, 2026 23:59 UTC**.

Re-check live official rules before final submission.

## Why earlier ideas were rejected

### Stock token / asset-management
Paused because stock prices were regular-session closes, not fresh enough for 24/7 operation; liquidity schema was shallow; Robinhood chain was unsupported by a richer provider; no dedicated free-float capability.

### Product authenticity
Dropped after a known counterfeit Augmentin fixture was incorrectly returned as likely/authentic by top Providers.

### Mission 15 refunds
Viable but Receipts Desk already strongly owns the obvious travel-refund route.

### Mission 03/04 institutional/legal
Strong capabilities, but crowded by Counterparty Check / Praman Desk.

## Why Mission 11 Route 2 won

- Telegraph explicitly asks for machines trading telemetry.
- Swarm Budget is Route 1, not Route 2.
- No obvious public Route 2 telemetry-market app was found at the last check.
- Current telemetry supply is weak.
- The same real gap naturally supports demand (App), supply (Provider), and measurement (Evaluator).
- The problem was reproduced directly on Telegraph.

## Product thesis

**Latch is a software-only machine intelligence recovery layer.**

When an autonomous controller lacks a trusted operational reading from another system/operator, it purchases the missing telemetry through Telegraph, validates the evidence, then chooses:

- CONTINUE
- REBUY
- HOLD
- ESCALATE

Telegraph is the runtime market/purchase layer.

## First demo vertical

Cold-chain / warehouse autonomous operations.

A simulated machine transports a temperature-sensitive load. Required telemetry becomes stale or unavailable. The controller buys replacement telemetry through Telegraph and validates it.

Commercial framing must remain cross-operator / multi-vendor. Do not frame this as a company paying to access its own sensor.

## Safety boundary

No physical hardware is required.

Telegraph is NOT used for collision avoidance, emergency stop, or certified functional safety. Local safety remains authoritative. Latch is operational task-continuation intelligence.

## Live telemetry market snapshot

At epoch 31, SENSOR_TELEMETRY_VERIFY_GENERAL showed only one non-zero Provider score among the top set:

1. chainsight-oracle — 0.3101
2. txlens — 0
3. sens-quake — 0
4. telewire-sensor-telemetry-verify — 0
5. a1-preflight — 0
6. sens-meteo — 0
7. sens-air-om — 0
8. sens-aqicn — 0
9. referenceforge-numeric — 0
10. sen-coops — 0
11. sen-ndbc — 0
12. sen-sensorcommunity — 0
13. sen-thingspeak — 0
14. sen-usgs — 0
15. sens-community — 0

Many of these are public environmental-feed wrappers rather than genuine machine-owned operational telemetry.

## Ground-truth test

Direct USGS:
- station `01646500`
- POTOMAC RIVER NEAR WASH, DC LITTLE FALLS PUMP STA
- gage height
- **2.70 ft**
- `2026-11-21T05:50:00.000-05:00`

## Paid ChainSight test

A real paid SENSOR_TELEMETRY_VERIFY_GENERAL request was made for the same station/metric.

Top-ranked ChainSight returned:
- value: **10.2**
- sensor: missing/rejected
- metric: missing/rejected
- unit: missing/rejected
- observed_at: missing

Verdict: **FAIL**

This is core project evidence.

## sen-usgs specialist test

Provider:
- id `170064`
- slug `sen-usgs`
- status active
- min price 10000 uUSDC
- endpoint `/query`
- input schema requires `venue`, `sensor`, `max_age_s`
- default sensor format `01646500:00065`

Pinned Telegraph route `/engine/v1/ask/170064` returned **HTTP 503 before payment**, so no charge occurred.

This demonstrates canonical-flow/integration weakness even for an active specialist.

## Telegraph wallet/payment context

Test wallet:
`0xde67a35b322e5a31e8215b5245ca4e48d7977f71`

Network:
Ethereum Sepolia / chain 11155111

Test USDC:
`0xcc194e1a843B658526D0D5C431f670028582Ae17`

Diamond used during setup:
`0x72a70e949362670Bf8bceAd24eFC5b8f950aa08b`

Approval tx:
`0x24eb7b4b704a3b08e9883ab3eb029a6508babe3f52c5e1000986ebab873e3ea0`

Deposit tx:
`0xae3fecd6aa4447b4a88c2cc6e867b0827eccbb33d38d21e5b8621352e807d77d`

Typical payment challenge: EIP-191 personal_sign, 10000 uUSDC = $0.01.

Do not assume current escrow balance; re-query before relying on it.

## Existing local validation helpers

User machine folder: `~/Desktop/telegraph`

Known helpers:
- `paid-aapl-curl.py`
- `paid-product-auth-curl.py`
- `paid-product-auth-chainsight.py`
- `paid-sensor-telemetry.py`
- `paid-sensor-usgs.py`

Local helper UI used:
`http://127.0.0.1:8790`

Preserve prior evidence.

## Three-track design

### Apps & Agents
A controller detects missing telemetry, checks spend authority, buys intelligence through Telegraph, validates it, makes a deterministic task decision, and records provider/cost/latency/receipt/action.

### Provider
Implement the exact live canonical telemetry Intent. Preserve identity, metric, value, unit, timestamp/freshness and relevant integrity/provenance. Refuse unsupported/stale requests instead of fabricating.

### Evaluator
Inspect the live scoring path before building. Useful failure coverage includes wrong sensor, metric, value, unit, conversion, missing/stale/future timestamp, wrong device, bad integrity and fabricated fallback.

## Evidence Gate

A response must satisfy:
- sensor identity;
- metric;
- unit;
- parseable value;
- observation timestamp;
- not future-dated;
- within max age;
- plausible range;
- required integrity/provenance.

HTTP 200 alone is not authorization to act.

## Spend policy

Initial policy:
- max purchase: $0.01 test USDC
- max attempts per capability: 2
- configurable session cap
- explicit authorization/revocation state

Required failure scenario: Revoke Spend.

## Reverse engineering

Approved references:
- Open-RMF / Free Fleet — machine identity, controller/adapter, task/recovery patterns
- Eclipse Ditto — digital twin identity/state/policies
- Mosquitto/MQTT — pub/sub telemetry semantics
- ThingsBoard — telemetry → rule → action

Do not import entire platforms unless justified.

## Competition

### Swarm Budget — neromtoobad
Strong Mission 11 Route 1 app with simulated farm machines, budgets, re-buy and failure controls. Do not clone. Latch differentiates via Route 2 and the telemetry supply/evaluation market.

### Praman Desk — VishAlgoDev
Strong spend/circuit-breaker/compliance work, but not Latch's telemetry-market route.

### OathCast — fexx301
Weather Provider work, not Latch's core route.

Re-check Mission 11 comments if significant time passes.

## UI direction

Operations control room, not generic AI dashboard.

Machine cards should show task/state. During recovery show Telegraph Intent, Provider, price, latency, receipt, telemetry fields, Evidence Gate checks and final decision.

Required failure controls should eventually include:
- disconnect telemetry;
- stale telemetry;
- wrong unit;
- corrupted integrity;
- revoke spend;
- Provider unavailable.

## 30-second demo target

0–5s task running  
5–8s telemetry unavailable  
8–12s detect + budget check  
12–20s Telegraph purchase  
20–25s result + receipt  
25–28s Evidence Gate  
28–30s continue

Then stale telemetry → reject → hold.

## Build order

1. contracts/interfaces + deterministic fixtures
2. telemetry simulator/state hub
3. Evidence Gate
4. Provider API
5. Provider validation/registration
6. controller
7. paid purchase
8. retry/spend authority
9. operations UI
10. evaluator contribution
11. independent developer test
12. demo/docs/submission

## Exact stopping point

Completed through Stage 6:
- ecosystem / mission / competitor research;
- Mission 11 Route 2 commitment and claim;
- Stage 1 contracts and deterministic fixtures;
- Stage 2 telemetry simulator/state hub;
- Stage 3 deterministic Evidence Gate;
- Stage 4 canonical SENSOR_TELEMETRY_VERIFY Provider API;
- Stage 5 public deployment, Telegraph registration and real paid request evidence;
- Stage 6 autonomous recovery controller with single-attempt acquisition orchestration.

Next:
**Stage 7 — paid Telegraph purchase integration.**

## Continuity rule

After every major milestone update this document with:
- date
- commit/PR
- deployment URL
- tests/counts
- Provider IDs
- paid evidence
- evaluator status
- GO/NO-GO gates
- blockers
- exact next step

A future agent must read this file before coding.


---

# Repository milestone — Latch Stage 1 foundation pushed

Date: 2026-11-21

Repository: `Alike001/latch`

Main foundation commit: `9bc7cb1dca2037b7bd8f4ac4e2f727a63a139dc8`

CI workflow commit: `78336a8efdde045f752cdcb2ea13fd30f41eb322`

Repository now contains:
- `AGENTS.md`
- this continuity handoff
- decision and architecture docs
- TypeScript contracts
- deterministic telemetry fixtures
- contract tests
- evidence-vault guidance
- Stage 1 placeholders for simulator, Provider, controller and UI
- GitHub Actions CI for typecheck, tests and fixture validation

Validation status:
**CI configured; do not mark Stage 1 PASS until a GitHub Actions run reports success.**

Exact next build step after Stage 1 validation:
**Stage 2 — software-only telemetry simulator/state hub.**


---

# Stage 2 milestone — telemetry simulator/state hub implemented

Date: 2026-11-21

Branch: `feat/stage2-telemetry-simulator`

Stage 2 implementation now includes:

- deterministic sensor registration;
- telemetry publication with monotonic sequence numbers;
- heartbeat + last-seen state;
- disconnect/reconnect controls;
- stale-reading injection;
- wrong-unit injection;
- corrupted-integrity injection;
- canonical restore path;
- deterministic HMAC-SHA256 simulator signatures;
- integrity verification helper;
- unit tests covering normal and fault paths.

Important design decision:

Stage 2 HMAC signing is a simulator integrity mechanism, not a claim about the final Provider cryptographic scheme. It exists so Stage 3 can prove that a valid signature does not imply fresh or semantically correct telemetry.

CI was also adjusted to avoid requiring an npm lockfile for setup-node caching.

Current GO/NO-GO:

**GO — VALIDATED**

GitHub Actions run `44922372245` passed on Node 24:

- dependency audit: 0 vulnerabilities;
- typecheck: passed;
- Vitest: 13/13 passed;
- fixture validation: 7/7 passed.

PR: `#1 feat: add Stage 2 telemetry simulator and state hub`

Exact next stage after merge:

**Stage 3 — deterministic Evidence Gate.**


---

# Stage 2 merge milestone

Date: 2026-11-21

PR: `#1 feat: add Stage 2 telemetry simulator and state hub`

Merge commit: `eb42ac7be080999b66c36306c43b396f87067d4e`

Status: **MERGED / COMPLETE**

Final validation before merge:

- Node: 24.22.3
- npm: 11.19.1
- dependency audit: **0 vulnerabilities**
- TypeScript typecheck: **passed**
- Vitest: **13/13 tests passed**
- fixture validation: **7/7 passed**

Stage 2 delivered:

- deterministic sensor registration;
- telemetry publication;
- sequence numbers;
- heartbeat + last-seen;
- disconnect/reconnect;
- stale-data injection;
- wrong-unit injection;
- integrity corruption;
- canonical restore;
- deterministic simulator signing/verification.

Exact stopping point now:

**Stage 3 — implement the deterministic Evidence Gate.**

Do not repeat Stage 2 work unless a regression or new requirement requires it.


---

# Stage 3 milestone — deterministic Evidence Gate implemented

Date: 2026-11-21

Branch: `feat/stage3-evidence-gate`

Stage 3 implementation now includes:

- explicit availability validation;
- sensor identity check;
- metric identity check;
- accepted-unit check;
- finite numeric value check;
- observation-time validity;
- future-timestamp rejection;
- freshness/max-age enforcement;
- plausible-range enforcement;
- policy-controlled integrity verification;
- deterministic actions: CONTINUE / REBUY / HOLD / explicit ESCALATE;
- malformed remote Provider payload rejection.

Important architectural boundary:

The Evidence Gate accepts untrusted Provider input and validates it. It does not select Providers, spend funds, or execute machine actions. Retry permission is supplied by the caller; Provider selection and spending remain Stage 6+ controller responsibilities.

Integrity rule:

When the request requires integrity, verification fails closed if the payload is non-canonical, the verifier is absent, or verification fails. When integrity is explicitly not required, signature state alone does not reject otherwise valid telemetry.

Current status:

**GO — VALIDATED**

GitHub Actions run `44923123801` passed:

- dependency audit: 0 vulnerabilities;
- typecheck: passed;
- Vitest: 25/25 passed;
- Evidence Gate tests: 12/12 passed;
- fixtures: 7/7 passed.

The CI wrappers were also updated to the current official `actions/checkout@v7` and `actions/setup-node@v7`.

Exact next stage after merge:

**Stage 4 — Provider API**, preceded by a fresh check of the live canonical SENSOR_TELEMETRY_VERIFY schema.


---

# Stage 3 merge milestone

Date: 2026-11-21

PR: `#2 feat: add Stage 3 deterministic Evidence Gate`

Merge commit: `3929bc069afb2182291bf7b2f7367bf04cbea4a1`

Status: **MERGED / COMPLETE**

Final validation:

- dependency audit: **0 vulnerabilities**
- TypeScript typecheck: **passed**
- Vitest: **25/25 tests passed**
- Evidence Gate tests: **12/12 passed**
- fixture validation: **7/7 passed**
- CI wrappers: `actions/checkout@v7`, `actions/setup-node@v7`

Stage 3 delivered:

- unknown/untrusted Provider payload validation;
- availability check;
- sensor and metric identity checks;
- accepted-unit check;
- finite numeric value check;
- timestamp validity and future rejection;
- freshness/max-age enforcement;
- plausible-range enforcement;
- policy-controlled integrity verification;
- deterministic CONTINUE / REBUY / HOLD / explicit ESCALATE outcomes;
- fail-closed behavior for malformed payloads and missing integrity verification.

Exact stopping point now:

**Stage 4 — Provider API.**

Before implementing or registering the Provider, re-check the exact live canonical `SENSOR_TELEMETRY_VERIFY` Intent schema, current Provider registration requirements, and any relevant scoring/evaluator path. Do not guess from old archived issue text.


---

# Stage 4 research + implementation milestone

Date: 2026-11-21

Branch: `feat/stage4-provider-api`

Current published canonical contract:

- family: `SENSOR_TELEMETRY_VERIFY`
- Intent: `SENSOR_TELEMETRY_VERIFY_GENERAL`
- class: judgment
- request params: `sensor`, `metric`
- answer fields: `sensor`, `metric`, `value`, `unit`, `observed_at`

This matches the live paid request shape already tested earlier on 2026-11-21.

Important verification limitation:

The assistant environment could not directly reach `devnode.telegraphprotocol.com` during Stage 4. Therefore Stage 5 must re-run the live node schema check from the user's environment before Miner registration. Do not claim the direct live node was re-fetched here.

Stage 4 Provider API implementation:

- GET `/telemetry?sensor=...&metric=...`;
- GET `/health`;
- explicit shareable-sensor policies;
- no arbitrary internal telemetry exposure;
- canonical answer fields;
- Provider-side freshness, unit, plausible-range and integrity checks;
- real non-200 failures for stale/offline/invalid telemetry;
- no fabricated fallback values;
- tests for success and failure paths.

Commit discipline added to `AGENTS.md`:

Prefer one clear commit per completed engineering unit. Avoid micro-commits and vague messages.

Current status:

**GO — VALIDATED**

GitHub Actions run `44924350241` passed:

- dependency audit: 0 vulnerabilities;
- typecheck: passed;
- Vitest: 37/37 passed;
- Provider API tests: 12/12 passed;
- fixtures: 7/7 passed.

PR: `#3 feat(provider): implement SENSOR_TELEMETRY_VERIFY Provider API`

Stage 4 uses one clear engineering commit, per repository commit discipline.

Exact next stage after merge:

**Stage 5 — Telegraph Provider validation/registration.**


---

# Stage 5 live schema verification + deployment preparation

Date: 2026-11-21

The user re-fetched the live node schema for `SENSOR_TELEMETRY_VERIFY_GENERAL`.

Live facts:

- class: judgment
- miner_count: 23
- request schema version: 3
- required params: `sensor`, `metric`
- response format version: 3
- response fields: `sensor`, `metric`, `value`, `unit`, `observed_at`
- family: `SENSOR_TELEMETRY_VERIFY`

This removes the Stage 4 direct-node verification limitation.

Stage 5 prepares:

- runnable public Provider process;
- continuously refreshed simulated cold-zone telemetry;
- Miner YAML with exact canonical schema;
- free Telegraph validator script;
- deployment to Render;
- identity candidates `id: 7317701`, `slug: latch-telemetry`.

Do not register until the public endpoint and free validator both pass.

Current status:

**DEPLOYMENT / VALIDATION IN PROGRESS**

Exact next checkpoint:

Public Render URL + Telegraph validator `valid: true`.

## Stage 5 validation correction

The first automated validator attempt used the documented `https://integrate.telegraphprotocol.com/api/validate` endpoint.

Actual result on 2026-11-21: the response was the Anjoman HTML application, not validator JSON, so no YAML pass/fail conclusion can be drawn from it.

Latch now uses an automated Stage 5 readiness check for YAML contract structure, live Intent schema, public Provider response/freshness, and miner identity availability.

Before on-chain registration, use the Anjoman Earn registration interface for the final sandbox validation.


---

# Stage 5 completion milestone — registered Provider + real paid Telegraph evidence

Date: 2026-11-21

Status: **GO — COMPLETE**

Public Provider:
- URL: `https://latch-telemetry-provider.onrender.com`
- miner id: `7317701`
- slug: `latch-telemetry`
- name: `Latch Telemetry Provider`
- canonical Intent: `SENSOR_TELEMETRY_VERIFY_GENERAL`

Live paid request:
- pinned Engine route: `/engine/v1/ask/7317701`
- sensor: `cold-zone-b-temp`
- metric: `temperature`
- HTTP status: **200**
- value: **-18.4**
- unit: **C**
- observed_at: `2026-11-21T19:53:26.338Z`
- format version: **3**
- input schema version: **3**
- field status: sensor / metric / value / unit / observed_at = **ok**
- cost: **$0.01**
- duration: **22506 ms**
- signal hash: `0x7b1f2d491b1938275dbc94524df0146687f43669ce34558364fbbba5eed928c0`

Payment evidence:
- wallet: `0xde67a35b322e5a31e8215b5245ca4e48d7977f71`
- pre-request spendable escrow: **940000 uUSDC**
- post-request spendable escrow: **930000 uUSDC**
- `charged_this_block`: **10000 uUSDC**
- `unbilled`: **10000 uUSDC** pending inclusion in the next active ledger root
- payment rail: Telegraph escrow / Ethereum Sepolia / EIP-191 personal_sign

This proves the real network path:

```text
caller
→ Telegraph paid Engine request
→ registered miner 7317701
→ Latch Provider /telemetry
→ canonical SENSOR_TELEMETRY_VERIFY_GENERAL response
→ $0.01 escrow charge
```

Important correction preserved from the captured paid payload:
the returned temperature was **-18.4 C**, not +18.4 C.

Local evidence helper:
- `~/Desktop/telegraph/paid-latch-telemetry.py`
- evidence directory: `~/Desktop/telegraph/evidence/latch-paid-validation`

Do not repeat the paid request merely to reproduce the screenshot; preserve the first successful evidence set.

Exact next stage:

**Stage 6 — implement the autonomous controller.**

Stage 6 should orchestrate task state + a single telemetry acquisition attempt + Evidence Gate evaluation. Do not add the final live payment integration or full retry/spend-authority system yet; those remain Stage 7 and Stage 8 respectively.


---

# Stage 6 completion milestone — autonomous recovery controller

Date: 2026-11-21

PR: `#5 feat(controller): add Stage 6 autonomous recovery orchestration`

Merge commit: `9a05e0d71af74d208666050a4f6abeae7c48c1ad`

Status: **MERGED / COMPLETE**

Stage 6 delivered:
- validates that the machine task declares the requested telemetry capability;
- evaluates local telemetry first and avoids a purchase when evidence already passes;
- performs exactly one injected acquisition attempt when local telemetry is missing/invalid;
- validates acquired evidence through the existing deterministic Evidence Gate;
- maps decisions to `RUNNING`, `HOLD`, or `ESCALATED`;
- preserves optional Telegraph purchase metadata for the next integration stage;
- fails closed when the acquisition adapter throws.

Validation:
- Node: **24.22.3**
- npm: **11.19.1**
- dependency audit: **0 vulnerabilities**
- typecheck: **passed**
- Vitest: **43/43 tests passed**
- controller tests: **6/6 passed**
- Evidence Gate tests: **12/12 passed**
- Provider API tests: **12/12 passed**
- telemetry simulator tests: **10/10 passed**
- contract tests: **3/3 passed**
- deterministic fixtures: **7/7 passed**

Scope boundary preserved:
- no live Telegraph signing/payment code was added in Stage 6;
- no retry loop, session budget, or authorization/revocation logic was added;
- Stage 7 owns the real paid acquisition adapter;
- Stage 8 owns retry and spend authority.

Exact next stage:

**Stage 7 — connect the controller acquisition adapter to the real Telegraph paid Engine path while keeping wallet secrets out of the repository.**


---

# Stage 7 checkpoint — dedicated Telegraph agent wallet initialized

Date: 2026-11-22

Status: **IN PROGRESS**

Goal:
connect the Stage 6 controller acquisition adapter to a real paid Telegraph purchase while keeping wallet secrets out of the repository.

Official Telegraph CLI:
- package: `@telegraphprotocol/telegraph-protocol-mcp`
- payment mode: `escrow`
- node: `https://devnode.telegraphprotocol.com`
- live Intent count observed during setup: **136**

Transient setup issue:
- first CLI attempt returned `fetch failed`;
- direct curl to `/engine/v1/intents` succeeded with **136** intents;
- Node.js `fetch` to the same endpoint also succeeded with **136** intents;
- rerunning setup then worked normally.

Dedicated agent wallet:
- address: `0x95dC03c1F3937341aEa4943fC5376085fDffBEba`
- network: Ethereum Sepolia / `eip155:11155111`
- wallet file: `~/.telegraph/wallet.json`
- **Never commit, paste, log, or expose the private key from that file.**
- Telegraph test USDC token: `0xcc194e1a843B658526D0D5C431f670028582Ae17`
- Telegraph escrow contract: `0x72a70e949362670Bf8bceAd24eFC5b8f950aa08b`

Current wallet state at this checkpoint:
- Sepolia ETH: **0.001**
- wallet test USDC: **0**
- Telegraph escrow spendable USDC: **0**
- deposited USDC: **0**
- unbilled USDC: **0**
- pending withdrawal: **0**

Security / architecture decision:
- keep this dedicated agent wallet separate from the browser MetaMask wallet used for the manual Stage 5 proof;
- do not import the browser-wallet private key into Latch;
- Stage 7 should use the dedicated Telegraph wallet and official escrow payment semantics;
- keep the private key local under `~/.telegraph/wallet.json` with no repo secret material.

Important payment behavior confirmed from the current official Telegraph MCP implementation:
- escrow payments sign the node challenge with EIP-191 `personal_sign`;
- escrow mode does not fall back to wallet x402 payment;
- failed escrow asks are not billed;
- the private key remains local and is not part of agent config.

Exact stopping point:
**The dedicated Stage 7 wallet exists and has gas, but no Telegraph test USDC yet.**

Exact next step:
**Fund wallet `0x95dC03c1F3937341aEa4943fC5376085fDffBEba` with a small amount of Telegraph test USDC, verify with `telegraph-protocol-mcp status`, then deposit only the amount needed for Stage 7 into escrow.**


---

# Stage 7 funded-escrow checkpoint

Date: 2026-11-22

Status: **GO — READY FOR PAID ADAPTER INTEGRATION**

Dedicated agent wallet:
- address: `0x95dC03c1F3937341aEa4943fC5376085fDffBEba`
- wallet test USDC: **0.9**
- wallet Sepolia ETH: approximately **0.001**
- Telegraph escrow spendable USDC: **0.1**
- Telegraph escrow balance USDC: **0.1**
- deposited USDC: **0.1**
- unbilled USDC: **0**
- pending withdrawal USDC: **0**

Funding operation:
- amount moved to escrow: **0.1 test USDC**
- approval transaction: `0x801c60e8775263f6a0419e4de281da0d09d3a005ede0632ce35d6e00d032c650`
- deposit transaction: `0x1a9389d00bffa07ae4316d05aa8bcde1ad94eca1ebd85200eaeb8541a7f586ee`

The official CLI confirmed:
```text
Deposited. Escrow now 0.1 USDC spendable.
```

Security boundary remains unchanged:
- never commit or print `~/.telegraph/wallet.json`;
- never expose the wallet private key in logs, tests, docs, screenshots, or agent prompts;
- use the local wallet only at runtime for EIP-191 escrow challenge signing.

Exact next step:
**Implement the Stage 7 pinned Telegraph acquisition adapter for miner `7317701`, validate it in CI with mocked payment challenges, then execute one live autonomous controller recovery against the funded escrow.**


---

# Stage 7 code milestone — pinned paid acquisition adapter merged

Date: 2026-11-22

PR: `#6 feat(controller): add pinned Telegraph escrow acquisition`

Merge commit: `f455c7c034bd6ae644a8c979cc00a08fa04c61b4`

Status: **CODE COMPLETE / LIVE PROOF PENDING**

Stage 7 implementation now includes:
- direct pinned Engine route to miner `7317701`;
- hard payment ceiling of `10000 uUSDC` ($0.01);
- Ethereum Sepolia Telegraph escrow only;
- no automatic multi-miner routing;
- no fallback to direct wallet x402 settlement;
- official local Telegraph wallet loading from `~/.telegraph/wallet.json`;
- signer abstraction that never returns or logs the private key;
- EIP-191 escrow challenge signing;
- payment receipt preservation in the Telegraph purchase record;
- canonical Telegraph response mapping into the Evidence Gate;
- explicit live opt-in guard: `LATCH_LIVE_PAID=1`;
- `.telegraph/` added to `.gitignore`.

Security boundary:
- private key remains local only;
- do not paste or commit `~/.telegraph/wallet.json`;
- live runner is pinned to the registered Latch Provider and cannot authorize above $0.01.

Validation:
- dependency audit: **0 vulnerabilities**
- typecheck: **passed**
- Vitest: **49/49 tests passed**
- Stage 7 escrow adapter tests: **6/6 passed**
- controller tests: **6/6 passed**
- Evidence Gate tests: **12/12 passed**
- Provider API tests: **12/12 passed**
- telemetry simulator tests: **10/10 passed**
- contract tests: **3/3 passed**
- fixtures: **7/7 passed**

One initial CI run failed only because the live runner used top-level await under the current module mode. It was fixed by wrapping the runner in an async `main()`; the next CI run passed fully.

Funded live-wallet state immediately before the pending live run:
- agent wallet: `0x95dC03c1F3937341aEa4943fC5376085fDffBEba`
- wallet test USDC: **0.9**
- wallet Sepolia ETH: approximately **0.001**
- Telegraph escrow spendable: **0.1 USDC**
- unbilled: **0**

Exact next step:
**Run one live autonomous recovery from a local checkout of current `main`:**

```bash
LATCH_LIVE_PAID=1 npm run stage7:live
```

Expected behavior:
```text
local telemetry unavailable
→ controller invokes paid acquisition adapter
→ Telegraph returns 402 escrow challenge
→ local agent wallet signs EIP-191 challenge
→ $0.01 paid request to miner 7317701
→ canonical telemetry response
→ Evidence Gate
→ CONTINUE
```

After the run:
1. preserve the first successful live output;
2. run the official Telegraph CLI `status`;
3. confirm escrow decreased by approximately $0.01 (or appears as unbilled until the next ledger root);
4. record the result here;
5. do not repeat the paid call merely to recreate evidence.

Do not mark Stage 7 complete until that real autonomous run succeeds.


---

# Stage 7 first live autonomous attempt — network failure, safe HOLD

Date: 2026-11-22

Status: **LIVE PROOF NOT YET COMPLETE**

Command:
```bash
LATCH_LIVE_PAID=1 npm run stage7:live
```

Observed controller result:
- event: `stage7_live_paid_recovery`
- payer: `0x95dC03c1F3937341aEa4943fC5376085fDffBEba`
- task: `task-cold-chain-live-001`
- local telemetry: unavailable
- local decision: `REBUY`
- acquisition attempted: **true**
- acquisition error: **fetch failed**
- Provider decision: `HOLD`
- final decision: `HOLD`
- final task state: `HOLD`

This is correct fail-closed behavior: the controller did not fabricate telemetry and did not continue the machine task after a network acquisition failure.

Important:
- Do **not** rerun the paid command until escrow status is checked.
- At this checkpoint it is not yet known whether the failing fetch occurred before the 402 challenge, during the paid request, or after payment authorization.
- Check the official Telegraph wallet/escrow status first to determine whether the spendable balance changed or an unbilled charge appeared.

Exact next step:
**Run `npx -y @telegraphprotocol/telegraph-protocol-mcp status` and compare escrow spendable/unbilled values against the pre-run state of 0.1 / 0.**


---

# Stage 7 first live attempt — escrow verification

Date: 2026-11-22

Post-failure Telegraph status:
- wallet USDC: **0.9**
- wallet Sepolia ETH: approximately **0.001**
- escrow spendable USDC: **0.1**
- escrow balance USDC: **0.1**
- deposited USDC: **0.1**
- unbilled USDC: **0**
- spent today USD: **0**

Conclusion:
**No Telegraph payment was charged by the failed autonomous attempt.**

The `fetch failed` occurred before a billable paid request completed. It is safe to debug the network/request path without treating this as a duplicate-payment scenario.

Exact next step:
**Probe the pinned miner route with an unpaid Node fetch and confirm that it returns the expected HTTP 402 payment challenge before retrying the live paid runner.**


---

# Stage 7 pinned-route recovery probe

Date: 2026-11-22

After the first live autonomous attempt failed with `fetch failed`, an unpaid Node.js probe was run directly against:

`https://devnode.telegraphprotocol.com/engine/v1/ask/7317701`

Request:
- Intent: `SENSOR_TELEMETRY_VERIFY_GENERAL`
- sensor: `cold-zone-b-temp`
- metric: `temperature`
- max_budget_usdc: `10000`

Result:
- HTTP **402 Payment Required**
- Base Sepolia exact payment offered at **$0.01**
- Solana exact payment offered at **$0.01**
- Ethereum Sepolia Telegraph escrow offered at **$0.01**
- escrow network: `eip155:11155111`
- escrow payTo: `0x72a70e949362670bf8bcead24efc5b8f950aa08b`
- resource: `/v1/ask/7317701`
- signing: `personal_sign (EIP-191)`

Conclusion:
The pinned Telegraph route is reachable again from Node.js and is returning the expected escrow challenge. Since the previous failed live attempt was confirmed unbilled, one controlled retry of the autonomous Stage 7 runner is safe.

Exact next step:
```bash
LATCH_LIVE_PAID=1 npm run stage7:live
```
Run once only, preserve the output, then immediately re-check Telegraph escrow status.


---

# Stage 7 live autonomous paid recovery — SUCCESS

Date: 2026-11-22

Status: **LIVE PURCHASE SUCCEEDED / ESCROW POST-CHECK PENDING**

Command:
```bash
LATCH_LIVE_PAID=1 npm run stage7:live
```

Payer:
`0x95dC03c1F3937341aEa4943fC5376085fDffBEba`

Controller result:
- task id: `task-cold-chain-live-001`
- machine id: `cart-7`
- local telemetry: unavailable
- local decision: `REBUY`
- acquisition attempted: **true**
- final task state: **RUNNING**
- Provider decision: **CONTINUE**
- final decision: **CONTINUE**

Paid Telegraph purchase:
- Intent: `SENSOR_TELEMETRY_VERIFY_GENERAL`
- provider id: `7317701`
- provider slug: `latch-telemetry`
- price: **10000 uUSDC = $0.01**
- payment rail: **escrow**
- latency: **42608 ms**
- signal id: `0xf44ccf4f86719dbd2621d782581e7316be90c56e44b967694b04937f53ae057b`
- purchased at: `2026-11-22T06:31:39.909Z`

Payment receipt:
- receipt hash: `0xc4767a0ad9c19d0900a55b2eaff5f921616bec9f6647467837ef24b86cf56258`
- rail: `escrow`
- payer: `0x95dc03c1f3937341aea4943fc5376085fdffbeba`
- receipt miner field: `6159`
- Intent: `SENSOR_TELEMETRY_VERIFY_GENERAL`
- amount: `10000 uUSDC`
- epoch id: **36**
- settlement: `epoch`
- chain: `telegraph`
- receipt timestamp: `1795329106`

Evidence Gate accepted all checked properties:
- availability: pass
- sensor identity: pass
- metric identity: pass
- unit: pass
- value: pass
- future timestamp: pass
- freshness: pass
- plausibility: pass
- integrity policy: pass with `integrity_not_required`

This proves the real autonomous runtime path:

```text
machine task
→ local telemetry unavailable
→ controller chooses REBUY
→ pinned Telegraph request to miner 7317701
→ escrow challenge signed by dedicated agent wallet
→ $0.01 paid purchase
→ canonical Provider response
→ Evidence Gate passes
→ CONTINUE
→ task state RUNNING
```

Important:
- Preserve both the Engine provider id `7317701` and the receipt's separate `miner: 6159` field exactly as returned.
- Do not repeat this paid run merely to reproduce evidence.

Exact next step:
**Run `npx -y @telegraphprotocol/telegraph-protocol-mcp status` and confirm the post-call escrow debit/unbilled state. After that, Stage 7 can be marked COMPLETE.**


---

# Stage 7 completion milestone — autonomous paid Telegraph recovery

Date: 2026-11-22

Status: **GO — COMPLETE**

The successful autonomous Stage 7 run was verified against the Telegraph ledger after execution.

Post-call Telegraph wallet/escrow state:
- agent wallet: `0x95dC03c1F3937341aEa4943fC5376085fDffBEba`
- wallet test USDC: **0.9**
- wallet Sepolia ETH: approximately **0.001**
- escrow spendable USDC: **0.09**
- escrow balance USDC: **0.1**
- deposited USDC: **0.1**
- unbilled USDC: **0.01**
- pending withdrawal USDC: **0**
- CLI spent_today_usd: **0** at this instant because the charge is still pending ledger settlement

Pre-call spendable escrow was **0.10 USDC**.
Post-call spendable escrow is **0.09 USDC**.
Therefore the successful autonomous run reserved exactly **0.01 USDC**.

Combined Stage 7 proof:
- local telemetry unavailable;
- controller selected `REBUY`;
- controller invoked the pinned Telegraph acquisition adapter;
- dedicated local Telegraph wallet signed the EIP-191 escrow challenge;
- miner `7317701` returned canonical telemetry;
- Telegraph purchase cost: **10000 uUSDC = $0.01**;
- payment rail: **escrow**;
- receipt hash: `0xc4767a0ad9c19d0900a55b2eaff5f921616bec9f6647467837ef24b86cf56258`;
- signal id: `0xf44ccf4f86719dbd2621d782581e7316be90c56e44b967694b04937f53ae057b`;
- latency: **42608 ms**;
- Evidence Gate accepted availability, sensor, metric, unit, value, timestamp, freshness and plausibility;
- integrity policy passed as `integrity_not_required`;
- final controller action: **CONTINUE**;
- final task state: **RUNNING**.

Stage 7 code:
- PR: `#6 feat(controller): add pinned Telegraph escrow acquisition`
- merge commit: `f455c7c034bd6ae644a8c979cc00a08fa04c61b4`
- validation: **49/49 tests passed**
- dependency audit: **0 vulnerabilities**
- typecheck: **passed**
- fixtures: **7/7 passed**

A first live attempt failed with `fetch failed` and correctly ended in `HOLD`. It was confirmed **unbilled** before any retry. A subsequent unpaid probe returned the expected 402 challenge, and the controlled retry produced the successful paid recovery above.

This means Stage 7 demonstrates both:
1. safe fail-closed behavior on acquisition/network failure; and
2. successful autonomous paid recovery when Telegraph is reachable.

Exact next stage:

**Stage 8 — retry + spending authority.**

Required Stage 8 policy:
- explicit authorization / revocation state;
- max purchase: **$0.01** test USDC per attempt;
- max attempts per capability: **2**;
- configurable session spend cap;
- no purchase after revocation;
- no purchase after attempt exhaustion;
- no purchase that would exceed session cap;
- fail closed to HOLD or explicit ESCALATE;
- preserve attempts, spend, receipt and final decision evidence.

Required demo failure scenario:
**Revoke Spend** → controller must refuse to purchase and HOLD/ESCALATE safely.


---

# Stage 8 completion milestone — bounded retry + spending authority

Date: 2026-11-22

PR: `#7 feat(controller): add bounded retry and spend authority`

Merge commit: `212c7f8f7a9ae56b866ef9ed71ab2bd77114125b`

Status: **MERGED / COMPLETE**

Stage 8 delivered:
- explicit spend authorization and revocation;
- max per-purchase ceiling;
- max attempts per telemetry capability;
- configurable session spend cap;
- pre-call spend reservation so concurrent recoveries cannot both exceed the same remaining session budget;
- failed network/Provider attempts release reserved money but still consume an attempt;
- delivered purchases settle actual recorded spend into session state;
- bounded retry on network failure or rejected Provider evidence;
- deterministic HOLD or explicit ESCALATE when policy blocks another purchase;
- valid local telemetry continues without requiring spend authorization.

Required demo scenario implemented:
**Revoke Spend**
- telemetry unavailable;
- spend authority revoked;
- controller does not call Telegraph;
- no payment occurs;
- final state HOLD (or ESCALATED when configured).

Validation:
- dependency audit: **0 vulnerabilities**
- typecheck: **passed**
- Vitest: **59/59 tests passed**
- Stage 8 spend-authority tests: **10/10 passed**
- Stage 7 escrow adapter tests: **6/6 passed**
- Stage 6 controller tests: **6/6 passed**
- Evidence Gate tests: **12/12 passed**
- Provider API tests: **12/12 passed**
- telemetry simulator tests: **10/10 passed**
- contract tests: **3/3 passed**
- fixtures: **7/7 passed**

Default demo policy remains:
- max purchase: **10000 uUSDC = $0.01**
- max attempts per capability: **2**
- session cap: configurable
- explicit authorization/revocation state

Build order status:
1. contracts/interfaces + fixtures — COMPLETE
2. telemetry simulator/state hub — COMPLETE
3. Evidence Gate — COMPLETE
4. Provider API — COMPLETE
5. Provider validation/registration — COMPLETE
6. autonomous controller — COMPLETE
7. paid Telegraph purchase — COMPLETE
8. retry + spending authority — COMPLETE
9. operations UI — NEXT
10. evaluator contribution
11. independent developer test
12. demo/docs/submission evidence

Exact next stage:
**Stage 9 — operations UI.**

The UI must expose existing runtime truth rather than invent new logic:
- machine task/state;
- telemetry healthy/stale/unavailable state;
- Telegraph Intent / Provider / price / latency / receipt;
- Evidence Gate checks;
- attempts and session spend;
- authorization state;
- final CONTINUE / REBUY / HOLD / ESCALATE decision;
- failure controls for disconnect telemetry, stale telemetry, wrong unit, corrupted integrity, revoke spend, and Provider unavailable.


---

# Stage 9 code milestone — operations control room

Date: 2026-11-22

PR: `#8 feat(web): build Stage 9 operations control room`

Merge commit: `cfe75860f554d4592b9d9dcf61c1b66b800fcda5`

Status: **CODE COMPLETE / BROWSER ACCEPTANCE PENDING**

Stage 9 implementation:
- functional operations control room served by the repository itself;
- no separate business-logic copy: UI calls the existing simulator, Evidence Gate, Stage 8 spend authority and Stage 7 live Telegraph adapter;
- machine task/state display;
- local telemetry status and integrity state;
- independent remote Provider status;
- spend authorization, attempt limit and session spend display;
- Evidence Gate check-by-check result display;
- real Telegraph Provider / price / latency / receipt shown only when a real purchase exists;
- Stage 7 historical live proof shown separately from current-session purchases;
- event log;
- responsive desktop/mobile layout.

Failure Lab controls mutate actual runtime state:
- disconnect telemetry;
- stale telemetry;
- wrong unit;
- corrupt integrity;
- Provider unavailable;
- restore healthy state;
- Revoke Spend / Authorize Spend.

Cross-operator design preserved:
- local machine telemetry and remote Provider telemetry are independent sources;
- a local sensor failure does not imply the remote Provider failed;
- this remains the Mission 11 Route 2 telemetry-market problem, not a company paying to read its own sensor.

Payment honesty:
- default `npm run start:web` is safe simulation mode and cannot spend Telegraph funds;
- simulation recovery never fabricates a Telegraph receipt;
- optional live mode requires explicit `LATCH_UI_LIVE_TELEGRAPH=1`;
- live mode reuses pinned miner `7317701`, Sepolia escrow, local Telegraph wallet, and the $0.01 per-attempt ceiling.

Validation:
- dependency audit: **0 vulnerabilities**
- typecheck: **passed**
- Vitest: **67/67 tests passed**
- Stage 9 control-room tests: **8/8 passed**
- Stage 8 spend-authority tests: **10/10 passed**
- Stage 7 escrow adapter tests: **6/6 passed**
- Stage 6 controller tests: **6/6 passed**
- Evidence Gate tests: **12/12 passed**
- Provider API tests: **12/12 passed**
- telemetry simulator tests: **10/10 passed**
- contract tests: **3/3 passed**
- fixtures: **7/7 passed**

Browser acceptance still required before declaring Stage 9 fully complete:
1. pull current `main`;
2. run `npm run start:web`;
3. open `http://127.0.0.1:4173`;
4. verify desktop layout and readable state hierarchy;
5. inject each failure control and confirm displayed state matches runtime behavior;
6. verify Revoke Spend prevents recovery purchases;
7. keep live Telegraph mode disabled during this acceptance pass.

Do not proceed to Stage 10 evaluator work until the control room passes this browser acceptance checkpoint.


---

# Stage 9B product UI milestone — landing page + polished control room

Date: 2026-11-22

PR: `#9 feat(web): add product landing page and polish control room`

Merge commit: `ba0ae9a4ade998038edd92c284515b35e8d41417`

Status: **CODE COMPLETE / BROWSER ACCEPTANCE PENDING**

What changed:
- `/` is now a real product landing page;
- `/control-room` is the functional operations surface;
- landing page explains the real Telegraph telemetry failure that produced Latch;
- landing page presents the single coherent three-track strategy:
  - Apps & Agents — autonomous recovery buyer;
  - Miners / Providers — canonical telemetry supply;
  - Evaluators — measurement of identity/value/unit/time/freshness/integrity;
- landing page includes verified Stage 7 proof without inventing new claims;
- control-room hierarchy is tighter and less presentation-heavy;
- machine state, telemetry, Evidence Gate, Telegraph evidence, spend authority and failure controls are prioritized;
- simulation accounting corrected: simulation still exercises authorization/attempt policy but records **0 real USDC spend** and never fabricates a Telegraph receipt;
- live Telegraph mode remains explicit opt-in and unchanged.

Validation:
- dependency audit: **0 vulnerabilities**
- typecheck: **passed**
- Vitest: **67/67 tests passed**
- control-room HTTP/runtime tests: **8/8 passed**
- deterministic fixtures: **7/7 passed**

Browser acceptance checklist:
1. pull current `main`;
2. run `npm run start:web`;
3. review landing page at `http://127.0.0.1:4173/`;
4. open control room at `http://127.0.0.1:4173/control-room`;
5. verify desktop layout and hierarchy;
6. verify mobile/responsive behavior if possible;
7. run the failure scenarios in safe simulation mode;
8. confirm Revoke Spend blocks recovery;
9. confirm simulation recovery shows no real Telegraph receipt and no real session USDC spend;
10. do not enable live mode during this acceptance pass.

Do not begin Stage 10 evaluator work until this browser acceptance is accepted.


---

# Stage 9 presentation decision — UI frozen, core functionality prioritized

Date: 2026-11-22

Status: **ACCEPTED FOR NOW / UI POLISH FROZEN**

Browser review confirmed:
- landing page is usable as the public product surface;
- control room is usable as the operational demo surface;
- information hierarchy is materially improved from the first shell;
- current UI is sufficient for the hackathon while core functionality remains unfinished.

Product decision:
**Do not spend more time on visual polish now.**

Return to the locked build order and prioritize:
1. Stage 10 evaluator contribution;
2. deeper feature and end-to-end testing;
3. Stage 11 independent developer test;
4. Stage 12 demo/docs/submission evidence;
5. only then revisit non-blocking UI/UX polish.

This does not change the product thesis, mission, route, or three-track strategy.

Exact next task:
**Inspect Telegraph's current live evaluator/scoring path and implement only an evaluator contribution that genuinely participates in scoring for SENSOR_TELEMETRY_VERIFY_GENERAL or the relevant live telemetry path.**


---

# Stage 10 evaluator foundation milestone

Date: 2026-11-22

PR: `#10 feat(evaluator): add telemetry preference corpus and live tooling`

Merge commit: `f86511f387b60d99ac0a3623d1c1df8bcfffd329`

Status: **FOUNDATION MERGED / LIVE NETWORK CHECK NEXT**

Official live classification verified from Telegraph public catalogue:
- family: `SENSOR_TELEMETRY_VERIFY`
- intent: `SENSOR_TELEMETRY_VERIFY_GENERAL`
- class: **judgment**
- canonical answer fields: `sensor`, `metric`, `value`, `unit`, `observed_at`
- evaluator route: **question pairs + adapter on family prefix**
- do not build a deterministic comparator for this family

Stage 10 merged artifacts:
- **40 public preference pairs**
- five operational machine scenarios
- eight failure classes:
  - wrong sensor
  - wrong metric
  - wrong unit
  - non-numeric value
  - implausible value
  - stale timestamp
  - future timestamp
  - missing timestamp
- deterministic reference rubric used only for corpus QA
- live Intent/scorer/Evaluation Pool status script
- guarded EIP-191 Evaluation Pool uploader
- official V2 ModernBERT/LoRA adapter training instructions
- documentation of the integrity/schema limitation

Important integrity limitation:
The live family description mentions cryptographic payload integrity and calibration bounds, but the current canonical answer shape exposes only sensor/metric/value/unit/observed_at. Latch must not claim an evaluator can cryptographically verify evidence that is absent from the scored answer.

Official V2 adapter direction:
- LoRA safetensors delta on the shared ModernBERT-base Foundation Model
- register on the `SENSOR_TELEMETRY_VERIFY` family prefix
- comparator / rank_answer / Q32.32 / full-model WASM formats are not accepted
- promotion depends on the network's hidden evaluation competition

Validation:
- **71/71 tests passed**
- evaluator corpus tests: **4/4 passed**
- typecheck: **passed**
- dependency audit: **0 vulnerabilities**
- deterministic fixtures: **7/7 passed**

Evaluation Pool diversity rule:
A judgment pool is only used once it has enough independent contributors. Latch must not fake contributor diversity with multiple addresses controlled by the same builder.

Exact next command:
```bash
npm run stage10:status
```

Capture:
- live Intent class
- resolved scoring family/module
- routed state
- Evaluation Pool submitter counts
- eligible submitter count
- active snapshot/current epoch

Do not upload material or start expensive adapter training until this live state is captured.


---

# Stage 10 live scorer/pool checkpoint + corpus correction

Date: 2026-11-22

Live status command:
`npm run stage10:status`

Transport:
- Node fetch failed on the local machine because of the known Node/OpenSSL issue;
- curl fallback succeeded;
- read-only status completed successfully.

Live Intent:
- `SENSOR_TELEMETRY_VERIFY_GENERAL`
- class: **judgment**
- served by family: `SENSOR_TELEMETRY_VERIFY`

Live scorer:
- class: **judgment**
- served_by: `GENERIC`
- inherited: **true**
- scorer: `judgment`
- routed: **true**
- generic_fallback: **true**

Conclusion:
**No telemetry-specific scorer is active on this path; the Intent currently uses the generic judgment fallback.**
A specialist telemetry adapter would therefore fill a real scoring gap.

Live Evaluation Pool:
- eligible rows: **314**
- quarantine rows: **390**
- rejected rows: **1**
- submitters: **2**
- eligible submitters: **2**
- live devnode `min_submitters`: **3**
- snapshot rows: **314**
- snapshot submitters: **2**
- qualification rows: **165**
- ranking rows: **149**
- ranking split: **5000 bps**
- quality rules: `evalpool-quality-v1`
- snapshot published: `2026-11-17T11:48:07.052641Z`
- activation epoch: **1**
- current epoch: **38**

Documentation discrepancy:
The public Telegraph evaluation-data guide currently says judgment questions are used after at least 5 contributors, while this live devnode reports `min_submitters: 3`. Preserve both facts. For decisions against this devnode, use its live status value rather than silently rewriting the documentation.

Critical corpus correction caught before upload:
Telegraph allows one normalized question per row. The first Stage 10 corpus had 40 preference rows but only 5 distinct prompts because each scenario reused its prompt across eight fault variants. No live upload occurred.

Corrected upload gate:
- 40 preference rows;
- **40 distinct normalized questions**;
- five operational domains;
- eight failure classes;
- no upload until CI proves the distinct-prompt invariant.

If the Latch wallet is not already one of the two submitters, admitted material could make it the third live-devnode contributor. Do not claim that threshold is met until a post-upload status proves it.


---

# Stage 10 live Evaluation Pool upload — SUCCESS

Date: 2026-11-22

Upload command:
`LATCH_EVALPOOL_UPLOAD=1 npm run stage10:upload-material`

Pre-upload corpus gate:
- rows: **40**
- distinct normalized prompts: **40**
- failure classes: **8**

Upload result:
- HTTP status: **200**
- intent: `SENSOR_TELEMETRY_VERIFY_GENERAL`
- submitter: `0x95dC03c1F3937341aEa4943fC5376085fDffBEba`
- body SHA256: `adfffb5732a49730ed292bcac1ca235a5a9ba72e63078bc9c38ddf385971b677`
- signed: **true**
- received: **40**
- accepted: **40**
- duplicate: **0**
- rejected: **0**
- curated: **40**
- resulting state counts immediately after upload:
  - admitted: **40**
  - eligible: **314**
  - quarantine: **390**
  - rejected: **1**

Post-upload live status:
- current epoch: **39**
- submitters: **3**
- eligible submitters: **2**
- live devnode min_submitters: **3**
- active snapshot rows: **314**
- active snapshot submitters: **2**
- active snapshot corpus version: `7d5057566b24b2e5eec0e8915e1af37391e5e433d6703aa46b211eadab18a6c7`
- scorer remains **GENERIC judgment fallback**

Interpretation:
The Latch wallet is now the third distinct submitter, but its 40 rows are only `admitted`, not yet `eligible`. Telegraph freezes pool state at epoch rollover. Until a later snapshot contains the Latch contribution, the active snapshot correctly remains at two submitters and the generic fallback remains in place.

Do not claim the contributor threshold has activated yet.

Stage 10 material contribution status:
**LIVE UPLOAD COMPLETE / SNAPSHOT ACTIVATION PENDING**

Next evaluator step:
Proceed with the official `SENSOR_TELEMETRY_VERIFY` ModernBERT/LoRA adapter preparation and local data check while continuing to use `npm run stage10:status` as the network gate before any adapter registration or promotion claim.


---

# Stage 10 official dataset gate — first run and hardening

Date: 2026-11-22

Official Telegraph evaluator kit was successfully downloaded and verified after local network/TLS retries:
- archive integrity: **ARCHIVE OK**
- Python venv created
- NumPy installed
- `float_runtime.train_adapter --check-data` executed against the Latch corpus

First official gate result:
**FAIL (40 pairs)**

Passing diagnostics:
- unique negatives: **100.0%**
- held-out leak: **0.0%**
- surface probe: **65.0%** (no failure marker)

Failing diagnostics:
- largest single negative: **2.5% > 2%**
- pick-shorter shortcut: **66.2% > 65%**
- mean lengths: chosen **119**, rejected **117** characters

Interpretation:
The 2% rule is mathematically impossible for a 40-pair corpus even with all negatives unique because a single appearance is 1/40 = 2.5%. The corpus therefore needs >50 rows. The length result also shows a minor answer-length shortcut.

Hardening decision:
- expand training corpus from **40 → 64 pairs**;
- expand machine domains from **5 → 8**;
- keep eight telemetry failure classes;
- make every rejected answer unique;
- balance shorter/longer rejected variants;
- represent missing timestamp as `observed_at: null` so structure is preserved while freshness remains unverifiable;
- add local CI gates matching the official 2% negative-reuse and 65% length-shortcut limits.

Reproducibility:
The exact 40-row corpus already uploaded to Telegraph remains archived at:
`evaluator/sensor-telemetry/history/evalpool-upload-2026-11-22.jsonl`

Its live-upload SHA256 remains:
`adfffb5732a49730ed292bcac1ca235a5a9ba72e63078bc9c38ddf385971b677`

The expanded 64-pair corpus is for adapter training and must not be automatically re-uploaded to the live Evaluation Pool.

Uploader safety:
`stage10:upload-material` now requires an explicit `LATCH_EVALPOOL_FILE` in addition to `LATCH_EVALPOOL_UPLOAD=1`, preventing accidental re-upload of the evolving training corpus.


---

# Stage 10 official dataset gate — surface-probe hardening

Date: 2026-11-22

Second official `--check-data` result on the 64-pair corpus:
**FAIL — one remaining anti-shortcut check**

Passed:
- unique negatives: **100.0%**
- largest single negative: **1.6%**
- length shortcut: **53.1%**
- held-out leak: **0.0%**

Failed:
- surface probe: **77.8% > 65%**

Official gate implementation inspected directly in
`telegraphprotocol/telegraph-wasm-baseline/float_runtime/train_adapter.py`.

The surface probe:
- hides the prompt;
- tokenizes only chosen/rejected answer text;
- trains a simple bag-of-words logistic classifier;
- fails if chosen vs rejected is predictable above 65%.

Root cause:
Rejected answers still used label-specific surface markers such as synthetic `-other`
suffixes, `sensor-error`, `null`, and unit names that never appeared on the chosen side.

Hardening:
- wrong sensor IDs now come from other valid scenarios;
- wrong metrics come from other valid scenarios;
- wrong units come from other valid scenarios;
- non-numeric values use numeric-looking strings whose digits come from valid readings;
- implausible values are borrowed real readings that violate this task's calibration range;
- stale/future timestamps preserve canonical timestamp shape;
- missing timestamp preserves the `observed_at` field with an empty unusable value.

Private reproduction of Telegraph's exact surface-probe algorithm on the redesigned 64-pair
answers produced approximately **56.7%**, below the 65% gate. The official Python gate remains
the authority and must be rerun locally after this patch is merged.


---

# Stage 10 official dataset gate — PASS

Date: 2026-11-22

Official Telegraph evaluator-kit command:
```bash
python -m float_runtime.train_adapter \
  --intent SENSOR_TELEMETRY_VERIFY \
  --data ../../evaluator/sensor-telemetry/pairs.jsonl \
  --out runs/SENSOR_TELEMETRY_VERIFY \
  --check-data
```

Result:
**PASS (64 pairs)**

Official metrics:
- unique negatives: **100.0%**
- largest single negative: **1.6%**
- length shortcut: **51.6%**
- held-out leak: **0.0%**
- surface probe: **56.7%**
- mean answer length: chosen **118** / rejected **115** characters

This closes the Stage 10 data-preparation gate.

Training corpus:
- 64 pairs
- 8 operational telemetry domains
- 8 failure classes
- no live Evaluation Pool re-upload required
- immutable 40-row network-upload snapshot remains separately archived

Training implementation:
- official base: `answerdotai/ModernBERT-base`
- one-logit sequence-classification reward head
- PEFT LoRA
- official LoRA targets: `Wqkv`, `Wo`, `Wi`
- official shared-foundation delta output: safetensors
- node scoring max length: **512 tokens**

Reproducibility:
`evaluator/sensor-telemetry/train-config.json` now pins the official default hyperparameters used for the first Latch adapter run.

Hardware note:
The official evaluator kit supports CPU fallback but explicitly warns it is slow. GPU/CUDA is the preferred training path. Export can run on CPU.

Exact next stage:
**Train the real SENSOR_TELEMETRY_VERIFY ModernBERT/LoRA adapter, capture the local validation gate, then export the safetensors delta.**


---

# STOP POINT — handoff for next agent

Date: 2026-11-22

Project: **Latch**
Hackathon: **Telegraph Season II**
Primary mission path: **Mission 11 · Route 2**
Tracks being built for:
1. **Apps & Agents**
2. **Miners / Providers**
3. **Evaluators**

Product direction is unchanged:
Latch is a software recovery/control layer for autonomous machines. When local trusted telemetry disappears, Latch checks spend authority, buys replacement telemetry through Telegraph, validates the returned evidence, and decides whether the machine may continue or must hold.

Do not redesign the product, change the mission/route, or return to UI polish yet. Core functionality and Telegraph integration remain the priority.

## Proven core milestones

- Live paid Telegraph telemetry acquisition works.
- Dedicated payer wallet and Telegraph escrow are functional.
- Real paid recovery succeeded for `SENSOR_TELEMETRY_VERIFY_GENERAL`.
- Evidence Gate accepted the purchased telemetry and changed the machine decision from HOLD/REBUY to CONTINUE.
- Live payment receipt captured.
- Control-room and landing-page UI exist and are sufficient for now.
- UI/UX polish is intentionally frozen until the three-track functionality is complete.

## Evaluator-track live contribution

Intent:
`SENSOR_TELEMETRY_VERIFY_GENERAL`

Family:
`SENSOR_TELEMETRY_VERIFY`

Class:
**judgment**

Live scorer when last checked:
- `served_by: GENERIC`
- `generic_fallback: true`
- no telemetry-specific scorer active yet

Evaluation Pool upload:
- exact live upload rows: **40**
- received: **40**
- accepted: **40**
- curated: **40**
- duplicates: **0**
- rejected: **0**
- upload SHA256:
  `adfffb5732a49730ed292bcac1ca235a5a9ba72e63078bc9c38ddf385971b677`
- Latch wallet became submitter **#3**
- last observed:
  - submitters: **3**
  - eligible_submitters: **2**
  - live devnode min_submitters: **3**
  - active snapshot still contained only the previous two eligible submitters
  - current epoch at that check: **39**

Important:
The 40 live rows are already uploaded. **Do not upload them again.**
The immutable exact upload body is archived under:
`evaluator/sensor-telemetry/history/`

## Adapter-training corpus

Training corpus is separate from the 40-row live upload.

Current training corpus:
- **64 preference pairs**
- **64 distinct normalized prompts**
- **64 unique rejected answers**
- **8 operational telemetry domains**
- **8 failure classes**

Official Telegraph dataset gate:
**PASS (64 pairs)**

Official metrics:
- unique negatives: **100.0%**
- largest single negative: **1.6%**
- length shortcut: **51.6%**
- held-out leak: **0.0%**
- surface probe: **56.7%**
- mean length: chosen **118** / rejected **115**

Do not modify this corpus casually. It was iteratively hardened specifically to pass Telegraph's official anti-shortcut checks.

Pinned training config:
`evaluator/sensor-telemetry/train-config.json`

Official base/training design:
- `answerdotai/ModernBERT-base`
- PEFT LoRA
- LoRA targets: `Wqkv`, `Wo`, `Wi`
- rank: **8**
- alpha: **32**
- epochs: **3**
- seed: **42**
- max length: **512**
- output later exported as shared-foundation safetensors delta

## Local machine limitation

The laptop cannot currently use its NVIDIA GPU:

`nvidia-smi` -> cannot communicate with NVIDIA driver.

Do not waste hackathon time repairing the local GPU.
Use Google Colab for the first real adapter-training run.

## Colab notebook

Checked-in notebook:
`notebooks/stage10-telegraph-evaluator-training.ipynb`

GPU guide:
`docs/STAGE10_GPU_TRAINING.md`

Latest main commit at stop point:
`179ae8a944aa4598ed7a886cf9a6e1fe0b46725c`
(`fix(evaluator): pin training cwd in Colab notebook`)

A T4 Colab runtime was successfully obtained.
The official dataset gate also passed again inside Colab.

## Tonight's Colab issue

Training itself **has NOT started successfully yet**.

The internet dropped during the Colab session. Colab's temporary `/content` workspace became inconsistent/reset. After that, Step 4 repeatedly showed:

```
[Errno 2] No such file or directory: '/content/telegraph-wasm-baseline'
ModuleNotFoundError: No module named 'float_runtime'
```

This is a transient Colab/runtime state issue, not a Latch corpus/model failure.

The notebook has already been fixed so Step 4 explicitly begins with:

```python
%cd /content/telegraph-wasm-baseline
```

## EXACT NEXT TASK TOMORROW

Start a **fresh Google Colab runtime** rather than trying to repair tonight's stale session.

1. Open:
   `notebooks/stage10-telegraph-evaluator-training.ipynb`
   from `Alike001/latch`.
2. Select **T4 GPU**.
3. Run the notebook **from Step 1 onward in order**.
4. After Step 1, verify before proceeding:
   ```python
   !ls /content/telegraph-wasm-baseline/float_runtime
   !ls /content/latch/evaluator/sensor-telemetry
   ```
5. Run Step 2 dependencies.
6. Run Step 3 and require:
   `dataset gate: PASS (64 pairs)`
7. Run Step 4 actual ModernBERT/LoRA training.
8. Do not run Step 5 until Step 4 finishes successfully.
9. Capture the final training result:
   - `pairwise_accuracy`
   - `baseline_accuracy`
   - `verdict`
   - `fail_reason`
10. Require the official model evaluation gate to say **PASS**.
11. Immediately archive/download:
   `SENSOR_TELEMETRY_VERIFY-training.zip`

After a training PASS, next stage is:
- export the LoRA safetensors delta;
- validate/package with Telegraph's adapter tooling;
- test the scorer locally;
- re-check the live Evaluation Pool snapshot;
- only then prepare evaluator registration/competition.

## Do NOT do tomorrow

- Do not re-upload the 40 Evaluation Pool rows.
- Do not rebuild the product idea from scratch.
- Do not change Mission 11 / Route 2.
- Do not return to UI polish.
- Do not claim the third submitter is eligible until `stage10:status` proves it.
- Do not register an adapter before training + validation PASS.


---

# Stage 10 evaluator adapter — TRAINED AND VALIDATED

Date: 2026-11-24

The real `SENSOR_TELEMETRY_VERIFY` ModernBERT/LoRA adapter completed the
official local model gate and Telegraph runtime validation.

Training result:
- corpus: 64 pairs;
- train/eval split: 55/9, seed 42;
- pairwise accuracy: **0.8889**;
- length baseline: **0.5556**;
- beats length baseline: **true**;
- negative memorisation: **0.0**;
- verdict: **PASS**.

Validated training update budget:
- gradient accumulation: **8**;
- epochs: **6**;
- optimizer updates: **36**;
- learning rate, LoRA rank/alpha, base model, corpus and split seed unchanged.

Exported package:
- file: `SENSOR_TELEMETRY_VERIFY.safetensors`;
- bytes: **6,776,916**;
- SHA-256: `e748b650d19e648fac0854228a40df1b951f8aab474737c0087f8c4bb34ee2ce`;
- keccak256: `0x9118b154f8995279eb5ea3008388d6ec9ecb54f2493a402878698ce10e08867d`;
- foundation: `modernbert-base-lora16-v1`;
- tokenizer: released Telegraph node hash
  `67bc76f8b9386efba1a761c1c8e5ad439fd0eaf1c2826e9dd1a205c7af4dc456`.

Runtime validation:
- adapterbuild Stage 1: **PASS**;
- foundation load: **PASS**;
- repeat deterministic scoring: **PASS**;
- score bits: `0x3e570bd9` on both runs.

Final validated local archive:
- `SENSOR_TELEMETRY_VERIFY-validated.zip`;
- SHA-256:
  `6b08b4029c30414243c89cc50a2a5e82242f34b906deb98f36ca1dd31d8d89d7`.

Compatibility/tooling findings:
- current Hugging Face and released Telegraph tokenizer files serialize
  differently, but all 128 rendered training texts had identical token IDs;
- evaluator-kit commit `1ed063e` has a post-PASS `pkg` NameError in the command
  hint;
- its offline class catalog omits the live `SENSOR_TELEMETRY_VERIFY` family;
  adapter validation used the unchanged node parser with a temporary one-line
  class synchronization matching the live judgment classification.

Post-validation live status (`2026-11-24T15:40:26.468Z`):
- Evaluation Pool rows eligible: **354**;
- submitters: **3**;
- eligible submitters: **3**;
- live minimum submitters: **3**;
- active snapshot submitters: **3**;
- activation epoch: **40**;
- current epoch: **50**;
- scorer remains `GENERIC` / `generic_fallback: true`.

This proves Latch's previously admitted 40-row contribution entered the active
eligible snapshot. Do not claim adapter registration or canonical promotion yet.

Exact next step:
**Inspect the live adapter competition/registration route and immutable package
hosting requirements, then present the exact on-chain action, wallet/fee and
hidden-evaluation implications before requesting user confirmation to proceed.**


---

# Stage 10 registration-readiness checkpoint — FREE LOCAL RUNNER SELECTED

Date: 2026-11-24

The current live adapter route was inspected against the official adapter kit,
current Telegraph documentation, the live node, and the Sepolia Diamond.

Three-track state:
- Apps & Agents: **functional path complete** — live paid recovery and receipt
  evidence already exist;
- Miners / Providers: **complete and live** — miner `7317701`
  (`latch-telemetry`) is healthy and compatible for
  `SENSOR_TELEMETRY_VERIFY_GENERAL`;
- Evaluators: training, export, runtime validation, and Evaluation Pool
  activation are complete; public runner, registration, and hidden competition
  remain.

Registration target:
- family/prefix: `SENSOR_TELEMETRY_VERIFY`;
- class: `judgment`;
- current family champion: none;
- current resolved scorer: `GENERIC` fallback;
- package keccak256:
  `0x9118b154f8995279eb5ea3008388d6ec9ecb54f2493a402878698ce10e08867d`.

Live Sepolia state observed on 2026-11-24:
- Diamond: `0x72a70e949362670Bf8bceAd24eFC5b8f950aa08b`;
- test USDC: `0xcc194e1a843B658526D0D5C431f670028582Ae17`;
- `machinaToken()`: zero address;
- live adapter bond from `entityBonds()`: `100000` test-USDC base units
  (`$0.10`), despite a stale `$5` example in current documentation.

Re-read every value immediately before registration. No wallet transaction has
been sent and no adapter has been registered.

Hosting decision:
- use the official `adapterexec` locally;
- expose it through the user's existing free ngrok account and stable dev
  domain;
- host the package separately at an immutable, commit-pinned public URL;
- keep the laptop awake and online until the candidate becomes `active` or
  `rejected`.

The free ngrok route was smoke-tested with a validator-like Go HTTP user agent;
the request reached the local origin rather than the browser interstitial.

After an adapter becomes active, normal scoring runs on the validators' locally
loaded foundation and package, not through the author's laptop. The immutable
package URL should remain available, and the project must not promise that the
network can never request future revalidation. Temporary local hosting is
therefore acceptable for the competition window, not the preferred long-term
production posture.

Local runner assets:
- package extracted to
  `/home/ali/.local/share/latch-evaluator/package/SENSOR_TELEMETRY_VERIFY.safetensors`;
- package SHA-256 verified as
  `e748b650d19e648fac0854228a40df1b951f8aab474737c0087f8c4bb34ee2ce`;
- foundation ONNX download is resumable but incomplete at
  `/home/ali/.local/share/latch-evaluator/foundation/foundation_lora_fp32.onnx`;
- expected ONNX size: `599117769` bytes;
- expected ONNX SHA-256:
  `0a49b325304bb4cf292e683929689d0457966be264f60bfc94d0072b614bf8e6`.

Compact resume artifact:
`.thoughts/handoffs/2026-11-24-stage10-evaluator-registration.md`

Exact next task:
**Finish and verify the official foundation download, start the pinned local
`adapterexec`, expose it through ngrok, and pass a public batch preflight. Do
not register until that preflight passes and the user explicitly confirms the
final wallet transactions.**

---

# Stage 10 evaluator registration submitted — PENDING NETWORK ACTIVATION

Date: 2026-11-24

The official foundation and engine downloads completed and independently
matched their published SHA-256 hashes. The pinned `adapterexec` loaded the
Latch package with the expected foundation, adapter, and tokenizer identities.
The prepared two-item batch passed twice locally and twice through the public
ngrok HTTPS runner with byte-identical responses and score bits `0x3e570bd9`.

After explicit user confirmation, the dedicated Latch Sepolia wallet approved
exactly `100000` test-USDC base units and registered the adapter:

- registration ID: `235`;
- intent prefix: `SENSOR_TELEMETRY_VERIFY`;
- package keccak256:
  `0x9118b154f8995279eb5ea3008388d6ec9ecb54f2493a402878698ce10e08867d`;
- approval transaction:
  `0x06480f016b5b266f8fb80857516758de4aa9b26e9360d545de4302ab910ed6fb`;
- registration transaction:
  `0x69c0f7b7d7e94633addb88e74e1fd3b7089e2dad674ba15f9b363d05acdbfe0d`;
- registration block: `12204737`;
- bond pulled: `100000` base units (`0.10` test USDC);
- post-registration wallet test-USDC balance: `800000` base units;
- post-registration allowance: `0`.

Current activation state at the checkpoint: the transaction is confirmed
on-chain, but the dev node's `/api/wasm` index has not yet exposed registration
`235`. No validator batch has reached the runner and no rejection is present.
The network reports the next three-hour epoch at
`2026-11-24T22:25:29Z`; the official pipeline may wait for that confirmed epoch
before the remote check.

The laptop currently runs four transient user services:

- `latch-adapterexec.service` — official evaluator executor;
- `latch-ngrok.service` — public TLS tunnel;
- `latch-evaluator-monitor.service` — polls registration `235` once per minute;
- `latch-evaluator-awake.service` — blocks idle sleep during validation.

Keep the laptop powered, online, and awake until registration `235` becomes
`active` or `rejected`. Do not claim canonical evaluator activation while it is
pending. Once terminal, preserve the node status, score/rejection reason, and
runner logs, then update `npm run stage10:status`.

---

# Stage 10 registration 235 rejected — REMOTE BATCH DEADLINE

Date: 2026-11-25

Registration `235` reached the remote executor three times. The executor was
reachable and scored the validator's 30-item batch, but each attempt ran into an
approximately five-minute request deadline at the final items:

- attempt 1: `2026-11-25 01:11:31`–`01:16:05` local time; items 27–29 were
  cancelled;
- attempt 2: `2026-11-25 02:11:16`–`02:16:06` local time; item 29 was
  cancelled;
- attempt 3: `2026-11-25 03:11:16`–`03:16:05` local time; item 29 was
  cancelled.

The live registry terminal state is:

- activation status: `rejected`;
- stage: `rejected`;
- rejection reason: `gave up after 3 failed evaluation attempts: remote
  executor unreachable: remote executor: temporary failure (status 503)`;
- updated at: `2026-11-25T02:16:05Z`;
- champion: none;
- evaluation score: not produced.

This evidence shows a transport/runtime deadline failure, not an adapter
identity mismatch, download/hash failure, Stage 1 failure, or hidden-score
loss. The repeated 30-item workloads were deterministic, but the laptop needed
almost exactly the entire five-minute request window.

Post-rejection wallet state:

- wallet test USDC: `800000` base units (`0.8`);
- allowance: `0`;
- the `0.1` test-USDC bond was not automatically returned at rejection.

The executor, ngrok tunnel, monitor, and sleep inhibitor were stopped after the
terminal rejection to release local resources. Do not register again or send a
deregistration transaction until the official duplicate-hash and bond-recovery
path is re-checked. Before any retry, solve the remote batch deadline with a
runner that can reliably finish the same 30-item batch well below five minutes,
then repeat local and public preflight.

---

# Stage 10 Codespaces recovery — LOCAL BENCHMARK PASS

Date: 2026-11-25

The GitHub Codespace `congenial-memory-69wj5g6vp4jq345jx` was changed from the
default 2-core/8-GB machine to `standardLinux32gb` (4 cores, 16 GB RAM, 32 GB
storage). The VM itself reported 4 CPUs and 15 GiB usable RAM. No repository
file was changed in the Codespace; the official executor and verified public
artifacts were staged under `/home/codespace/.local/share/latch-evaluator`.

The official `adapterexec` was built from pinned adapter-kit commit
`1ed063e2f0066cfaf0e124d66ec6a17b7a6121fd`. Foundation, engine and adapter
hashes all matched the recorded release/package hashes.

A 30-item benchmark used the exact token-length sequence observed in the three
failed validator requests. Its synthetic public token content preserves the
deadline-critical compute shape without attempting to recover hidden material.

- run 1: **219.120 seconds**, 30/30 results, zero errors;
- run 2: **214.875 seconds**, 30/30 results, zero errors;
- identity echoes matched on both runs;
- run 2 score bits exactly matched run 1;
- worst margin below five minutes: **80.880 seconds**;
- both runs passed the preferred under-four-minute gate.

Recovery research against current official Telegraph docs and the live Sepolia
Diamond established:

- registration `235` belongs to evaluator address
  `0x95dc03c1f3937341aea4943fc5376085fdffbeba`;
- current adapter bond: `100000` test-USDC base units;
- deregistration call: `deregisterEntity(uint256,uint8)(235, 2)`;
- a read-only call simulation from the actual owner succeeds;
- deregistration releases the full bond, withdrawable after the two-day delay
  with `withdrawMinerBond()`;
- deregistration frees the slot, so the exact same adapter binary/hash may be
  registered again later with a new registration ID.

No wallet transaction was sent. Registration `235` is still `rejected`, the
owner's allowance is still zero, and the 40 Evaluation Pool rows were not
re-uploaded.

Exact next step:
**After explicit user confirmation, deregister registration `235` from its
actual evaluator owner, preserve the transaction and indexed `deregistered`
state, and read the released-bond amount/unlock time. Before any fresh
registration, expose the Codespace executor through public HTTPS and repeat the
30-item preflight over that public route.**

---

# Stage 10 registration 235 — DEREGISTERED, BOND RELEASED

Date: 2026-11-25

The existing evaluator owner credential was recovered from the user's local
wallet backup and verified against the on-chain registration owner without
printing or relocating the private key. Its local backup already had `0600`
permissions.

After explicit user authorization, the evaluator owner sent exactly one
recovery transaction:

- call: `deregisterEntity(uint256,uint8)(235, 2)`;
- transaction:
  `0xbb8207ffb3fa94f9a41ee76580f91dd2baa9c29b6359efb9834cafe59563fc87`;
- block: `12208175`;
- status: success;
- gas used: `377389`.

The Diamond immediately reported:

- released bond: `100000` test-USDC base units (`0.10`);
- unlock timestamp: `2026-11-27T07:44:48Z`;
- wallet test-USDC balance before withdrawal: `800000` base units.

The Telegraph node indexed the transaction at `2026-11-25T07:55:15Z`:

- registration ID: `235`;
- activation status: `deregistered`;
- stage: `deactivated`;
- champion: false;
- score: none.

The exact package hash slot is now freed under the documented registration
rules. No withdrawal, token approval, package mutation, Evaluation Pool upload
or re-registration occurred.

Post-recovery live Stage 10 status:

- scorer: `GENERIC` fallback;
- canonical telemetry evaluator: none;
- eligible Evaluation Pool rows: `354`;
- eligible submitters: `3` (minimum `3`);
- current epoch: `53`.

Exact next step:
**Expose the verified 4-core/16-GB Codespace executor through public HTTPS,
repeat the exact 30-item preflight over that public route, and prove the
Codespace can remain awake throughout validation. Do not re-register until the
public preflight passes and the user explicitly confirms the fresh approval and
registration transactions.**

---

# Stage 10 Codespaces recovery — PUBLIC HTTPS BENCHMARK PASS

Date: 2026-11-25

The native GitHub Codespaces public-port proxy was rejected for the evaluator
runner after a realistic 30-item request was cut at approximately 100 seconds.
The executor itself continued correctly, but that proxy could not carry a
single three-to-four-minute validator request.

A replacement Codespace was therefore created without deleting the original:

- name: `latch-evaluator-runner-7vwg59q7xvq93pwpw`;
- machine: `standardLinux32gb` (4 cores, 16 GB RAM, 32 GB storage);
- configured idle timeout: 240 minutes;
- the original Codespace was stopped after the benchmark fixture was checked;
- no repository checkout file was modified in either Codespace.

The ngrok credential is available only as a GitHub Codespaces secret. It was
never printed, placed in the repository, copied to a command argument, or
written into the runner assets. The official ngrok agent exposes the executor
through the account's existing stable HTTPS development domain.

The new runner independently downloaded and verified the pinned public
artifacts, built `adapterexec` from commit
`1ed063e2f0066cfaf0e124d66ec6a17b7a6121fd`, and loaded the expected foundation,
adapter and tokenizer identities.

The public ngrok benchmark used one 30-item POST with the exact observed token
length profile and synthetic valid token IDs:

- HTTP status: `200`;
- elapsed: **213.142 seconds**;
- results: `30/30` numeric scores;
- errors: `0`;
- identity echoes: foundation, adapter and tokenizer all matched;
- response SHA-256:
  `d3ff00c185726df8cd703acf8fb783c76d2de32604a9016f9327e114702341a9`;
- margin below the observed five-minute validator deadline: **86.858 seconds**.

This removes the compute and public-transport blockers that caused registration
`235` to fail. No withdrawal, approval, package mutation, Evaluation Pool
upload or re-registration occurred.

Exact next step:
**Re-read the live bond, balance, allowance, registration state, scorer and
current epoch. If they remain valid, present the exact fresh approval and
registration calls for explicit user confirmation. Keep the proven Codespace
runner online throughout seed-epoch selection and remote validation.**

---

# Stage 10 exact-hash retry blocked — ALLOWANCE REVOKED

Date: 2026-11-25

After explicit user authorization, the evaluator owner approved exactly
`100000` test-USDC base units for a fresh registration:

- approval transaction:
  `0x0656696dbab583f13f30cc25040297bcb84b8d92805118b9f105601bdd75b879`;
- block: `12208514`;
- status: success;
- gas used: `127802`.

Before broadcasting `registerWasm`, the exact call was simulated against the
live Diamond. It reverted with:

`IntentRegistryFacet: duplicate wasm hash`

No registration transaction was sent and no new bond was taken. This live
contract result contradicts the current official documentation statement that
deregistering frees the exact binary/hash for registration by the same author.
Registration `235` remains deregistered and its released `100000`-unit bond
remains preserved for withdrawal at `2026-11-27T07:44:48Z`.

The temporary token allowance was immediately removed:

- revocation transaction:
  `0xc81b81c86b0654eafb36ebd35f73fee063db28a58bd9098b592d98c429a05803`;
- block: `12208526`;
- status: success;
- gas used: `23877`;
- final allowance: `0`;
- final wallet test-USDC balance: `800000` base units.

The pinned official package parser provides a safe retry mechanism. `lora-v1`
metadata explicitly permits ignored `x-*` extension keys. A new immutable
package can therefore add an `x-retry-of` provenance field while preserving
every tensor and every scoring-relevant field. This creates a fresh package
hash without retraining or changing evaluator behavior. The resulting package
must still pass the official parser, Stage 1, repeated bit-identical scoring,
local 30-item benchmark and public HTTPS 30-item benchmark before registration.

Exact next step:
**Obtain explicit user approval to create a byte-distinct, behavior-identical
package with one allowed `x-retry-of` metadata extension. Validate and host it
immutably, update the Codespace executor to that exact package, and repeat all
identity and public benchmark gates before requesting registration approval.**

---

# Stage 10 retry-safe evaluator package — VALIDATED AND HOSTED

Date: 2026-11-25

After explicit user approval, a byte-distinct retry package was created from
the validated v1 adapter. The only semantic addition is the parser-supported,
scoring-ignored metadata field:

`x-retry-of=keccak256:0x9118b154f8995279eb5ea3008388d6ec9ecb54f2493a402878698ce10e08867d`

Every tensor byte and every scoring-relevant runtime field remains unchanged.
The v2 package identities are:

- SHA-256: `11b2709c75498ff713d0f7cce91a5a9ee493f6b23df6ffc9b6bc9124f5a93677`;
- Keccak-256: `0xe5e1a494f59653f008348e61cc3513812b17fa5bf1dd10643bc222321b277bec`;
- bytes: `6777004`;
- tensor-data SHA-256: `939118c354f9b91dc36b38ce201d710b685b012cf0360ce647eada6f1963bd6f`;
- artifact branch: `artifacts/evaluator-package-v2`;
- immutable artifact commit: `f03e75a1144f887f898bfd2fb8e9518b995410be`.

The package loaded successfully in the official `adapterexec` built from
adapter-kit commit `1ed063e2f0066cfaf0e124d66ec6a17b7a6121fd`. A one-item comparison returned
the same score bits as v1 (`1063466350`). The exact 30-item validator-shaped
fixture then passed both execution paths:

- Codespace-local: HTTP `200`, **229.127485 seconds**, 30/30 numeric results,
  zero errors;
- public ngrok HTTPS: HTTP `200`, **222.132252 seconds**, 30/30 numeric results,
  zero errors;
- all 30 score bits matched v1 in both runs;
- response SHA-256 for both deterministic responses:
  `f6fb7ced9e343b5d7262504a9813e0b6af1932cec5849152b5a6ce1bb21c3113`.

The immutable GitHub raw artifact was downloaded independently inside the
Codespace. It was exactly `6777004` bytes, matched the published SHA-256 and was
byte-identical to the package serving the successful public benchmark. The
4-core/16-GB Codespace executor and stable ngrok route remain on v2. No wallet
transaction, token approval, evaluator registration or Evaluation Pool upload
occurred during this package recovery.

Exact next step:
**Refresh the live bond, wallet balance and allowance, scorer, epoch and
registration inputs. Simulate `registerWasm` with the new package hash and
immutable commit-pinned URL. If the fresh hash clears the duplicate check,
request explicit user approval for the exact test-USDC approval and evaluator
registration transactions. Keep the Codespace executor and ngrok route awake
through the complete validator window.**

## Fresh-hash registration preflight — PASS

The live state was refreshed immediately after package publication:

- adapter bond: `100000` test-USDC base units;
- evaluator-wallet balance: `800000` base units;
- live Diamond allowance: `0`;
- released prior bond: `100000`, unlock timestamp `1795765488`;
- current epoch: `54`;
- telemetry canonical: none; scorer remains the `GENERIC` judgment fallback;
- Evaluation Pool: `354` eligible rows and `3/3` eligible submitters.

Because a live `eth_call` cannot pass the bond transfer with allowance zero, an
ephemeral Anvil fork of current Sepolia impersonated the evaluator owner. Only
inside that disposable fork, it approved `100000` and simulated the exact v2
registration arguments: fresh package hash, commit-pinned raw URL,
`SENSOR_TELEMETRY_VERIFY`, the existing owner as payout address, and the stable
ngrok runnable URL. `registerWasm` returned prospective registration ID `243`.
This proves the fresh hash clears the duplicate-hash guard and all current
on-chain argument checks. The fork was stopped afterward.

No live approval or registration transaction was sent; live allowance remains
zero. The next action requires explicit user approval for the exact live
test-USDC approval and `registerWasm` transactions.

## Evaluator registration 243 — SUBMITTED, AWAITING NODE INDEXING

After explicit user approval, the live preconditions were checked again: the
owner matched the local protected wallet, the adapter bond remained `100000`,
the allowance was zero, and the v2 Codespace executor and ngrok tunnel were
healthy.

The exact `100000`-unit test-USDC approval succeeded:

- transaction: `0x8ce75d6cf470c0c9629f867c0112b170d15ad0cb19ad8dda8708521c7ebc4858`;
- block: `12208871`;
- gas used: `127802`.

With that live allowance, the exact `registerWasm` dry call returned `243`.
The identical call was then submitted successfully:

- registration ID: `243`;
- transaction: `0xd3af1fde4ed882b12a4182ccc47d04609d4eb4ae0b04d8f2b8d041ee50853931`;
- block: `12208876`;
- gas used: `2326258`;
- package Keccak-256:
  `0xe5e1a494f59653f008348e61cc3513812b17fa5bf1dd10643bc222321b277bec`;
- bond transferred: `100000` test-USDC base units;
- post-registration wallet balance: `700000`;
- post-registration allowance: `0`.

The receipt's `WasmRegistered` event records ID `243`, the evaluator owner,
`SENSOR_TELEMETRY_VERIFY`, the immutable v2 package URL, the stable ngrok
runnable URL and the expected package hash. At this checkpoint the Telegraph
node has not yet indexed ID `243`; this is the normal immediate post-confirmation
state. The v2 executor and tunnel remain online.

Exact next step:
**Keep the Codespace awake and monitor registration `243` through node indexing,
remote batch validation, package download, Stage 1 and hidden competition.
Preserve every state transition and do not submit another registration or
upload Evaluation Pool rows.**

---

# Stage 10 registration 243 — REJECTED AT PUBLIC QUALITY GATE

Date: 2026-11-25

Epoch `55` supplied the first confirmed post-registration seed. The public
runner accepted and completed the exact validator batch:

- 30 texts / 15 preference pairs;
- HTTP `200`;
- elapsed: **3m49.935s**;
- correct foundation, tokenizer and v2 adapter identities;
- zero transport, ordering or scoring errors.

The adapter ordered only **9/15 pairs correctly (60%)**, below the required
`70%`, so registration `243` was rejected before package download and hidden
competition. This is the first real network quality result for the adapter;
registration `235` never reached this gate because its laptop runner missed the
batch deadline.

Post-rejection research ruled out the Codespace, ngrok, timeout, package hash,
identity echo, response ordering, tokenizer and v2 provenance metadata. The
failure is semantic generalization:

- local validation was `8/9` on a random split of the same templated 64-row
  file, with no separate validation or test file;
- the training corpus used eight scenarios and one simple five-field JSON
  answer shape;
- none of the exact 40 uploaded rows remained unchanged in the final training
  corpus (`35` had changed answers and `5` prompts were absent);
- the live batch included richer USGS, NOAA and signed-printer evidence plus
  only two exact Latch-uploaded rows;
- failed cases included physical plausibility, below-target thermal-band logic,
  a non-numeric value and an unknown unit.

Miner/Provider status was checked separately and remains healthy:

- on-chain registration ID: `6159`;
- Engine provider ID: `7317701`;
- activation: `active`, no rejection or retry;
- direct `/health` and `/telemetry`: HTTP `200` with fresh canonical telemetry;
- pinned Engine route: HTTP `402` with the expected `$0.01` payment offers;
- no new paid request was made.

The remaining work is saved in:

- `.thoughts/plans/2026-11-25-latch-completion.md`;
- `.thoughts/handoffs/2026-11-25-evaluator-rejection-recovery.md`.

Exact next step:
**Preserve the remaining runner evidence, inspect registrations `235` and `243`
for safe bond recovery, and present any wallet transactions for explicit user
approval. Then lock the working Apps and Miner submissions before deciding
whether the one gated Evaluator recovery attempt has enough time and data.**

## Registration 243 evidence preserved — RUNNER STOPPED

The public qualification evidence is now preserved without committing other
contributors' full row content:

- `evidence/stage10-evaluator/registration-243-validator-summary.json`;
- `evidence/stage10-evaluator/registration-243-adapterexec.txt`.

The summary records all 30 token lengths and score bits, per-pair outcome and
margin, request identity/input root, runtime and terminal status. The
4-core/16-GB Codespace was then stopped, not deleted; registration `243` is
already terminal and no longer needs a public runner.

Live recovery state:

- wallet test-USDC: `700000`;
- Diamond allowance: `0`;
- released amount from deregistered registration `235`: `100000`;
- current unlock: `2026-11-27T07:44:48Z`;
- registration `243`: rejected, not yet deregistered.

An ephemeral current-Sepolia fork proved that
`deregisterEntity(uint256,uint8)(243, 2)` succeeds and adds the second bond to
the existing release, producing `200000` released units. The contract uses one
release timestamp per owner, so deregistration resets the combined amount's
unlock to two days after that transaction. A live read-only simulation of the
same call also succeeds. No wallet transaction was sent.

Exact next step:
**Request explicit user approval for `deregisterEntity(243, 2)`. If approved,
send it from the evaluator owner, preserve the receipt and exact combined unlock
time, then proceed to Phase 2 in
`.thoughts/plans/2026-11-25-latch-completion.md`.**

## Registration 243 deregistered — BONDS CONSOLIDATED

After explicit user approval, the evaluator owner sent exactly one recovery
transaction:

- call: `deregisterEntity(uint256,uint8)(243, 2)`;
- transaction:
  `0xe2bf31df869d689341870eb94434f357c4607fefa1a4fb4c60d555f482769ea3`;
- block: `12210502` at `2026-11-25T15:48:12Z`;
- status: success with two confirmations observed;
- gas used: `181549`.

The live Diamond state at block `12210512` reports:

- combined released bond: `200000` test-USDC base units (`0.20`);
- shared unlock timestamp: `1795794492` = `2026-11-27T15:48:12Z`;
- evaluator-wallet test-USDC balance: `700000`;
- Diamond allowance: `0`.

The transaction emitted the release timestamp exactly two days after its block
timestamp. No withdrawal, approval, registration, package mutation or
Evaluation Pool upload occurred. The first immediate node read still showed the
previous rejected state; the node then indexed registration `243` at
`2026-11-25T15:55:15Z` as `deregistered` / `deactivated`, agreeing with the
chain receipt.
Public recovery evidence is preserved in
`evidence/stage10-evaluator/registration-243-deregistration.json`.

Exact next step:
**Proceed to Phase 2: lock and verify the working Apps & Agents and
Miner/Provider submissions. Withdraw the combined `200000` only after the
unlock and separate explicit approval.**

## Phase 2 submission lock — APPS AND MINER VERIFIED

Date: 2026-11-25

The two qualifying tracks were refreshed without another paid request:

- TypeScript passed;
- 9 test files / 77 tests passed;
- all 7 deterministic fixtures passed;
- Miner registration `6159` remains active, with no rejection or retry;
- public Provider health and fresh canonical telemetry passed;
- public control room health passed;
- unknown sensor refusal: HTTP `404`, `sensor_not_shareable`;
- unsupported metric refusal: HTTP `422`, `metric_not_supported`;
- pinned Engine provider `7317701`: expected unpaid HTTP `402` payment
  challenge;
- no wallet write and no new paid request occurred.

The paid autonomous recovery has a public-safe summary at
`evidence/stage7-paid-recovery-summary.json`: missing local telemetry
caused `REBUY`, the pinned Telegraph purchase cost `10000` uUSDC with `42608`
ms recorded latency, the returned canonical telemetry passed the Evidence Gate,
and the controller chose `CONTINUE`.

Submission verification is documented in `docs/SUBMISSION_RUNBOOK.md`; the
machine-readable checkpoint is `evidence/phase2-submission-lock.json`; the
artifact index is `evidence/README.md`. The cold-chain source remains explicitly
labelled as simulated, while Telegraph payment, Provider registration, routing
and receipt evidence are real testnet integrations.

The pre-registration `npm run validate:miner` script now intentionally stops on
an identity collision because `7317701` / `latch-telemetry` is already
registered. This is expected; the live registration and endpoint checks are the
post-registration source of truth.

Exact next step:
**Make the Phase 3 go/no-go decision using only independent, source-separated
material and the remaining time. Do not retrain or register unless every gate
in the completion plan can be met without delaying Apps and Miner submission.**

## Phase 3 evaluator recovery decision — NO-GO

Date: 2026-11-25

The one permitted Evaluator recovery attempt will not proceed for this
submission. The current repository has 64 templated pairs across eight
synthetic scenarios, but no source-separated split, no independent 40–60-pair
final test, no category-level independent results and no multi-seed stability
evidence. The captured public diagnostic remains `9/15`, below the plan's
required `12/15` gate.

Starting GPU retraining from this state would be another blind attempt and
could delay the working Apps and Miner tracks. Registration `243` remains
deregistered, the 40 Evaluation Pool rows will not be uploaded again, and no
new adapter will be registered for this submission. The rejected adapter and
corpus remain useful future research evidence.

Exact next step:
**Execute Phase 4 for Apps & Agents and Miner/Provider only: re-check the live
rules and submission surfaces, complete independent testing and demo evidence,
then prepare the two truthful submissions. Do not claim an Evaluator entry.**

## Phase 4 submission preparation — DRAFTS READY

The official H2 rules were refreshed on 2026-11-25. The deadline remains
December 1, 2026 at 23:59 UTC. Entries must be independently testable and
include project details, a 2–5 minute demo, beginner-friendly run steps, real
evidence, a public summary and showcase/buyer-introduction choices. Apps must
show a genuine autonomous purchase and a meaningful outcome. The submitting
GitHub account must star `telegraphprotocol/bounties`.

Read-only account checks confirmed:

- GitHub account: `Alike001`;
- required bounties-repository star: present;
- Mission 11 progress updates: November 21 and November 24;
- latest public CI on `origin/main`: green.

`docs/H2_SUBMISSION_DRAFTS.md` contains:

- separate Apps & Agents and Miners / Providers submission copy;
- the five required Apps commercial answers;
- exact evidence and limitation language;
- a no-spend 3.5-minute demo script;
- a third truthful Mission 11 progress-update draft;
- the remaining submission checklist.

After explicit authorization, the public-safe submission checkpoint and the
previous nine evaluator-recovery commits were pushed to `main` at commit
`c583f490bbb849882d0e33bd0a54f5872dc5ec1e`. GitHub CI passed. The third
Mission 11 progress update was posted and recorded by the bounty bot:

- update:
  `https://github.com/telegraphprotocol/bounties/issues/199#issuecomment-7167840974`;
- bot receipt:
  `https://github.com/telegraphprotocol/bounties/issues/199#issuecomment-7167849298`.

No demo upload or H2 form submission was made. A genuine independent developer
test is still missing and must not be fabricated.

Exact next step:
**Arrange one genuine independent test and record the 2–5 minute demo. Then add
the contact and permission choices and submit Apps and Miner through the H2
website.**

## Virtuals commercial extension foundation — IMPLEMENTED LOCALLY

Date: 2026-11-25

Following the administrator's recommendation to reuse completed work for a
priority commercial opportunity, Latch selected **#07 — Virtuals: Telegraph
Intelligence Marketplace for ACP** as the strongest adjacent use case. The
administrator confirmed it is available and told Latch to proceed. This
does not change Mission 11 Route 2 or create a separate product.

The repository now contains:

- `integrations/virtuals-acp/src/contract.ts` for strict ACP requirements,
  canonical Telegraph request conversion and fail-closed deliverables;
- `integrations/virtuals-acp/src/acp-cli.ts` for the maintained Virtuals CLI
  testnet surface, pinned to `@virtuals-protocol/acp-cli@1.0.40`;
- an independent Evidence Gate replay that requires an accepted `CONTINUE`
  decision and real Provider, signal, positive payment and receipt fields;
- separate Virtuals Base Sepolia and Telegraph Ethereum Sepolia labels;
- mandatory ACP funding transaction evidence plus job value, Telegraph
  intelligence cost and projected-margin fields;
- a read-only preflight command at `npm run virtuals:preflight`;
- 13 focused tests and integration documentation.

`npm run verify:independent` passes TypeScript, 11 test files / 90 tests and all
7 deterministic fixtures. No new package dependency was added.

No Virtuals OAuth, agent identity, signer, offering, funded job, ACP settlement
or new Telegraph payment has been authorized or created. The integration may be
described as implemented locally, but the commercial use case must not be
claimed complete until the two payment layers and completed job are preserved.

Community drafts are in `docs/COMMUNITY_POSTS.md`. Independent testing remains
open at GitHub issue `#17`.

Exact next step:
**Recruit one genuine independent tester, then complete user-controlled
Virtuals sandbox OAuth and
restricted buyer/provider agent setup. Do not fund an ACP job or make another
Telegraph purchase without separate explicit authorization.**

### Administrator refinement for #07

The administrator asked Latch to demonstrate agent discovery across Telegraph
specialist intelligence using the same integration and noted that the approach
could potentially cover #08 and #09. The ordered priority is explicit: first
complete one funded #07 ACP job with a Telegraph purchase, independent
verification, final deliverable and released payment; only then generalize to
additional intelligence capabilities. Official setup references supplied were
EconomyOS Quickstart, `Virtual-Protocol/acp-python` and
`Virtual-Protocol/acp-cli`.

### Virtuals ACP sandbox correction — REGISTRATION REQUIRED

Date: 2026-11-26

The initial `IS_TESTNET=true` CLI split-auth request generated an
`app-dev.virtuals.io` URL. The browser and an independent HTTP header check both
returned `401` / `WWW-Authenticate: Basic realm="Login"`; CLI completion stayed
`pending`. No authentication, agent, signer, offering, funding or transaction
was created.

The Telegraph administrator clarified that ACP sandbox testing is separate from
the CLI testnet environment. The approved path is direct pre-graduated agent
registration at `https://app.virtuals.io/acp/join`, following the Virtuals
DevRel ACP Tech Playbook and Python self-evaluation example. Create two agents:
one buyer and the real Latch seller. Then create the smart wallet, whitelist a
dedicated developer wallet, and verify both registrations before funding.

The first offering should be `$0.01`. Telegraph remains on Ethereum Sepolia
testnet. Do not expose the whitelisted wallet private key, and do not fund either
agent or make a Telegraph purchase without explicit authorization.

Exact next step:
**Register the Latch seller and sandbox buyer through the ACP join page. Record
only their public wallet addresses and entity IDs. Stop before funding.**

### Virtuals ACP buyer and seller — REGISTERED

Date: 2026-11-26

The current EconomyOS path `https://app.virtuals.io/os` successfully created two
pre-token agent identities after the administrator's older `/acp/join` route
returned the platform's Page Not Found screen:

- seller `Latch Intelligence`:
  `01a21771-a5b1-7f9f-94d2-36fafa5b4af1`, EVM wallet
  `0xb72c491988e3abd48537f8f80816f131a22441e3`;
- buyer `Latch Buyer`:
  `01a21776-2325-7f34-9956-5881ec3711d7`, EVM wallet
  `0x7788f8bbb016cf1872723fee5ae20fb6478cf186`.

Each agent received a separate new embedded wallet and agent email. The seller
ACP page had no offerings. At capture, both wallet balances were `$0.00`; no
agent token, card, signer, deposit, offering, job or transaction existed. The
full wallet addresses and any secret material were not copied into the
repository.

Exact next step:
**Open the seller's ACP page and define the `$0.01` Verified Telegraph
Intelligence offering. Review its requirement and deliverable schema before
creating it. Do not fund either agent yet.**

### Virtuals ACP telemetry offering — CREATED

Date: 2026-11-26

The `Latch Intelligence` seller now exposes one pre-graduated ACP offering:

- name: `verifiedTelemetry`;
- price: fixed `$0.01`;
- SLA: `10min`;
- required buyer fields: `sensor`, `metric`, `accepted_units`,
  `max_age_seconds`, `plausible_min`, `plausible_max`,
  `require_integrity`;
- deliverable: HTTPS JSON evidence result;
- sample request: `cold-zone-b-temp` temperature policy;
- sample deliverable: the public-safe, preserved real Telegraph Sepolia paid
  recovery summary.

The ACP UI confirmed `Offering created`. Seller and buyer balances remain zero;
no signer, deposit, job, ACP escrow or additional Telegraph purchase occurred.

Exact next step:
**Link the authenticated Virtuals account to the current CLI in its standard
ACP environment, list the two pre-graduated agents read-only, and then decide
the signer setup. Do not fund or transact.**

### Virtuals ACP standard account link — COMPLETE

Date: 2026-11-26

The user approved the standard `app.virtuals.io` split OAuth link. CLI
`configure complete` returned `authenticated`; the account/login wallet is
`0x8032408b5c90dc111ba55acb0524b1ae480603e4`. This is not either embedded
agent wallet.

Read-only `acp agent list --json` returned exactly the Latch buyer and seller,
their full public wallet addresses and the `verifiedTelemetry` offering. Both
agents currently have empty `chains` arrays, zero known balances, no console
runtime, and no public-market graduation. No signer, funding, job or transaction
was created.

The CLI response is authoritative and corrected a seller UUID transcription
error from an earlier screenshot. Use
`01a21771-a5b1-7f9f-94d2-36fafa5b4af1` going forward.

Exact next step:
**Resolve the official pre-graduated self-evaluation signer/runtime path before
adding keys. Then use ACP-only/restricted authority and fund only the buyer by
the approved minimal amount.**

The administrator-linked `examples/acp_base/self_evaluation` directory is no
longer present on the current `acp-python` main branch. Git history shows it was
removed in December 2025. Its last version used one whitelisted EOA private key
with buyer and seller entity IDs, while the current registered identities use
embedded wallets and expose no chain registration yet. Treat the old example as
historical guidance only until Virtuals confirms the supported pre-graduated
signer flow. Do not add a key or deposit funds based on the deleted example.

### Reliability hardening and ACP environment correction — COMPLETE

Date: 2026-11-28

The repository ACP executor no longer forces `IS_TESTNET=true` or labels the
registered EconomyOS agents as the separate Virtuals testnet environment. The
contract and CLI preparation now match the actual `verifiedTelemetry` offering
at `$0.01`, label the environment `virtuals_pregraduated`, and require an
explicit positive chain ID for every mutating lifecycle command. The read-only
preflight is account-scoped and cannot fund or transact.

Validation:

- typecheck: passed;
- Vitest: 91/91 passed;
- deterministic fixtures: 7/7 passed;
- public control-room health/page: HTTP 200;
- public Provider health: HTTP 200;
- canonical telemetry: HTTP 200, fresh and integrity verified;
- private sensor request: HTTP 404 `sensor_not_shareable`;
- ACP preflight: exactly the two Latch agents and the `$0.01` offering;
- ACP preflight gate: `safeToFund: false`.

The current CLI help documents `acp agent add-signer --policy restricted` as
the platform-managed ACP-transaction-only policy. Creating that signer opens an
owner-approval flow and writes a local signer key, so it remains unexecuted.
No signer, ACP funding, ACP job, Telegraph purchase or wallet transaction was
created during this milestone.

Exact next step:
**After explicit user approval, start the seller restricted-signer flow with
`--no-wait`, have the owner approve it in Virtuals, verify the persisted signer
policy, then repeat for the buyer. Stop again before funding.**

### Seller dashboard signer checkpoint — USER REPORTED KEY SAVED

Date: 2026-11-28

The user opened the `Latch Intelligence` dashboard's Add Signer modal; the
screenshots showed `Virtuals-only` selected, and the user reported that the
seller private key was saved. Final signer policy is not independently verified.
The secret was not shared in chat or stored in this repository. The CLI's
`add-signer --agent-id` and `signer-policy` read paths failed with `fetch
failed`; account-scoped `agent list` still succeeded. Therefore the dashboard
signer entry and its policy have not yet been independently confirmed through
the CLI.

The maintained `acp-node-v2` documentation identifies dashboard signer keys as
base64 PKCS#8 P-256 Privy authorization keys, distinct from EOA private keys.
Its current buyer/seller examples use Base chain `8453` and USDC. Treat the
pre-graduated marketplace status separately from settlement network: the first
funded ACP job may involve real Base USDC even though Telegraph purchases are
on Sepolia testnet. Confirm chain, token, amount and funding source before any
deposit or job transaction. The buyer signer is not yet recorded.

Follow-up screenshot at 2026-11-28 21:58 local showed the seller Wallet Signers
panel still saying `No keys yet`. Saving the generated private key did not
complete registration. Do not treat the seller signer as active or proceed to
buyer funding. Complete the dashboard Add Signer confirmation and any wallet
approval, then verify that the seller signer appears with the intended policy.
If the dashboard generates a different key on retry, save that new key and do
not use the earlier unregistered one for runtime setup.

At 2026-11-28 22:02 local, a new dashboard screenshot confirmed one seller
signer labeled `Latch Seller Runti…` under `Latch Intelligence`, with the EVM
policy badge `VIRTUALS-ONLY`. The seller wallet balance remained `$0.00`.
The same card displayed `SOL SET POLICY`; Solana policy setup is outside the
planned EVM ACP job. The seller key itself was not shared. Buyer signer setup
and funding are still outstanding.

At 2026-11-28 22:05 local, a dashboard screenshot confirmed one `Latch Buyer
Runtime` signer under `Latch Buyer` with the EVM `VIRTUALS-ONLY` policy. Its
wallet balance was `$0.00`. Both agent signer registrations are visible in the
dashboard; neither wallet has been funded, and no ACP job has been created.
The buyer private key was not shared. Before runtime setup, confirm that the
user saved it securely; do not request either key through chat.

The user subsequently confirmed that the buyer key was saved securely. The
current CLI `chain list` returned `environment: mainnet`, with Base chain
`8453`, Robinhood Chain `4663`, Arc `5042` and Solana `501`. CLI marketplace
discovery returned `NO_SIGNER` because dashboard-generated signer keys are not
in the CLI's local keystore. Use the maintained Node SDK's Privy adapter for
the dashboard P-256 keys. No signer secret was given to the assistant, and no
wallet was funded or job created.

The offline funded-job executor was added under
`integrations/virtuals-acp/src/funded-job.ts`. It validates the funded ACP
context and seller capability before any paid acquirer call, refuses requested
integrity proof absent from the canonical Telegraph response, then checks the
returned telemetry and builds a two-payment-layer deliverable for an injected
HTTPS publisher. Validation passed: 94/94 tests, typecheck and 7/7 fixtures.
At that checkpoint, this was not yet a running ACP agent. The maintained Node
SDK event listener, durable HTTPS publication, replay protection and local
secret loading were still required. The first `$0.01` offering has zero
projected gross margin against a `$0.01` Telegraph purchase.

### ACP buyer and seller runtime implementation — LOCAL VERIFICATION IN PROGRESS

Date: 2026-11-28

The user confirmed the buyer dashboard signer private key was saved outside the
repository. Both seller and buyer dashboard signers are registered with EVM
`VIRTUALS-ONLY`; both embedded wallets still show `$0.00`. There is no ACP job,
ACP funding transaction or new Telegraph purchase.

The local ACP extension now has seller and buyer Node SDK entry points,
Base `JobFunded` log lookup for a real transaction hash, a mode-600 local replay
journal, a durable unlisted GitHub Gist publisher, and a buyer-side Evidence
Gate replay. The seller refuses unsupported/integrity-dependent requests,
verifies onchain Base funding before a paid Telegraph ask, and resumes only
published work without repurchasing. The buyer restricts job terms to the
registered `$0.01` offering, claims its funding attempt locally before
calling `fund()`, and checks the deliverable before completion. Both runtime
scripts require `LATCH_ACP_LIVE_JOB=1` and `LATCH_LIVE_PAID=1` and read keys
only from user-owned mode-600 files outside the repository.
The existing local `gh` login was checked read-only; it has `gist` scope, so
the seller can use the keyring-backed CLI token without asking the user to
create or paste another token. An optional private token file remains supported.

The SDK dependency installation initially hit repeated TLS record-decryption
failures. A clean install of `@virtuals-protocol/acp-node-v2@0.1.15` and
`viem@2.58.8` then succeeded using pnpm with one download at a time. Typecheck
passed, all 100 deterministic tests passed, all 7 fixtures passed, the real SDK
module imported, and both scripts refused a no-flag startup before any network
action. A new read-only `virtuals:auth-check` command is prepared to validate
both locally saved dashboard signers; it cannot run until the user provides
paths to private key files outside the repository. No signed ACP event, funded
job or Telegraph purchase has been tested through the SDK. Do not fund either
ACP wallet or start a live job without separate funding and job authorization.
Detailed operation notes are in
`integrations/virtuals-acp/README.md`.

The user clarified that the original seller and buyer signer keys had been
copied into a Telegram private chat, rather than saved as local private files.
Treat those keys as exposed and replace both dashboard signers before Base
funding. Local helper commands `npm run virtuals:save-seller-key` and
`npm run virtuals:save-buyer-key` now prompt without terminal echo, validate
Virtuals' base64 PKCS#8 P-256 key format, and write mode-600 files under
`~/.config/latch/virtuals-acp/`. After rotating each signer, run the read-only
`npm run virtuals:auth-check`; do not paste key contents into this conversation.

The user reported the seller replacement complete. A new local seller file was
observed at the default path with owner `ali` and mode `600`. On 2026-11-28,
`npm run virtuals:auth-check -- seller` successfully made a fresh remote
`signMessage` call through the installed SDK and resolved `Latch Intelligence`.
That verifies the newly stored seller key works with the registered wallet;
the buyer replacement and buyer signer check are next. No funding or ACP job
was created by this read-only check.

The user then reported the buyer replacement complete. The new local buyer
file was observed at the default path with owner `ali` and mode `600`.
`npm run virtuals:auth-check -- buyer` successfully made a fresh remote
`signMessage` call and resolved `Latch Buyer`. A direct Base mainnet RPC read
showed both embedded wallets at **0 USDC and 0 ETH**. The native Base USDC
contract is `0x833589fCD6eDb6E08f4c7C32D4f71b54bdA02913`; the buyer wallet
is `0x7788f8bbb016cf1872723fee5ae20fb6478cf186`. The CLI's read-only
agent-list preflight still shows the seller's visible `verifiedTelemetry`
offering at a fixed `$0.01` price. Its `safeToFund:false` marker is a static
guard in the preflight script, not evidence that the now-verified signers
failed. The next real-money step is a user-approved Base USDC transfer to the
buyer, followed by one explicitly approved ACP job. No funding, job,
Telegraph payment, Gist publication, or transaction was sent during these
checks. Telegraph remains Sepolia testnet; ACP escrow is Base mainnet.

On 2026-11-30, the owner clarified that they have no Base USDC and had
understood the Virtuals job to be on Sepolia. The earlier request to fund the
buyer was premature. **Pause the funded ACP job and any Base transfer.** The
two registered Virtuals agents and `$0.01` offering are in the standard,
pre-graduated EconomyOS environment, whose funded ACP escrow uses Base
mainnet USDC. The separate Virtuals testnet environment cannot be assumed to
reuse those identities, signers or offering; its previous OAuth attempt failed.
Keep the Mission 11 Apps & Agents and Miner work on the established Telegraph
Sepolia path. Commercial Use Case #07 remains an integration in progress, not
a completed paid ACP demonstration. Do not describe it as funded or settled.
If revisiting #07, first establish a working Virtuals testnet registration and
job path without any real-money transfer, or obtain the owner's informed
authorization for the separate Base mainnet cost. No Base funding, ACP job or
new Telegraph purchase has occurred.

On 2026-11-30, a fresh read-only testnet feasibility check used the maintained
Virtuals CLI with `IS_TESTNET=true`. `acp chain list --json` identified its
separate testnet environment and Base Sepolia chain `84532`. The first OAuth
start failed transiently; the retry issued a testnet sign-in URL on
`app-dev.virtuals.io`. That page returned HTTP **401** with
`WWW-Authenticate: Basic realm="Login"`, and the owner saw a username/password
prompt before the normal Virtuals account sign-in. Do not enter account or
wallet secrets into that gate or attempt to bypass it. The current blocker for
a no-real-money funded ACP job is access to Virtuals' testnet sign-in/agent
registry. Ask Virtuals DevRel or the Telegraph administrator for the supported
public testnet flow or authorized access. Keep the existing standard-environment
identities separate. No testnet agent, job, escrow or new Telegraph payment was
created by this check.

On 2026-11-30, the Mission 11 Apps/Miner demo was recorded as a 3:07 narrated
MP4 with embedded captions at
`/home/ali/Desktop/Latch-Hackathon-Demo-Prepared.mp4`; a separate SRT is at
`/home/ali/Desktop/Latch-Hackathon-Demo.srt`. It shows safe simulation
`CONTINUE`, preserved real Sepolia payment evidence, spend-revoked `HOLD`, the
active Miner and live Provider responses. Recording made no new paid request.
GitHub's evidence page failed during capture, so that portion was replaced
with the same public-safe summary from its raw GitHub URL. The voice is locally
synthetic narration. The opening and closing use a local preview of a factual
landing-page copy fix in commit `53de26e`: no stale `77 / 77` count and no
misleading `INDEPENDENT CHECK` label. The public Render landing page still has
the old wording until the change is deployed. The video has not been uploaded
or published, and local `main` has not been pushed; obtain the owner's approval
before pushing because the session explicitly prohibited an unauthorized push.
Keep the independent-tester request separate from local tests.

Later on 2026-11-30, the owner approved pushing local `main`. Commits through
`6186505` reached `origin/main`; the corrected landing-page copy is live on
Render. The first CI run failed because the new optional Virtuals SDK brought
upstream dependency advisories. Commit `6186505` scoped the blocking audit to
core dependencies, pinned the patched `ws` version in the optional SDK tree,
and documented the remaining upstream ACP advisories. CI passed on that commit;
local typecheck, 100 tests and seven fixtures passed, and `npm run verify:public`
passed all five read-only app/Provider checks after Render finished deploying.
The prepared video matches the deployed landing page. It still needs owner
review and upload to obtain a public submission URL. The independent tester
remains outstanding, and Virtuals #07 has no completed funded job.

After owner feedback on 2026-11-30, the demo narration was rewritten in plain
language and regenerated with a clearer neural voice. The current review copy
is `/home/ali/Desktop/Latch-Hackathon-Demo-Clear-Voice.mp4`, with matching
`/home/ali/Desktop/Latch-Hackathon-Demo-Clear-Voice.srt`. It is 3:07 and keeps
the same authentic controller, public proof and Provider footage. It explicitly
distinguishes the free simulation from the real Sepolia testnet payment. The
owner asked to leave Virtuals out of this video pending the administrator's
reply, so no Virtuals segment was added. The earlier prepared MP4 remains a
draft. The current video is local only and still needs owner review and a
publicly accessible upload for submission.

## 2026-11-30 submission hardening

- Fixed: a paid ask with an unusable body, or a connection dropped after
  signing, used to release its budget reservation and could be paid twice while
  recording $0.
- Added `npm run recover` (any sensor and Providers, dry run by default),
  `npm run wallet:create`, cross-Provider REBUY and the free **Judge any
  response** panel. Live control-room mode is restricted to localhost.
- Six recorded runs are in `evidence/paid-runs/` ($0.06 test USDC).
- Corrected: the 2026-11-22 purchase ran before Stage 8 and enforced a price
  ceiling, not the session spend authority. Earlier text implied otherwise.
- Added the MIT license and a committed lockfile. CI uses `npm ci`.
- Earlier demo videos are superseded: they show the old proof card, and about
  0:23-0:24 of the Clear-Voice copy shows 77/77 tests and an integrity claim.
- Current demo video: https://youtu.be/3nqQF0UCptU (2:36). It replaces
  `Latch-Hackathon-Demo-Final.mp4`.

## 2026-11-30 tester feedback, real Miner sensors, ACP on Base Sepolia

- An outside tester's points are fixed: reason under the live button, "Not
  needed" acquisition, budget and evidence holds separated, compound faults
  shown, payment network clarified and linked, skip link, small text.
- Provider 7317701 code reads NOAA and USGS directly. The registered YAML must
  stay byte-identical. Check that Render has deployed the Provider service.
- Use case #07 ran on Base Sepolia: jobs 490-492 completed, 493-494 rejected.
  No app-dev sign-in was used or bypassed. Keys: `~/.config/latch/acp-testnet`.
- The Telegraph escrow is empty ($0) and needs the faucet before new paid runs.

## 2026-11-30 Miner disqualification and recovery

- `miner-status?miner=latch-telemetry` said disqualified after 404 answers.
  Earlier notes that no ranking existed were wrong.
- Fixed before requalifying: USGS source, 404 instead of 503 when a publisher
  has no reading, and Node's 250 ms connect limit.
- Recovery is `requalifyMiner(6159, "SENSOR_TELEMETRY_VERIFY_GENERAL")` from the
  owner wallet on the Diamond. Do not use the dashboard Edit button: it issues a
  new registration ID. Keep the YAML byte-identical.
- Disclose the eight self-uploaded evaluation rows about our own sensor. Do not
  claim epoch 53 or 76 ranks as independent quality.

## 2026-12-01 use case #28 and Provider naming

- `integrations/nvidia-newton/`: robot missions in Newton, with replay and live
  purchases. Evidence: `evidence/nvidia-missions/`. Escrow left: $0.22.
- Provider deployed at `d6b462e`: accepts common station names. YAML unchanged.
- Miner scores after requalification: epochs 89 (0), 90 (0.0799), 91 (0.0785).
- Remaining: contact and permission fields, one issue update, both official forms.

## 2026-12-02 use case #24 and deadline extension

- Deadline extended by the organizers to **2026-12-03 23:59 UTC**.
- `integrations/gpu-scheduler/`: GPU scheduler buying CAISO prices through
  `GRID_POWER_PRICE_GENERAL`. Plan: `evidence/gpu-scheduler/live/PLAN.md`
  (committed before buying). Five live missions, $0.04. Escrow left: $0.18.
- `createPinnedTelegraphEscrowAcquirer` takes `intent`, `params` and
  `toReading`; defaults keep the sensor Intent unchanged.
- Miner: epoch 99 score 0.0776, rank 7 of 10. Unchanged.

## 2026-12-22 Season II Part 2 — Plan A approved

- Part 2 runs 2026-12-17 to 2027-01-01 23:59 UTC and has no Apps track. Prizes
  go by count of qualified Miners, adapters and pool items. Telegraph MCP
  evidence is required for every track.
- Owner approved Plan A: primary-source Miners for weak-supply intents that
  Cascade needs, then a SENSOR_TELEMETRY_VERIFY adapter (go/no-go), then
  sensor-fault pool material. Full record: `docs/PART2_STRATEGY.md`.
- Supply research: `evidence/part2-research/2026-12-22/`.
- Part 1 entries are unchanged. Do not submit Miner 6159 for Part 2 unless it
  is substantively improved.

## 2026-12-29 Season II Part 2 — status

- **Pool (Track 03):** GRID_POWER_PRICE_GENERAL batch 1 fully uploaded (139 rows,
  wallet `0x95dC…BEba`, `attested`; 5 already `eligible`). Admins never answered
  the `verified` question. Batch 2 (36 GB settlement-period rows) built, not
  uploaded. EU batch 3 waits for Energy-Charts (outage on 2026-12-29).
- **Miner (Track 01):** pivoted from an EU grid Miner (6+ Energy-Charts wrappers
  already exist) to **Latch AU Water Telemetry** for SENSOR_TELEMETRY_VERIFY_GENERAL:
  Victoria DEECA WMIS + Queensland water monitoring, CC BY 4.0; no Australian
  supply among 29 Miners on the intent. Repo https://github.com/Alike001/latch-au-water,
  live https://latch-au-water.onrender.com (Render free plan + GitHub Actions
  keep-alive). **Not yet registered.**
- **MCP evidence:** Telegraph MCP 2.4.4 added to Claude Code (wallet mode).
  `scripts/part2-mcp-evidence.ts` (official MCP SDK client) asked
  SENSOR_TELEMETRY_VERIFY_GENERAL for `QLD 143001C`; routed to
  `asuraproof-iot-sensor` (6945), billed $0.01 (receipt `0xca51…83dc`, epoch 301),
  answered `value 0`, `status ok`, no sources, observed_at = request time.
  Queensland's own reading: 1.607 m at 07:00Z. Evidence in `evidence/part2-mcp/`.

Next: register latch-au-water (owner, Anjoman Earn UI), rerun the MCP script with
`LATCH_MCP_MINER=latch-au-water`, upload pool batch 2/3, `/submit` before
2027-01-01 23:59 UTC.
