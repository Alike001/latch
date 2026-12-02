# Telegraph Season II submission drafts

Deadline verified from the official rules: **2026-12-01 23:59 UTC**.

These are two distinct entries from one coherent system. Submit Apps & Agents
for Mission 11 and Miners / Providers for
`SENSOR_TELEMETRY_VERIFY_GENERAL`. Do not submit an Evaluator entry.

Official form: https://anjoman.ai/dashboard/submit (sign in required)

## Shared project details

- Project: **Latch — trusted signals before machines move**
- Team/contact: X `@IamAlikeX`, Discord `alike_001` (email given privately on the form)
- GitHub account: `Alike001`
- Repository: `https://github.com/Alike001/latch`
- Reviewer app: `https://latch-control-room.onrender.com`
- Provider: `https://latch-telemetry-provider.onrender.com`
- Demo: https://youtu.be/3nqQF0UCptU
- Public updates: https://github.com/telegraphprotocol/bounties/issues/199
  (2026-11-21, 11-24, 11-25, 11-28, 11-30 and 12-01)
- X thread: https://x.com/IamAlikeX/status/2127430088027455896
- X demo post: https://x.com/IamAlikeX/status/2127482642740261193
- Network: Ethereum Sepolia / Telegraph testnet
- Bounties repository star: verified for `Alike001` on 2026-11-25
- Showcase permission: yes
- Buyer introductions: yes

## Entry 1 — Apps & Agents

### Track and mission

- Track: Apps & Agents
- Mission: 11 — Autonomous Systems
- Route: Machines trade telemetry
- App: Latch autonomous telemetry recovery controller
- Intelligence purchased: `SENSOR_TELEMETRY_VERIFY_GENERAL`

### Short public summary

Latch is a software-only recovery layer for autonomous machines operating across
vendors or sites. When required local telemetry is missing or stale, the
controller checks its spending authority, buys replacement telemetry through
Telegraph, validates sensor identity, metric, unit, value, timestamp, freshness
and plausibility, then chooses `CONTINUE`, `REBUY`, `HOLD` or `ESCALATE`.

On 2026-11-30 six recorded runs went through the session spend authority, buying
real NOAA and USGS readings from Providers Latch does not operate. In run 06
Latch paid Provider 302, rejected its undated "10 °C - approximate" answer,
re-bought from Provider 7317615, accepted 9.5 °C at 09:12 UTC (matching NOAA),
and returned CONTINUE for $0.02 test USDC in 13 seconds. Other runs end at HOLD
after an unbilled Provider failure, ESCALATE on a stale reading, and HOLD with
spending revoked. Reviewers can run any sensor, metric and Provider with
`npm run recover`. An earlier run on 2026-11-22 bought from Latch's own Provider
under a price ceiling only.

The cold-chain machine and sensor are clearly labelled simulations. Telegraph
registration, routing, payment, signal and receipt evidence are real testnet
integrations. Latch is operational task-continuation intelligence, not emergency
stop, collision avoidance or certified functional safety.

Try the safe zero-wallet failure lab at
`https://latch-control-room.onrender.com/control-room`, or follow
`docs/SUBMISSION_RUNBOOK.md` locally.

### Five commercial answers

#### 1. Who is it for?

Autonomous fleet operators, warehouse and cold-chain integrators, and service
robots that cross operator or vendor boundaries and occasionally lack a trusted
operational reading. The need occurs whenever a task reaches infrastructure the
controller does not own or directly integrate.

#### 2. What does it improve?

Today an integrator either builds every bilateral sensor integration, pauses for
manual verification, or trusts a plausible response. Latch provides a uniform
paid recovery path with explicit cost, bounded retries and field-level evidence
checks. Observed on testnet: $0.01 and 4-9 seconds per answered ask from Providers
outside this project. No customer-savings claim is made.

#### 3. What does it do today?

It detects missing or invalid telemetry, enforces spend authorization and caps,
makes Telegraph escrow purchases, validates each answer and re-buys from a
different Provider when one fails. Six recorded runs preserve inputs, raw
answers, cost, latency, signals and receipts. Total spent: $0.06 test USDC. The
safe reviewer deployment reproduces the policy and failure paths without spending.

#### 4. Why would someone adopt it?

It separates machine-control policy from vendor-specific intelligence supply,
lets operators buy only the missing reading and fails closed when evidence is
incomplete. Production adoption still needs real machine adapters, production
telemetry Providers, lower latency, service-level guarantees and an independent
security/safety review.

