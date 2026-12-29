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

## SENSOR_TELEMETRY_VERIFY_GENERAL

**Why.** On 2026-12-29 a paid Telegraph MCP ask for a Queensland river gauge was
answered by the top-ranked Miner with `value 0, status ok`, no source and
`observed_at` equal to the request time. The agency's reading was 1.607 m
(`evidence/part2-mcp/2026-12-29T07-48-55-106Z-paid.json`). The same day, this
intent's scoring questions asked for private factory sensors, and every
source-bound Miner averaged close to 0 (`docs/PART2_STRATEGY.md` §13). The grade
cannot yet tell a plausible answer from a correct one. These rows give it real
sensors with references anyone can refetch, each paired with the wrong answer a
telemetry provider really gives.

**What a row is.** It asks for one reading from a named public sensor at a stated
instant: in UTC, in local time with its offset ("10:30 EDT (UTC-04:00)"), or in
local time with only the zone name ("11:30 US Central Time"), where a correct
answer must work out daylight saving. `chosen` is the publisher's reviewed reading
for that instant in the schema's fields (`sensor`, `metric`, `value`, `unit`,
`observed_at`, plus `source`). `rejected` has the same shape and carries one fault:

| Fault | What the wrong answer does |
|---|---|
| `local_time_as_utc` | reads the local clock time as UTC: a reading hours away |
| `dst_misapplied` | applies or ignores daylight saving wrongly, including Arizona and Hawaii (no DST) and both 2026 US clock-change days |
| `adjacent_reading` | returns the neighbouring sample (15 min USGS, 6 min NOAA) |
| `stale_reading` | returns a reading three hours older |
| `unconverted_unit` | asked in metres, m³/s, °C or m/s; returns feet, ft³/s, °F or knots under the asked label |
| `datum_mismatch` | NOAA water level on station datum (STND) instead of MLLW |
| `wrong_metric` | another quantity from the same station under this label |
| `placeholder_value` | 0 with the asked-for time and no source: the answer observed live |

The generator prefers the subtle faults (80%). The truth text gives the reference
reading, its publisher and licence, and every wrong reading the question invites.

### Sources and licences

- **USGS Water Data OGC API** (`api.waterdata.usgs.gov/ogcapi/v0`), instantaneous
  gage height and discharge. Only `approval_status: "Approved"` values without
  qualifiers are used, so a reference cannot be revised after upload. Public domain.
  26 river sites in every US time zone, including Alaska, Hawaii and Arizona.
- **NOAA CO-OPS** (`api.tidesandcurrents.noaa.gov`), 17 coastal and Great Lakes
  stations: water level (verified `q: "v"` only; MLLW, or IGLD for Buffalo), water
  and air temperature, barometric pressure, wind speed. Samples carrying a suspect
  flag are dropped. Public domain (U.S. Government work).
- Twelve dates in 2026, standard and daylight time, plus 8 March and 1 November.
- Each row's `provenance.source_url` is the exact public API call it came from.

### Checks

- The same gates as above: node limits, no chosen = rejected, prompts ≤ 400
  characters, and no two prompts (ours, or our 40 Part 1 sensor rows) with a
  trigram similarity of 0.75 or more.
- Time-zone arithmetic is unit-tested against known offsets
  (`evalpool/test/sensor-time.test.ts`).
- `verify.ts` refetches a random sample of rows **live**, without the cache, and
  checks that `chosen` equals the publisher's value at `observed_at` after the asked
  conversion, and that any stated local time maps to that instant.

### Reproduce

```bash
npx tsx evalpool/sensor-telemetry/build.ts          # build (cached responses make it repeatable)
npx tsx evalpool/sensor-telemetry/verify.ts 25      # live spot check of 25 rows
npx vitest run evalpool/test
```

USGS allows 1,000 keyless calls an hour; the cache waits out a `429` for as long
as `retry-after` says. `LATCH_SENSOR_ONLY=noaa|usgs` fetches one publisher.

### Limitations

- References are archived readings on fixed 2026 dates, not live values. Live
  freshness is tested by the `stale_reading` fault, not by the reference.
- NOAA's meteorological and water-temperature series are used as published; only
  water level carries NOAA's verified flag.
- All sensors are in the US. The Australian agencies we serve live
  (`github.com/Alike001/latch-au-water`) timed out on historical requests, so they
  are not in this batch.
