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

- **Try it:** [latch-control-room.onrender.com/control-room](https://latch-control-room.onrender.com/control-room) (free, no wallet; the first load can take a minute)
- **Evidence:** [six recorded runs, with receipts and raw answers](evidence/paid-runs/README.md)
- **Virtuals ACP (#07):** [five on-chain jobs on Base Sepolia](evidence/acp-testnet/README.md), three paid and two rejected with refunds
- **Tracks:** Apps & Agents, and Miners / Providers (registration `6159`)

## Proof that checking matters

On 2026-11-30 Latch paid Provider 302 for the water temperature at NOAA station
8454000. The [paid answer](https://devnode.telegraphprotocol.com/engine/v1/signal/0x2075065bbd0c212b31a02fb7c64d9ac48a08017ec9045fdcd6f735d2d8ad7937)
was "10 °C - approximate current water temperature", with no observation time.

Latch rejected it and bought again from a different operator. That
[answer](https://devnode.telegraphprotocol.com/engine/v1/signal/0x6fe498f68a7fa7405d049ebc74d16beccf67cccd9637d47930f7592b64a47f24)
was 9.5 °C at 09:12 UTC, exactly what NOAA reports. The task continued. Both
purchases cost $0.02 in test USDC and took 13 seconds.

HTTP 200 and a payment receipt are not permission for a machine to act.

## Who it is for

Operators of fleets that cross sites, vendors or owners. A cart moving frozen
medicine through someone else's warehouse may need a temperature it has no
sensor for. Today it continues blind, stops for a human, or needs a custom
integration with every site. Latch adds a fourth option with a known price and
an explicit decision.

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
2. Fund that address with Sepolia ETH and test USDC, then deposit the USDC:
   [Telegraph's escrow guide](https://anjoman.ai/docs/using/escrow-inference#step-1-fund-your-escrow).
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
- The ACP jobs ran on testnet between two agents of this project. Virtuals' registry was not used.
- The purchases above are from Providers Latch does not operate, but were made by this project.
- Telegraph's answer for this Intent carries no signature, so paid readings are not checked for cryptographic integrity.
- Latch supports operational decisions. It does not replace emergency stop, collision avoidance or certified safety systems.
- An evaluator adapter was tried, scored 9/15 and was withdrawn. It is not part of the entry.

## Help test it

Follow the [independent testing guide](docs/INDEPENDENT_TESTING.md) and report
what happened on [issue #17](https://github.com/Alike001/latch/issues/17).
Failures and confusing steps are useful. To build something on the same network,
start with the [Telegraph bounties](https://github.com/telegraphprotocol/bounties).

Reviewer steps: [submission runbook](docs/SUBMISSION_RUNBOOK.md). Contributors
and coding agents: read [AGENTS.md](AGENTS.md) first.

MIT licensed. Maintained by [@Alike001](https://github.com/Alike001).