#### 5. How can someone try it?

Open the reviewer control room or clone the public repository and run
`npm ci`, `npm run verify:independent`, then `npm run start:web`. The
independent-testing guide covers missing, stale, wrong-unit, corrupt-integrity,
Provider-outage and revoked-spend scenarios. `Alike001` maintains the project.

### How to run and evidence

- Runbook: `docs/SUBMISSION_RUNBOOK.md`
- Independent testing: `docs/INDEPENDENT_TESTING.md`
- Paid runs, raw answers and receipts: `evidence/paid-runs/README.md`
- First paid run: `evidence/stage7-paid-recovery-summary.json`
- Phase 2 checkpoint: `evidence/phase2-submission-lock.json`
- Telegraph signal:
  `https://devnode.telegraphprotocol.com/engine/v1/signal/0xf44ccf4f86719dbd2621d782581e7316be90c56e44b967694b04937f53ae057b`
- Receipt hash:
  `0xc4767a0ad9c19d0900a55b2eaff5f921616bec9f6647467837ef24b86cf56258`
- Mission claim/update thread:
  `https://github.com/telegraphprotocol/bounties/issues/199#issuecomment-7134267618`

### Accurate limitations

- Testnet, not production or paid customer usage.
- No independent adoption is claimed until a third-party report exists.
- The machine is simulated. Latch's own Provider sensor is simulated; the
  2026-11-30 readings are real.
- The canonical paid response did not expose the simulator signature, so the
  paid run records `integrity_not_required` rather than claiming cryptographic
  verification it could not perform.
- Latencies come from a handful of runs; the 2026-11-22 run took 42.608 seconds,
  not a service-level benchmark.

### Commercial use case #07 (Virtuals ACP)

Five real jobs on Virtuals' public ACP contract on Base Sepolia. Three were
verified and paid; a replayed and an incomplete delivery were rejected and
refunded. Every transaction hash, reproduction steps and limits:
`evidence/acp-testnet/README.md`.

Registry discovery limitation: Virtuals' testnet registry needs a sign-in at
`app-dev.virtuals.io` that answered HTTP 401, so the buyer found the offering on
the seller's endpoint. The sign-in was not bypassed.

### Commercial use case #28 (NVIDIA physical AI)

A simulated cart in Newton, the physics engine built on NVIDIA Warp, asks Latch
for a missing reading before entering a zone. Across 3,600 missions made from
nine recorded runs, trusting the first Telegraph answer caused 38 wrong moves
and Latch caused 3, while completing 165 fewer missions. Without Telegraph, a
waiting cart completed none. Five live missions then bought their own readings
for $0.05: three entered, one stopped on the cart's own limit despite CONTINUE,
and one held with spending revoked. Method, reusable client and limits:
`integrations/nvidia-newton/README.md`.

### Commercial use case #24 (GPU infrastructure economics)

A simulated GPU cluster whose electricity price feed is missing buys the price
for the current hour through Telegraph (`GRID_POWER_PRICE_GENERAL`) before
starting deferrable AI jobs. The Evidence Gate rejects a price for another
node or hour. Five live missions on 2026-12-02 cost $0.04: four trusted prices
from four Providers, all equal to CAISO's published day-ahead price, one
unbilled Provider failure followed by a re-buy, and one hold with spending
revoked. Replayed over four weeks of real CAISO prices, the best setting cut
cost per completed job by 4.5% against running on arrival, purchases included;
most of that came from deferring, and a trusted price added about 2%. Power
comes from a simulated sample in NVIDIA dcgm-exporter format; no GPU was used.
`integrations/gpu-scheduler/README.md`.

## Entry 2 — Miners / Providers

### Track and Intent

- Track: Miners / Providers
- Intent: `SENSOR_TELEMETRY_VERIFY_GENERAL`
- On-chain registration: `6159`
- Engine provider ID: `7317701`
- Slug: `latch-telemetry`
- Minimum price: `10000` uUSDC

### Short public summary

Latch Telemetry Provider supplies canonical machine telemetry for Telegraph's
telemetry Intent and refuses unsupported or untrustworthy requests instead of
guessing. It reads NOAA CO-OPS stations, NOAA NDBC buoys and USGS sites directly
from the publisher, plus one explicitly simulated sensor, `cold-zone-b-temp`. Successful answers include sensor,
metric, finite value, unit and observation time, plus source, sequence and
integrity metadata from the Provider API.

