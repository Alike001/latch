# Latch evaluation-pool material (Season II Part 2, Track 03)

Evaluation material for Telegraph's pool, built from **official, open-licensed
records**. Every row is pinned to a past time, so its reference answer does not
go stale, and every row is signed for `verified` provenance.

The row files themselves are **not published**. Rows the pool keeps in its
hidden testing half must stay unseen, and published rows count as leaked. This
folder holds the method, the generator, tests and a manifest of row hashes.
Reviewers can get the rows through the private review path.

## GRID_POWER_PRICE_GENERAL

Intent inputs: `node_or_zone` and `interval_start`. Scored field:
`lmp_usd_per_mwh`. Live schema: `GET /engine/v1/intents/GRID_POWER_PRICE_GENERAL`.

Each row asks for one bidding zone and one past settlement interval:

- **truth**: the official price in its native currency, its publisher and
  licence, the ECB reference rate used, and the USD/MWh value. The facts come
  first because the judge reads only 700 characters.
- **chosen**: a correct answer in the intent's fields.
- **rejected**: one realistic, labelled failure for the same question:

| Fault | What the wrong answer does |
| --- | --- |
| `unconverted_currency` | Reports the EUR or GBP number as USD |
| `adjacent_interval` | Gives the following interval's price |
| `wrong_zone` | Gives a neighbouring zone's price for the same interval |
| `local_time_as_utc` | Reads the interval in local time as if it were UTC |
| `sign_dropped` | Reports a negative price as positive |
| `hourly_average` | Averages the hour when a 15- or 30-minute interval was asked |

A fault is used only when it changes the answer by at least 5% or 2 USD, so
every pair is clearly separable.

Coverage: 14 days across 2026, including both European clock changes
(29 March, 25 October) and spring and summer weekends with negative prices.
Each zone and day contributes its lowest, highest and one seeded-random
interval.

### Sources and licences

| Data | Source | Licence |
| --- | --- | --- |
| DE-LU, FR, NL, BE, AT, PL, CH, CZ day-ahead prices | `api.energy-charts.info` (Bundesnetzagentur / SMARD.de) | CC BY 4.0. The generator checks `license_info` on **every response** and refuses other zones: FI and ES are marked "private and internal use only" and are excluded |
| GB Market Index Data (APXMIDP, half-hourly) | `data.elexon.co.uk/bmrs/api/v1` | [Elexon BMRS open data licence](https://www.elexon.co.uk/bsc/data/balancing-mechanism-reporting-agent/copyright-licence-bmrs-data/) (commercial use permitted with attribution). Zero-volume provider rows are dropped |
| EUR→USD, GBP→USD | `data-api.ecb.europa.eu` euro reference rates | ECB statistics, reuse with attribution. GBP is converted through EUR. Weekends use the last ECB business day |

Attribution: Bundesnetzagentur | SMARD.de (CC BY 4.0), via Energy-Charts /
Fraunhofer ISE; Elexon BMRS; European Central Bank.

### Quality gates (enforced by the generator)

- Prompts are at most 400 characters (what the judge reads) and **mutually
  below 0.7 trigram similarity** (the node rejects at 0.85).
- `chosen` ≠ `rejected`, `truth` ≠ `rejected`, length limits, no control
  characters, and an `https` source URL on every row.
- Every source response is cached in `private/cache/` with its fetch time,
  so a build is reproducible and auditable.

### Reproduce

```bash
npm ci
npx vitest run evalpool            # hashing, signing and row checks
npx tsx evalpool/grid-power-price/build.ts                          # unsigned build
LATCH_EVALPOOL_SIGN=1 npx tsx evalpool/grid-power-price/build.ts    # signed (needs ~/.telegraph/wallet.json)
```

Upload (changes the live pool, so review the file first):

```bash
LATCH_EVALPOOL_UPLOAD=1 LATCH_EVALPOOL_INTENT=GRID_POWER_PRICE_GENERAL \
LATCH_EVALPOOL_FILE=evalpool/private/grid-power-price/rows.jsonl \
npx tsx scripts/stage10-upload-evalpool.ts
```

### Limitations

- GB has no single day-ahead auction in BMRS. Its rows use the Market Index
  (APX) half-hourly price, and the prompt says so.
- USD values depend on the ECB conversion rule stated in each prompt. A Miner
  using another FX source will be close but not exact. The truth gives the
  native price so a judge can see why.
- The rejected answers are constructed from real neighbouring data points,
  not taken from real Miner outputs. Each is labelled in the private
  `labels.json`.
