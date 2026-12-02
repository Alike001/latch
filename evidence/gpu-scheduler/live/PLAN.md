# Live GPU scheduler missions: plan written before any purchase

Written 2026-12-02 before anything below was bought. The records produced by
these runs are saved next to this file and are never edited afterwards.

## The situation being tested

A GPU cluster in Northern California runs deferrable AI jobs: fine-tuning,
evaluation sweeps and embedding backfills. Its operator pays the wholesale
price at CAISO hub `TH_NP15_GEN-APND`. The scheduler's own price feed is
missing, so before it starts deferrable jobs in an hour it buys that hour's
price through Telegraph (`GRID_POWER_PRICE_GENERAL`) and lets the Latch
Evidence Gate judge the answer.

The cluster is simulated. No GPU is used. The prices and purchases are real
(Ethereum Sepolia, Telegraph testnet, test USDC).

## Rules fixed in advance

- Evidence Gate: node and settlement hour must equal those asked for, unit
  USD/MWh, price a finite number between -150 and 2000, hour not in the future,
  hour start at most 2 hours old.
- Scheduler: start deferrable jobs only if a trusted price is at most
  **60 USD/MWh**; above that, defer them. Without a trusted price, hold them.
- Spending: at most 10000 uUSDC per ask, at most 2 asks per mission, total for
  all missions at most **100000 uUSDC ($0.10)**. Escrow before the runs:
  220000 uUSDC.

## Missions

| Mission | Node | Providers, in order | Expected |
| --- | --- | --- | --- |
| A | NP15 | 6129 | CONTINUE, then run or defer by the rule |
| B | NP15 | 6096 | CONTINUE; a second, independent Provider for the same hour |
| C | NP15 | 4706, then 6098 | 4706 describes itself as serving European spot prices; expect REJECT, REBUY from 6098, CONTINUE |
| D | SP15 (`TH_SP15_GEN-APND`) | 5238 | CONTINUE for a second node |
| E | NP15 | 6129, spending revoked | HOLD, nothing asked, $0 |

Provider 4706 was chosen for mission C because its description suggests it may
not serve CAISO. Whatever each Provider returns is recorded, including answers
that contradict these expectations.

## Independent check

After the runs, every accepted price is compared with the CAISO OASIS
day-ahead LMP (`PRC_LMP`, `DAM`) for the same node and hour, read directly from
`oasis.caiso.com`.