Registration `6159` is active with no rejection or retry. The direct Provider
is publicly callable, and the pinned Telegraph Engine route returns a valid
payment challenge. Latch's autonomous Apps entry consumed this exact Provider
in a real $0.01 testnet purchase and used the answer to continue a machine task.
That consumption is same-project integration evidence, not independent
adoption.

### Callable examples

```bash
curl -sS https://latch-telemetry-provider.onrender.com/health
curl -sS -G https://latch-telemetry-provider.onrender.com/telemetry \
  --data-urlencode 'sensor=NOAA CO-OPS station 8454000' \
  --data-urlencode 'metric=water temperature'
curl -sS 'https://latch-telemetry-provider.onrender.com/telemetry?sensor=cold-zone-b-temp&metric=temperature'
curl -i -sS 'https://latch-telemetry-provider.onrender.com/telemetry?sensor=unknown-sensor&metric=temperature'
curl -i -sS 'https://latch-telemetry-provider.onrender.com/telemetry?sensor=cold-zone-b-temp&metric=humidity'
```

Expected refusal behavior:

- unknown sensor: HTTP `404`, `sensor_not_shareable`;
- unsupported metric: HTTP `422`, `metric_not_supported`;
- automated tests additionally prove stale, malformed and integrity-failed
  telemetry is not returned as a paid-looking success.

### Evidence

- Live Miner: `https://devnode.telegraphprotocol.com/api/miners/6159`
- Public Provider: `https://latch-telemetry-provider.onrender.com`
- Miner YAML: `miner/latch-telemetry.yaml`
- Provider tests: `services/provider-api/test/provider-api.test.ts`
- Paid consumption evidence:
  `evidence/stage7-paid-recovery-summary.json`
- Paid checks with real sensors, including failures: `evidence/miner-runs/README.md`
- Requalification: Sepolia transaction
  `0xe99d3ca228e49ddf304484ce5a46db382bcc2c850f9ea5caf2538fd9d21970f7`
- Phase 2 live checkpoint: `evidence/phase2-submission-lock.json`
- Reviewer runbook: `docs/SUBMISSION_RUNBOOK.md`

### Accurate limitations

- NOAA and USGS readings are real and unsigned; `cold-zone-b-temp` is simulated.
- The registered YAML description predates the real sensors and still mentions
  only the simulated one. Its hash is fixed by registration 6159.
- Same-project Apps consumption is disclosed and not presented as independent
  demand.
- No production SLA, customer revenue or independent adoption is claimed.

### Evaluation disclosure (Provider entry)

This project uploaded 40 evaluation rows on 2026-11-22, active from epoch 40.
Eight concern `cold-zone-b-temp`, the Provider's own sensor and, until
2026-11-30, the only sensor it could answer for. Its rank 1 in epoch 53 (score
0.5) and rank 2 in epoch 76 (0.0839) are therefore not claimed as independent
quality. Rank 2 in epoch 37 (0.9356) predates activation of those rows. In most
other epochs it answered 404 and scored 0, and it was disqualified at epoch 78
under a rule Telegraph changed on 2026-11-30. After requalification it scored 0
(rank 7, refused a sensor) in epoch 89, 0.0799 (rank 6) in epoch 90 and 0.0785
(rank 7) in epoch 91. In epoch 92, after the station-name fix was deployed, it
scored 0 (rank 8, refused a sensor). The scored questions are not public, so these may also
come from those rows. Scores:
`https://devnode.telegraphprotocol.com/scores?miner=latch-telemetry&intent=SENSOR_TELEMETRY_VERIFY_GENERAL`

## Remaining submission checklist

- [x] Apps purchases, cross-Provider REBUY and receipts
- [x] Virtuals ACP jobs, transactions, reproduction steps and limits
- [x] Miner requalified, serving real sensors, monitored every five minutes
- [x] Bounties repository star for `Alike001`
- [x] Public updates on separate dates and an X thread
- [x] Publish the 2-5 minute demo (2:36): https://youtu.be/3nqQF0UCptU
- [x] Fill contact and permission fields
- [x] Submit the app listing on Anjoman (awaiting review)
- [ ] Submit Apps & Agents on the official H2 website
- [ ] Submit Miners / Providers on the official H2 website
