# Latch

**A machine can buy a missing reading. Latch decides whether to trust it.**

Latch is a recovery layer for autonomous machines. When a required reading is
missing or stale, the controller buys a replacement through
[Telegraph](https://anjoman.ai/docs) within a fixed budget, checks the answer
field by field, and then decides: **CONTINUE**, **REBUY** from a different
Provider, **HOLD**, or **ESCALATE**.

Built for Telegraph Season II,
[Mission 11: Autonomous Systems](https://github.com/telegraphprotocol/bounties/issues/199),
Route 2 (machines trade telemetry). This is a hackathon entry competing for
prizes.

| For judges | Link |
| --- | --- |
| **Part 2 demo video (3:03)** | [youtu.be/DfrpUMuH_Nc](https://youtu.be/DfrpUMuH_Nc) |
| Part 1 demo video (2:36) | [youtu.be/3nqQF0UCptU](https://youtu.be/3nqQF0UCptU) |
| Live app, free, no wallet | [latch-control-room.onrender.com/control-room](https://latch-control-room.onrender.com/control-room) (the first load can take a minute) |
| Live Provider | [latch-telemetry-provider.onrender.com/health](https://latch-telemetry-provider.onrender.com/health), registration `6159` |
| Apps & Agents evidence | [six runs through the spending policy](evidence/paid-runs/README.md) |
| Miners / Providers evidence | [seven paid checks, failures included](evidence/miner-runs/README.md) |
| Virtuals ACP (use case #07) | [five on-chain jobs with all 30 transactions](evidence/acp-testnet/README.md) |
| NVIDIA physical AI (use case #28) | [robot missions in Newton, with and without Telegraph](integrations/nvidia-newton/README.md) |
| GPU infrastructure economics (use case #24) | [a GPU scheduler buys electricity prices, checked against CAISO](integrations/gpu-scheduler/README.md) |
| Reproduce it | [without a wallet](#try-it-without-a-wallet) or [with your own input](#run-it-on-your-own-input) |
| Limits | [what is simulated and what is not claimed](#honest-limits) |

## Season II Part 2: fourteen Miners

For Part 2 (Miners track) Latch's supply side became fourteen Telegraph Miners, each in
its own repository with its own primary source, tests on recorded responses, and a
README that says what it checks, what it refuses and what it does not claim. Twelve
passed Telegraph's own validator; the two that did not are listed, not hidden.

| Id | Miner (own repo) | Telegraph intent | Validation |
| --- | --- | --- | --- |
| 7705 | [latch-tls-verify](https://github.com/Alike001/latch-tls-verify) | `SSL_VERIFICATION_CERT` | Approved, 3 of 3 |
| 7715 | [latch-dns-authoritative](https://github.com/Alike001/latch-dns-authoritative) | `DNS_RECORD_LOOKUP_GENERAL` | Approved, 4 of 4 |
| 7722 | [latch-met-forecast](https://github.com/Alike001/latch-met-forecast) | `WEATHER_FORECAST_GENERAL` | Approved, 3 of 4 |
| 7724 | [latch-storm-nws](https://github.com/Alike001/latch-storm-nws) | `STORM_ALERT_GENERAL` | Approved, 4 of 5 |
| 7726 | [latch-gas-rpc](https://github.com/Alike001/latch-gas-rpc) | `GAS_PRICE_GENERAL` | Approved, 3 of 4 |
| 7725 | [latch-mail-auth](https://github.com/Alike001/latch-mail-auth) | `EMAIL_SECURITY_GENERAL` | Not approved: 2 of 5 on four attempts |
| 7773 | [latch-wallet-balance](https://github.com/Alike001/latch-wallet-balance) | `WALLET_BALANCE_CHECK_GENERAL` | Approved, 3 of 5 |
| 7774 | [latch-cve-priority](https://github.com/Alike001/latch-cve-priority) | `CVE_LOOKUP_CVSS`, `VULNERABILITY_TRIAGE_GENERAL` | Approved, both: 4 of 4 and 2 of 3 |
| 7852 | [latch-threat-intel](https://github.com/Alike001/latch-threat-intel) | `THREAT_INTELLIGENCE_INDICATOR` | Approved, 4 of 4 |
| 7853 | [latch-token-supply](https://github.com/Alike001/latch-token-supply) | `TOKEN_TOTAL_SUPPLY_VERIFY_GENERAL` | Approved, 3 of 4 |
| 7865 | [latch-macro-unemployment](https://github.com/Alike001/latch-macro-unemployment) | `MACRO_ECONOMIC_INDICATOR_GENERAL` | Approved, 3 of 5 |
| 7869 | [latch-url-safety](https://github.com/Alike001/latch-url-safety) | `URL_SAFE_GENERAL` | Approved, 4 of 5 |
| 7887 | [latch-company-registry](https://github.com/Alike001/latch-company-registry) | `CORPORATE_REGISTRY_LOOKUP_GENERAL` | Approved, 3 of 4 |
| 7658 | [latch-au-water](https://github.com/Alike001/latch-au-water) | `SENSOR_TELEMETRY_VERIFY_GENERAL` | Rejected: no answer to 4 of 4 (its questions ask about private sensors) |

- Every approved Miner was bought through Telegraph MCP with a receipt; the demo run
  paid eight in a row for $0.08 test USDC
  ([evidence](evidence/part2-mcp/2026-12-31T07-15-45-260Z-miners-paid.json)).
- [Demo video (3:03)](https://youtu.be/DfrpUMuH_Nc). Results, error cases, costs and limits:
  [`docs/PART2_SUBMISSION.md`](docs/PART2_SUBMISSION.md).
- Network: Ethereum Sepolia testnet. Part 1 entries below are judged separately.

## The problem

Autonomous machines increasingly work in places their operator does not own: a
cart in another company's warehouse, a vehicle at a customer's site. A task can
depend on a reading from a sensor someone else runs. When that reading is
missing or stale, the operator has three bad options:

1. **Continue blind** and risk acting on wrong conditions.
2. **Stop and wait** for a person to find out.
3. **Integrate every site and vendor in advance**, before knowing which reading
   will be needed.

Buying the reading on demand looks like the answer, but it creates a second
problem: **a paid, successful response can still be wrong.** We bought answers
that had no timestamp, no usable value, or described the wrong river. They
arrived as HTTP 200, with a valid receipt. A machine that treats payment or a
200 as proof will act on them.

So two things are missing: a way for a machine to *get* the reading it lacks,
and a way to *decide whether to trust it* before moving.

## What Latch does about it

| Problem | What Latch does | Proof |
| --- | --- | --- |
| The reading is missing | Buys it through Telegraph when the task needs it | [Run 01](evidence/paid-runs/01-noaa-buoy-continue.json): live NOAA buoy reading, $0.01 |
| A paid answer can be wrong | Checks sensor, metric, unit, value, time, freshness and plausible range | [Run 02](evidence/paid-runs/02-usgs-reject-rebuy.json): wrong river, rejected |
| One seller can fail | Buys again from a *different* Provider | [Run 06](evidence/paid-runs/06-noaa-tide-reject-rebuy-continue.json): rejected, re-bought, continued, $0.02 |
| An agent could overspend | Price ceiling, attempt limit, session cap, instant revocation | [Run 05](evidence/paid-runs/05-revoked-hold.json): revoked, nothing asked |
| A lost connection hides a payment | Counts it as spent and never resends a signed payment | [Payment tests](apps/controller/test/payment-accounting.test.ts) |
| Buyers want a guarantee | Sells verified readings as escrowed ACP jobs, refunded if evidence fails | [Five jobs](evidence/acp-testnet/README.md): three paid, two refunded |
| Supply can be unreliable | Runs a Provider that reads agencies directly and refuses instead of guessing | [Provider checks](evidence/miner-runs/README.md) |

Telegraph is essential here. It gives one request format, one payment method and
a public record of each answer across Providers the machine has never integrated.

## One run, start to finish

On 2026-11-30 Latch paid Provider 302 for the water temperature at NOAA station
8454000. The [paid answer](https://devnode.telegraphprotocol.com/engine/v1/signal/0x2075065bbd0c212b31a02fb7c64d9ac48a08017ec9045fdcd6f735d2d8ad7937)
was "10 °C - approximate current water temperature", with no observation time.

Latch rejected it and bought again from a different operator. That
[answer](https://devnode.telegraphprotocol.com/engine/v1/signal/0x6fe498f68a7fa7405d049ebc74d16beccf67cccd9637d47930f7592b64a47f24)
was 9.5 °C at 09:12 UTC, exactly what NOAA reports. The task continued. Both
purchases cost $0.02 in test USDC and took 13 seconds.

## Who it is for

**User:** operators and integrators of fleets that cross sites, vendors or
owners, such as cold-chain carts and field robots. **When:** each time a task
reaches a place whose sensors they do not run.

**Instead of:** one integration per site and vendor, or a stopped machine and a
phone call. **Cost observed on testnet:** $0.01 per answered ask, 4 to 18
seconds each on 2026-11-30 (an earlier run took 43). No savings claim is made,
since no operator has used it yet.

**Before production:** real machine adapters, Providers with service guarantees,
signed readings, lower latency and an independent safety review.

## Try it without a wallet

Needs Node.js 20 or newer.

```bash
git clone https://github.com/Alike001/latch.git
cd latch
npm ci
npm run verify:independent
npm run start:web
```

Open `http://127.0.0.1:4173/control-room`. Break a signal and run a recovery, or
paste your own policy and response under **Judge any response**. This mode
cannot spend anything.

## Run it on your own input

Without `--pay` this only asks for a quote. Nothing is signed or spent.

```bash
npm run recover -- --sensor="NOAA CO-OPS station 8454000" \
  --metric="water temperature" --unit="°C" --range=-5:40 --max-age=1800 \
  --miner=302 --miner=7317615
```

Each `--miner` is asked once, in order. To buy for real on testnet:

1. `npm run wallet:create` makes a new test-only wallet and prints its address.
2. Fund that address with Sepolia ETH and test USDC ([Anjoman faucet](https://anjoman.ai/dashboard/faucet)),
   then run `npm run wallet:deposit -- --amount=0.10`.
3. Run the command again with `--pay`, and `--out=my-run.json` to keep the record.

**Cost:** $0.01 test USDC per answered ask. The default cap is $0.01 per listed
Provider; set your own with `--cap` (in uUSDC).

**To see it fail closed:** add `--pay --revoked` (nothing is asked or signed), or
`--max-age=1` to reject a real reading as stale.

| Problem | Meaning |
| --- | --- |
| `insufficient escrow` | Deposit test USDC. You were not charged. |
| `no_compatible_miner` | That Provider cannot answer this request. Choose another. |
| `sensor_mismatch` | Use the exact sensor name that Provider returns. |
| `Payment outcome unknown` | The connection dropped after signing, so Latch counts it as spent. Check your balance at `/v1/ledger/account/<address>`. |

## Sell verified readings through Virtuals ACP

Other agents can buy a verified reading as an escrowed ACP job. They integrate
one contract instead of every Provider, and pay only if the evidence holds up.
Needs Node.js 22 or newer and a little Base Sepolia ETH in each test wallet.

```bash
npm run acp:testnet:buyer -- --address    # creates a test key, prints its address
LATCH_LIVE_PAID=1 npm run acp:testnet:seller -- --client=<buyer address>
npm run acp:testnet:buyer -- --out=my-job.json    # in a second terminal
```

The buyer mints valueless test USDC by itself. The seller spends your Telegraph
test USDC, up to `--max-spend` (default 20000 uUSDC) across all jobs. Add
`--fault=incomplete` to the seller to watch the buyer reject and get refunded.

## Our Provider

Provider `7317701` reads public sensors directly from the publisher, with no
model: NOAA CO-OPS stations, NOAA NDBC buoys and USGS sites. It refuses stale,
flagged, ambiguous and undated readings. It also serves one simulated sensor,
`cold-zone-b-temp`, labelled as such.

```bash
curl -G https://latch-telemetry-provider.onrender.com/telemetry \
  --data-urlencode "sensor=NOAA CO-OPS station 8454000" \
  --data-urlencode "metric=water temperature"
```

## How it works

```text
reading missing or untrusted
→ spending allowed? (revocation, price ceiling, attempts, session cap)
→ paid Telegraph request to one Provider
→ Evidence Gate: sensor, metric, unit, value, time, freshness, plausible range
→ CONTINUE / REBUY from the next Provider / HOLD / ESCALATE
→ record of cost, latency, receipt, signal and decision
```

Money is counted as spent unless Telegraph's answer shows it was not billed. A
dropped connection after signing counts against the cap. The controller never
resends a signed payment.

- `apps/controller`: spend authority, Telegraph payment, failover
- `packages/core`: Evidence Gate and contracts
- `apps/web`: control room
- `services/provider-api`, `miner`: the registered Provider

## Honest limits

- Testnet only. No production customers, revenue or independent adoption is claimed.
- The machine is simulated. One sensor of Latch's own Provider is simulated; its NOAA and USGS readings are real.
- The ACP jobs ran on testnet between two agents of this project. Virtuals' registry was not used, because its testnet sign-in answered HTTP 401.
- Provider `7317701` was disqualified for refusing sensors it did not serve, and was requalified on 2026-11-30 after the fixes. This project uploaded 40 evaluation rows, eight about its own simulated sensor, so ranks that may come from them, including epochs 90 and 91 (0.08, ranks 6 and 7), are not claimed as independent quality. Epoch 92 scored 0 (rank 8): it refused a sensor it does not serve. Details: [submission text](docs/H2_SUBMISSION_DRAFTS.md#evaluation-disclosure-provider-entry).
- The purchases above are from Providers Latch does not operate, but were made by this project.
- Telegraph's answer for this Intent carries no signature, so paid readings are not checked for cryptographic integrity.
- Latch supports operational decisions. It does not replace emergency stop, collision avoidance or certified safety systems.
- An evaluator adapter was tried, scored 9/15 and was withdrawn. It is not part of the entry.

## Help test it

Progress and results are posted in the [mission thread](https://github.com/telegraphprotocol/bounties/issues/199)
and on [X](https://x.com/IamAlikeX/status/2127430088027455896).

Follow the [independent testing guide](docs/INDEPENDENT_TESTING.md) and report
what happened on [issue #17](https://github.com/Alike001/latch/issues/17).
Failures and confusing steps are useful. To build something on the same network,
start with the [Telegraph bounties](https://github.com/telegraphprotocol/bounties).

Reviewer steps: [submission runbook](docs/SUBMISSION_RUNBOOK.md). Contributors
and coding agents: read [AGENTS.md](AGENTS.md) first.

MIT licensed. Maintained by [@Alike001](https://github.com/Alike001).
