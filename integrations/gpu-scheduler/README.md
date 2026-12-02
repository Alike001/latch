# Latch × GPU scheduling (commercial use case #24)

A simulated GPU cluster in Northern California runs deferrable AI jobs:
fine-tuning, evaluation sweeps and embedding backfills. It pays the wholesale
electricity price. When its own price feed is missing, the scheduler buys the
price for the current hour through Telegraph (`GRID_POWER_PRICE_GENERAL`), and
the Latch Evidence Gate checks it before any job depends on it.

```text
price feed missing → spend allowed? → Telegraph purchase → Evidence Gate
  → trusted, at most the ceiling → start deferrable jobs
  → trusted, above the ceiling   → defer them
  → not trusted                  → hold them (jobs near their deadline still run)
```

The Gate checks that the answer is for the **node and settlement hour asked
for**, in USD/MWh, a finite number in a plausible range, and not for a future
or too-old hour. An answer for the right node but another hour is rejected.
Nothing is converted or repaired.

Power per node comes from a sample in NVIDIA's
[dcgm-exporter](https://github.com/NVIDIA/dcgm-exporter) text format
(`DCGM_FI_DEV_POWER_USAGE`, eight H100-class GPUs, 5.17 kW), times a PUE of 1.3.
**The sample is simulated. No GPU was used.**

## Live, with real purchases

On 2026-12-02, for the settlement hour 06:00 UTC. The rules were
[committed before buying](../../evidence/gpu-scheduler/live/PLAN.md). Records:
`evidence/gpu-scheduler/live/`.

| Mission | Node | Providers | Result | Price (USD/MWh) | Spent |
| --- | --- | --- | --- | --- | --- |
| A | NP15 | 6129 | CONTINUE, jobs started | 48.23398 | $0.01 |
| B | NP15 | 6096 | CONTINUE, same price from a second Provider | 48.23398 | $0.01 |
| C | NP15 | 4706, then 6098 | 4706 failed before payment (HTTP 503, not billed); REBUY, CONTINUE | 48.23398 | $0.01 |
| D | SP15 | 5238 | CONTINUE | 47.3408 | $0.01 |
| E | NP15 | 6129, spending revoked | HOLD, nothing asked | none | $0 |

Total **$0.04 test USDC**. Each paid ask took 5 to 8 seconds. Every accepted
price equals the day-ahead price that CAISO publishes for that node and hour,
read directly from [CAISO OASIS](https://oasis.caiso.com)
([`independent-truth.json`](../../evidence/gpu-scheduler/live/independent-truth.json)).
48.23 is below the 60 USD/MWh ceiling, so the scheduler started its jobs.

Mission C did not go as planned: the plan expected 4706 to answer with the wrong
market and be rejected. Instead Telegraph refused the request before payment.
No paid answer in these missions failed the Gate.

## What a trusted price is worth

`backtest.ts` replays four weeks of real CAISO day-ahead prices for NP15
(2026-11-04 to 2026-12-02, 672 hours, [`caiso-np15-dam.json`](../../evidence/gpu-scheduler/caiso-np15-dam.json))
through a 16-node cluster. 648 jobs arrive in Pacific business hours, each
with a 24-hour deadline. Nothing is bought. Each hour with queued work counts
one $0.01 price purchase.

With jobs started 8 hours before their last possible start:

| Policy | Completed | Missed deadlines | Mean wait (h) | Energy | Telegraph | Cost per job |
| --- | --- | --- | --- | --- | --- | --- |
| Run on arrival, no price | 648 | 0 | 2.1 | $2,175.96 | $0 | $3.358 |
| Feed lost, wait for deadline | 645 | 3 | 13.9 | $2,114.84 | $0 | $3.279 |
| Latch, ceiling 45 USD/MWh | 648 | 0 | 8.6 | $2,072.58 | $6.06 | **$3.208** |
| Latch, ceiling 60 USD/MWh | 647 | 1 | 3.7 | $2,127.02 | $4.45 | $3.294 |

**What this shows:**

- With a ceiling of 45 USD/MWh, Latch cut the cost per completed job by **4.5%**
  against running on arrival, including what it paid for prices, and missed no
  deadlines. That is about $103 of energy over four weeks for $6 of purchases.
- Most of that saving does not need Telegraph: simply waiting until near the
  deadline already moved work to cheaper night hours. A trusted price added
  about 2%, with no missed deadline and five hours less waiting.
- The saving is small because these four weeks of California prices were flat
  (23 to 84 USD/MWh, median 49). Wider spreads would save more, but that was not
  measured.
- The safety margin matters more than the price. Without it, deferring caused
  up to 94 missed deadlines and waiting for the deadline up to 219. All four
  margins tried (0, 4, 8 and 12 hours) and all ceilings are in
  [`result.json`](../../evidence/gpu-scheduler/result.json).

The jobs, cluster and DCGM readings are simulated; only the prices are real.
This is not a forecast of savings for any operator.

## Run it

```bash
npm ci
npx vitest run integrations/gpu-scheduler          # 17 tests, no network
npx tsx integrations/gpu-scheduler/backtest.ts     # the comparison, free

# Free quote, nothing signed:
npx tsx integrations/gpu-scheduler/buy-price.ts --node=TH_NP15_GEN-APND \
  --miner=6129 --miner=6096
# Real purchase on testnet, $0.01 per answered ask (wallet setup: main README):
npx tsx integrations/gpu-scheduler/buy-price.ts --node=TH_NP15_GEN-APND \
  --miner=6129 --miner=6096 --pay --out=my-price.json
```

Add `--hour=2026-12-02T06:00:00Z` for a past hour (within `--max-age`, default
two hours), or `--revoked` to see it hold without asking.

## Reuse

`grid-price.ts` adapts `GRID_POWER_PRICE_GENERAL` to the same controller, spend
authority and Evidence Gate used for sensor readings, through three options on
`createPinnedTelegraphEscrowAcquirer`: `intent`, `params` and `toReading`. The
same pattern fits any Telegraph Intent whose answer names what it describes and
when.

## Limits

- Testnet, test USDC. No operator has used this.
- Simulated cluster, jobs and DCGM sample. No GPU, no real DCGM.
- Day-ahead prices only. Real-time prices and ERCOT were not verified: ERCOT's
  public pages refused automated reads.
- One live hour on two CAISO hubs. All accepted prices came from Providers that
  read CAISO; agreement among them is not independence from CAISO.
- The scheduler is deliberately simple: one price per hour, a fixed ceiling and
  earliest-deadline-first.
