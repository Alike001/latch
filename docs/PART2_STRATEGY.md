# Season II Part 2 strategy — 2026-12-22

Status: **APPROVED by the owner on 2026-12-22 (Plan A).**
Deadline: **2027-01-01 23:59 UTC.** Cascade demo target: 2026-12-25.
Raw research: `evidence/part2-research/2026-12-22/`.

## 1. What new evidence changes the plan

Checked live on 2026-12-22 at `anjoman.ai/dashboard/hackathon/season-2/part-2/rules`:

- Part 2 has **no Apps & Agents track**. The tracks are Miners (6 × $250),
  Evaluator Adapters (3 × $250), Evaluation Pool Material (3 × $200) and Smart
  Contract Security (1 × $150).
- Judges count **valuable volume**: distinct, independently qualified working
  Miners, adapter capabilities or pool items. Each counted Miner needs at least
  24/35 for quality and 70/100 overall. Aliases and near-identical wrappers count
  once.
- Each independent group can win **one award per track**.
- Telegraph MCP usage with reproducible evidence is **required for every main
  track**. The Anjoman Skill alone does not count.
- The registration form asks for **a separate public GitHub repository for each
  Miner and each adapter**.
- Work already rewarded in Part 1 (Miner 6159) cannot win again unless it is
  substantively improved.

Part 1 entries (Apps + Miner 6159) are unchanged and judged separately.

## 2. Supply analysis

Source: `GET /engine/v1/intents` (136 canonical intents) and `GET /scores?intent=`
for every intent, epochs 244–249. Metric: Miners whose **average** score across
those epochs is at least 0.7. The scores endpoint returns only the latest 100
rows, so counts are approximate.

- **Crowded, avoid:** CRYPTO_PRICE_USD (54 strong Miners), FX_NOW_* (36–37),
  WEATHER_CHECK_TEMPERATURE (26), SSL_VERIFICATION_CERT (25), SANCTIONS (19),
  CURRENCY_EXCHANGE (20), STOCK_PRICE_US_EQUITY (16), DNS_RECORD_LOOKUP (14),
  ONCHAIN_TX_LOOKUP (12).
- **Weak:** most of the 124 judgment-class intents have 0–1 Miners that score
  well consistently. Single-epoch highs of about 0.99 exist, but averages are low.
  That points to real quality gaps and noisy adapters.
- Correction: an earlier same-day estimate ("38 intents with no Miner at 0.5 or
  higher") used only each Miner's latest score and overstated the gap.

## 3. Direction

Latch's thesis carries into supply: **source-bound, timestamped intelligence
that refuses instead of guessing.** We apply the Evidence Gate to the Miners we
build.

### Track 01 — Miners (main effort)

Build distinct primary-source Miners for weak-supply intents that Cascade and
Missions 11/12 actually need. Each Miner gets its own repository, tests,
documentation, example requests and real responses.

First candidates (0 consistently strong Miners; schemas captured):

| Intent | Cascade / mission use | Params → fields |
| --- | --- | --- |
| NEWS_HEADLINES_GENERAL | incident discovery | topic → headlines, urls, window |
| NEWS_SEARCH_GENERAL | incident investigation | query → answer, sources |
| MACRO_ECONOMIC_INDICATOR_GENERAL | Follow the Money | indicator, country, year → rate_pct |
| LIVE_PORT_CONGESTION_GENERAL | Port of Melbourne scenario | port → vessels_waiting, wait_hours, as_of |
| STORM_ALERT_GENERAL | physical disruption | location, window_hours → risk fields |
| REGULATORY_FILING_MONITOR_GENERAL | disclosures (ASX/SEC) | entity, period → filings |
| FINANCIAL_DATA_GENERAL | market reaction | asset → market cap, volume, as_of |
| FACT_CHECK_GENERAL | verification | claim → verdict, sources |
| THREAT_INTELLIGENCE_INDICATOR | cyber (hybrid, unscored) | indicator → malicious |
| SENSOR_TELEMETRY_VERIFY_GENERAL | Mission 11 home, 0/15 strong | improve or add independent source |
| API_HEALTH_CHECK_GENERAL | service recovery | **no published schema: ask in Discord first** |

Before building each one: read its schema, call the current top Miners with new
inputs, and record where they fail. Build only where we can beat them on
sources, freshness or refusal behaviour.

### Track 02 — Evaluator Adapter (second)

A SENSOR_TELEMETRY_VERIFY adapter based on the Evidence Gate checks (identity,
unit, timestamp, age, plausibility). The Mission 11 page asks for exactly this.
The Part 1 adapter scored 9/15, so this needs a new method and must clear a
baseline comparison before registration. It is a go/no-go after the first Miners.

### Track 03 — Pool Material (third)

Labelled sensor fault traces (missing reading, wrong unit, stale, future
timestamp, wrong device), which the Mission 11 page asks for. Add reference rows
for our Miner intents where the scoring path lacks valid references.

### Cascade

Post each Miner in the Cascade thread with ready-to-use details. Independent
consumers earn consumption points (up to 3 independent groups). Do not build
the Cascade app: there is no Part 2 prize for it and several teams are already
building it.

## 4. What remains reusable

- Evidence Gate and fixtures → Miner refusal logic, adapter checks, pool material.
- Provider service pattern, YAML/registration flow and `requalifyMiner` lessons
  (`docs/HANDOFF.md`, 2026-11-30).
- Pinned-ask acquirer and live-mission evidence format for MCP and consumption proof.

## 5. Why expected judging improves

Prizes go by qualified count, and each counted Miner needs 24/35 for quality.
Competitors register 40–61 Miners, often thin wrappers, and many may not pass
that bar. A smaller set of distinct, primary-source Miners in weak-supply
intents can all qualify and win ties on breadth and mission relevance. Cascade
then gives them real, recurring demand.

## 6. Owner actions

1. Register for Part 2 at `anjoman.ai/dashboard/submit`. Do not tick
   `latch-telemetry` (6159) for Part 2.
2. Post `/progress` on bounties#199 once the first new Miner works, so the
   claim does not lapse.
3. Install Telegraph MCP from the Integrations page and make one real,
   mission-related request. It is required evidence for every track.
4. Ask in Discord for the API_HEALTH_CHECK_GENERAL schema.

## 7. Findings later on 2026-12-22 (these refine sections 2–3)

Evidence: `evidence/part2-research/2026-12-22/` (`collapse.tsv`, `scores/`,
`pool/`, `pool.tsv`, `part2_comments.tsv`).

- **Network scores for intents scored by judgment are noisy.** Each epoch a judge scores every Miner on **one** pool question
  against that row's reference answer. Older rows that have no reference answer get one written by the node
  (docs: `anjoman.ai/docs/scoring/contribute-evaluation-data`). From epoch 247 on,
  50–97% of judgment-intent scores are 0 with no failure reason. For example,
  `truvian-macro` returns the exact World Bank figure (AU 2023 = 3.668%, checked
  directly) yet scores 0 in epochs 247–249. Deterministic intents don't show
  this (DNS 8%, on-chain tx 12%). So an epoch score is weak evidence of a
  Miner's quality. Judges test Miners independently.
- **The pools are large already.** Intents scored by judgment hold 200–1,500
  eligible rows from 4–24 contributors. Most Part 2 pool batches are
  synthetic or `unverified`. Our way to stand out is `verified` provenance
  (EIP-191 signed) plus an `attested` source URL on every row, with references
  checked against official sources.
- **Competition (309 Part 2 comments across 18 threads):** Missions 16, 17 and 18
  are the busiest (60, 37 and 45 comments). Mission 11 is quiet (9). Miner fleets: boowenchen
  59, George 61, VishAlgoDev 19+, Tomsabay 15, Countersign 14. Many are
  single-source wrappers of crowded intents (FX, crypto, stocks, SSL).
- **Registration validation is a real gate.** Other entrants report Miners
  rejected with "1 of 5 graded answers (3 required)". Every Miner must pass
  validation on its intent before it counts.
- **A distinctive source is confirmed live.** ASX company announcements
  (`asx.api.markitdigital.com/asx-research/1.0/companies/{code}/announcements`)
  return Woolworths filings dated 2026-12-21. Only VishAlgoDev mentions ASX,
  and only for prices. This serves REGULATORY_FILING_MONITOR_GENERAL and
  Cascade's needs ("Follow the Money", continuous disclosure of cyber incidents).
  **Licence and terms of use must be checked before building.**

## 8. ASX ruled out (2026-12-22)

The ASX terms of use (`https://www.asx.com.au/legals/terms-of-use`, checked
2026-12-22) say that Market Announcements are for "private and personal use only, and cannot be used for any commercial purpose without the express written authority of ASX", and that no "spider, screen scraper, robot" may be used to access the Site. A paid
Telegraph Miner is commercial use, and the Part 2 rules require rights to
provide the intelligence. **Miners 1 and 2 (ASX announcements and ASX market
data) are dropped.** No repository was created.

New rule for choosing Miner sources: build only on sources with an explicit
open licence (CC BY, public domain, government open data) or written
permission. Record the licence URL and quote in each Miner's README before
writing any code.

## 9. Licence-screened shortlist (2026-12-22)

Each source below was checked for licence **and** a live machine-readable call.

| # | Source | Licence (quote / URL) | Live check | Intent | Taken by others? |
| --- | --- | --- | --- | --- | --- |
| 1 | Victoria WMIS (Hydstra web service, `data.water.vic.gov.au/WMIS/cgi/webservice.exe`, datasource `TELEM`) | "All material provided on this website is provided under a Creative Commons Attribution 4.0 international licence" — https://data.water.vic.gov.au/copyright. Attribution: © State of Victoria (Department of Energy, Environment and Climate Action) | Site 405200 Goulburn R @ Murchison, Stream Water Level 0.938 m, 2026-12-22 23:00 AEST, quality code 3. The archive datasource `A` ended 2026-12-14: a real stale-data trap | SENSOR_TELEMETRY_VERIFY_GENERAL | No Australian sensor Miner exists |
| 2 | UK Environment Agency flood-monitoring API | Open Government Licence; no registration — https://environment.data.gov.uk/flood-monitoring/doc/reference | Station 1029TH, Water Level −0.124 mASD, 2026-12-22T13:30Z | SENSOR_TELEMETRY_VERIFY_GENERAL | No UK sensor Miner exists |
| 3 | Elexon BMRS Insights API (`data.elexon.co.uk/bmrs/api/v1`) | Licence to "copy, publish, adapt, and commercially exploit" BMRS data, royalty-free, with attribution — https://www.elexon.co.uk/bsc/data/balancing-mechanism-reporting-agent/copyright-licence-bmrs-data/ | Market Index price, 2026-12-21 period 3, APXMIDP £131.81/MWh (N2EXMIDP returns 0 with 0 volume, so treat that as a refusal case) | GRID_POWER_PRICE_GENERAL (USD/MWh, so needs a disclosed GBP→USD conversion) | Not covered (existing: CAISO, ERCOT, Energy-Charts DE/FR, Elering, aWATTar, spot-hinta, AEMO, UK carbon intensity) |

Rejected: ASX (section 8). BoM: the default terms forbid commercial use
unless a page states CC BY, and the site bans scraping; no CC BY water API was
confirmed. Open-Meteo's free API is non-commercial.

Still to screen: Environment and Climate Change Canada (OGL-Canada) for
STORM_ALERT and hydrometric data; MET Norway (CC BY 4.0) for STORM_ALERT;
Irish OPW waterlevel.ie.

Distinctness: #1 and #2 serve the same intent from different national
networks, data owners and licences. The rules count "genuine independent
alternative supply", but each must show its own source-specific handling
(Hydstra quality codes and datasource selection versus EA measure IDs and
datums), not a shared wrapper.

## 10. Validation gate changes the Miner shape (2026-12-22)

Source: `anjoman.ai/docs/miners/miner-validation` (updated 2026-12-15) and
`GET /api/miners/{id}/validation` for every SENSOR_TELEMETRY_VERIFY Miner.

- The main node runs validation in `enforce` mode. A new Miner stays `pending` until
  each intent passes: up to 5 questions per intent, at least 3 graded passes,
  and at most 2 unanswered. **Any 4xx, including an honest refusal, counts as
  unanswered.** Judgment intents draw the questions from the pool.
- Epoch scoring also scores a 4xx as 0 for that question.
- Since enforcement began, only general-purpose Miners have passed the sensor
  intent: `a1-preflight` (4/5) and `telemetry-anomaly-verifier` (3/5).
  `referenceforge-numeric` was rejected (3 of 4 unanswered). Competitors'
  single-source sensor Miners (`bc-s2p2-sensor-usgs` 6626, `xyzyr-usgs-sensor`
  6488) are still `queued`. Both ROUTE_ETA Miners were rejected at 2/5.
- The SENSOR pool has 595 eligible rows from 10 contributors, mostly free-text
  scenario prompts. A Victoria-only or UK-only Miner would refuse most of them
  and be rejected.

Consequence: **one strong Miner per intent**. Each Miner covers that intent's
full input space from several open sources, rather than one Miner per
region. Victoria (CC BY 4.0), UK EA (OGL) and Elexon become sources *inside*
intent-level Miners, not separate Miners.

## 11. Validation outcomes across all intents (2026-12-22)

Evidence: `evidence/part2-research/2026-12-22/val.tsv` and `val_by_intent.tsv`
(registrations 6200–6900, which is every registration since enforcement).

- Large multi-intent generalists (`a1-preflight`, `praman-compliance-miner`,
  `txlens`, `telegraph-answers-p2b` Miners, `xyzyr-grid-power`) are already
  approved across most intents we considered. GRID_POWER_PRICE: 10 approved,
  including one covering all 7 US ISOs, Great Britain (Elexon) and the European zones.
- Intents with few approvals are mostly AI tasks that need a model
  (entity extraction, summarisation) or private data (package status,
  data-centre power). Existing DATACENTER_TELEMETRY_VERIFY Miners mostly
  substitute weather near a data centre for real facility telemetry.
- Realistic Miner outlook for us by 2027-01-01: about 2–4 approved, distinct
  Miners. That is unlikely to win on count against fleets of 15–60, unless
  reviewers' 24/35 quality bar removes many of theirs.

**Pool Material is the strongest lever we have:**
- Judges count *distinct accepted items with valid references*. Volume is
  achievable, and quality decides ties (reference validity, edge cases,
  reproducibility).
- Most competitor batches are synthetic or `unverified`.
- Silent zeros in epoch scoring point to weak or undated reference answers.
  Time-pinned questions ("value at station X at time T"), answered from an
  official open-licensed record and signed for `verified` provenance, keep a
  stable, checkable truth.
- It reuses what we already have: the Evidence Gate (labelled faults as the
  `rejected` answers) and the licence-screened sources from section 9.

## 12. Decision: pool first (2026-12-22)

Owner chose **pool first**: large batches of time-pinned, official-source evaluation
items for Mission 11/12 intents with labelled faults; then 1–2 strong Miners; adapter
go/no-go last. Reason: Track 03 counts qualified items, our sources are licence-screened,
and the pool lacks time-pinned truths (stale truths explain the silent-zero scoring).

### Batch 1: GRID_POWER_PRICE_GENERAL

Generator: `evalpool/grid-power-price/` (method in `evalpool/README.md`, hashes in
`MANIFEST.json`). 139 rows, 9 zones, 6 fault types, 51 negative-price rows, prompt
similarity ≤ 0.75. 6/6 independent spot-checks matched the live sources exactly.
Rows stay in git-ignored `evalpool/private/` (published rows count as leaked).

Pilot (signed, wallet `0x95dC…BEba`), evidence in `evidence/part2-pool/2026-12-22/`:
- 5 rows: 5 accepted, 4 `admitted`, 1 `quarantine/needs_review` (the check's own text
  says the row is answerable; waits for a person).
- **Provenance came back `attested`, not `verified`**, although the node's `row_hash`
  equals ours for all 5 and each signature recovers to the signer. One extra probe row
  with a lowercase `source_signer` is also `attested`. The documented rule is met, so
  `verified` likely needs something undocumented (perhaps a signer other than the
  submitter). Ask in Discord before spending more live rows on it.
- 133 rows remain un-uploaded pending owner approval.

## 13. Re-check before the final push (2026-12-29, after Miner 7658 was rejected)

Sources re-read today: the Part 2 rules page, the Miner validation docs, the new
Part 2 mission threads (#266–268), every mission thread's comments since 17 Dec,
and `/scores?intent=SENSOR_TELEMETRY_VERIFY_GENERAL`.

**What the rules require (no front end).** Working, independently testable
artifacts; a 2–5 minute demo; MCP evidence; for pool material, batch IDs, counts,
provenance and review evidence. No track scores a UI. Miner "integration and
documentation" is 10/100 and is met by the README and the endpoint's own answer.

**Why 7658 failed, and why it would fail again.** `SENSOR_TELEMETRY_VERIFY_GENERAL`
is a judgment intent: its validation questions come from the shared eval pool, and
the docs say "if you declare an intent, answer every input it allows". The scoring
questions in the last 12 epochs ask about sensors no public publisher serves
(`vibration velocity`, `tank level`, `lux`, `humidity`, `current`, `RH`,
`pressure`). Every source-bound Miner averages 0–0.06: `sens-usgs-iv`,
`sens-usgs-dv`, `zk-sensor-observations` (UK EA), `sens-aqicn`, `latch-telemetry`.
The top average is 0.33, `asuraproof-iot-sensor`, the same Miner that answered
`0 m, status ok, no sources` for a gauge the Queensland agency read at 1.607 m
(evidence/part2-mcp/2026-12-29T07-48-55-106Z-paid.json). On this intent the live
grade rewards answering anything over answering correctly. That is the Part 1
measurement thesis, now confirmed on Part 2 data.

**Competition (40 entrants have submitted).**

| Entrant | Miners | Pool |
|---|---|---|
| edanteuu | 60 single-intent services on one Cloudflare Worker (54 active) | 5,605 synthetic rows (2,434 eligible) |
| boowenchen | 7 Miners | 6 adapters |
| iKid3108 | — | 750 eligible pairs |
| kellycryptos | 1 active Miner | 349 admitted rows |
| nftkingiii, georgeonweb3, XYZyrAI, xuy227606-star | 1–4 Miners each | — |

Most pool entries say their material is synthetic or AI-prepared. The rules
exclude "duplicate, paraphrased, superficial, invalid" items, and ties go to
"reference validity and reproducibility". Our rows are graded against official
sources, and 9/9 spot checks match exactly.

**Implication.** Our strongest, most defensible ground is measurement: pool
material whose references are independently checkable, on the intents our
evidence is about. Adding more Miners to the sensor intent cannot pass validation
while the pool asks for private sensors.

## 14. Switch to Miners (2026-12-29 afternoon, owner approved)

**What changed.** The owner pasted two Discord announcements ("Connect as many
valuable, working Miners as you possibly can… If you can connect ten genuinely
useful Miners, connect ten") and asked whether we were building what the judges
want. Re-reading the rules page confirmed:
- Part 2 has no Apps track.
- Miners carry half the prize money (6 × $250).
- Judges count distinct, working, independently qualified Miners.

We had zero qualifying Miners, so the owner chose to switch the remaining time to
building Miners, checking validation first.

**Validation evidence used to pick intents** (377 registrations, ids 7300–7684,
`/api/miners/{id}/validation`; scratch copy only):
- High approval rates: SSL_VERIFICATION_CERT 9/9, DNS_RECORD_LOOKUP 8/9,
  EMAIL_SECURITY 8/8, WEATHER_FORECAST 5/8, STORM_ALERT 6/9.
- SSL_VERIFICATION_CERT is deterministic with public question keys (google.com,
  github.com, expired.badssl.com, self-signed.badssl.com).
- STORM_ALERT_GENERAL failure logs show its questions name **NWS zone names**
  ("Boise Mountains area of Idaho", "Lower Lafourche"), which incumbents' geocoders
  cannot find. That is a real gap a better Miner can close.

**Rule for every Miner:** a different capability or source from the others and
from the incumbents, not a wrapper:

| Id | Repo | Intent | What is distinct |
|---|---|---|---|
| 7705 | latch-tls-verify | SSL_VERIFICATION_CERT | Own TLS handshake and chain/hostname/date checks; no SSL Labs or crt.sh |
| 7715 | latch-dns-authoritative | DNS_RECORD_LOOKUP_GENERAL | Own DNS wire client asking the zone's authoritative servers, not Google or Cloudflare DoH |
| 7722 | latch-met-forecast | WEATHER_FORECAST_GENERAL | MET Norway national forecast (commercial use allowed), not Open-Meteo's free tier |
| 7724 | latch-storm-nws | STORM_ALERT_GENERAL | NWS alerts plus gridded forecast, with an index of all 12,350 NWS zones for zone-name questions |
| 7725 | latch-mail-auth | EMAIL_SECURITY_GENERAL | SPF lookup counting (RFC 7208 limit), DMARC, DKIM, null MX, MTA-STS from authoritative DNS |
| 7726 | latch-gas-rpc | GAS_PRICE_GENERAL | Chain's own JSON-RPC at two providers with chain-id check, base fee + median tip, 14 EVM chains |

All five are hosted on Vercel (no sleep), public under Alike001, MIT, with
unit tests and live tests. The bond was 0.1 test USDC each.

The pool work continues in the background (sensor batch 2 pilot pending). It is
no longer the main track.

### 14.1 First validation results and the fix (2026-12-29, 15:00–15:40 UTC)

| Id | Result | Notes |
|---|---|---|
| 7705 TLS | **approved**, 3 of 3 | deterministic |
| 7715 DNS | **approved**, 4 of 4 | graded after the compact answer was deployed |
| 7722 forecast | rejected, 1 of 4 | our numbers were identical to approved last-mile-forecast (same MET source) |
| 7724 storm | rejected, 1 of 5 | calm places scored 0.07–0.35 where the approved Miner gave about 0; "Boston, MA" matched Boston Harbor |
| 7725 mail | rejected, 1 of 4 | lookup results were correct (checked in our logs) |
| 7726 gas | rejected, 1 of 4 | graded at 15:12 against the old long answer |

**What we found by comparing YAMLs.** We fetched the YAMLs of 13 approved Miners
on the same four intents. All have the same `intent_mapping` shape as ours, and
**all 13 declare `semantics.signal_mapping`**, most with
`reason_field: answer` or `explanation` (one plain sentence). None of our
judgment-intent YAMLs did. Our two approvals are the yes/no intents (TLS, DNS).
The storm intent's `risk_level` allows only `LOW, MODERATE, HIGH, SEVERE`, so
our `none` and `extreme` were not valid values.

**The fix, sent with `updateMiner` on the same ids (no extra bond):**
- Every Miner's default answer is short: the intent's fields, the source, and one
  plain sentence in `answer`; `?detail=full` keeps every intermediate value.
- The YAMLs declare `signal_mapping` (label = the decision field, reason = `answer`).
- Forecast: "Casablanca, Morocco" instead of the long Nominatim name; "…, with
  rain at times"; unpublished fields are left out instead of null.
- Storm: gusts under 40 km/h and rain under 5 mm add no risk; marine-only
  advisories count half for land places; city names never match marine zones;
  levels use the intent's enum.

| Id | Commit | updateMiner tx |
|---|---|---|
| 7722 | 974b131 | 0x94824f3000e642dcc1c6e66ab2565a5c603297af66912986f9dbd0b6df3d83e3 |
| 7724 | 66ac468 | 0x3bd9274c4abc3921137ea8f12916cea0c0b6d21b8eb1ce11865366b696d92795 |
| 7725 | 4f7eec0 | 0x02ce1087cf88f3f57d50ee86ad7a3a5740e8a666feb2da71d52461bd23b0a308 |
| 7726 | 9a31a0f | 0x586fc18aaaf5ec33e8244e8e116309cabfab094f51bbd85ccb8e6b99bd169f0a |

We don't know if `signal_mapping` is what the grader reads; it's the one
structural difference we found. The re-grade will tell.

### 14.2 Re-grade results (15:31 UTC) and second fix

- **7722 forecast: approved**, 3 of 4. **7724 storm: approved**, 4 of 5.
  So `signal_mapping` with a one-sentence `answer`, short place names and the
  intent's own enum values were what was missing.
- **7725 mail and 7726 gas: rejected again**, 1 of 4 each, graded against the new
  YAML (hash confirmed on the node).

We asked approved Miners the same questions the node asked us:
- **Gas.** Approved Miners report the node's `eth_gasPrice`. We reported next base
  fee + median tip, 15–20% higher on Ethereum. `gas_price_gwei` is now
  `eth_gasPrice` on every chain. The base fee and tip stay beside it, the old
  figure is `suggested_fee_gwei` under `?detail=full`, and `chain` is the short
  name ("ethereum").
- **Mail.** An approved Miner answers "No: the DNS TXT lookup for X failed with
  NXDOMAIN (there is no such name)…". Our answer now opens with Yes/No and names
  the record type actually queried (SPF and DMARC are TXT lookups).

| Id | Commit | updateMiner tx |
|---|---|---|
| 7725 | a51a403 | 0x894a28238b90c7d1d8079a09240c193779a714bbd1273b9b98ba926fa67d286c |
| 7726 | 1bbe9f8 | nonce 33; RPC dropped the receipt, on-chain hash 0x92d4f9a0… confirmed with getMiner |

### 14.3 Gas approved; mail still failing; pool pilot result (29 Dec evening)

- **7726 gas: approved**, 3 of 4, and **active** (16:02 UTC).
- **7725 mail: rejected, 0 of 4** (19:15 UTC, three hours after the update).
  Our answers to the five questions we logged match the approved Miners'
  (false-green-email-security, plain-domain-trust) in verdict and almost in wording.
  The request logs for the 19:15 run had already expired (30 minutes on the
  hosting plan), so the questions it asked are unknown. The Miner now logs each
  question and the answer it sent; one more `updateMiner` (same YAML, commit
  827c817, tx 0xd683ffac430687d3e284b6d11a668e96dab96fcb23893f44656868014385e086)
  re-triggers grading while the logs are captured.
- **Pool pilot (sensor batch 2, 10 rows): 1 admitted, 3 off_intent, 6
  needs_review.** Batch 1 ended at 294 off_intent, 199 needs_review, 4 eligible.
  The pilot did not pass, so the remaining 417 rows are not uploaded.

### 14.4 Two more Miners (29 Dec, 20:30–21:00 UTC)

Picked from the validation tally (intents where recent registrations pass) and
for fit with Latch: a machine checks what it can spend, and whether software it
deploys is exploitable.

- **Rejected after checking:**
  - VALIDATOR_PERFORMANCE: only one keyless beacon node exists (PublicNode;
    beaconcha.in and drpc need keys), so it would be a thin wrapper.
  - SERVER_UPTIME_MONITOR and API_HEALTH_CHECK: no published request or
    response contract.
  - CURRENCY_EXCHANGE_CONVERT: graded against a live rate within 0.5%, which a
    daily ECB reference can miss.
- **7773 latch-wallet-balance** (WALLET_BALANCE_CHECK_GENERAL, 5/7 approved):
  - 14 EVM mainnets plus Sepolia, Bitcoin and Solana, each read at one block
    from two providers.
  - ENS resolved on-chain.
  - Every listed issuer contract was checked on-chain for symbol and decimals.
    This found Tether's USDT0 migration on Arbitrum and Polygon, and two
    "USDC" contracts on Sepolia (Circle's, and Telegraph's test USDC).
  - Solana token balances come from one provider, because no other keyless
    RPC serves getTokenAccountsByOwner; the answer says so.
  - Tx 0x7d7ec216a3154f83cc8d926a326cecd76ecefa9a541e76e9a3ad2fa7fb69d842.
- **7774 latch-cve-priority** (CVE_LOOKUP_CVSS, 5/5 approved; deterministic on
  four CVEs):
  - Sources: NVD, the CVE record, CISA KEV and FIRST EPSS.
  - Falls back to the CNA's or CISA's score when NVD rate-limits.
  - Stated patch-priority rule.
  - Tx 0x287e7b87bf99ea5ed0f3f5527c943e85cfd345b9b225c7ffc390c1eff8b97c47.
  - An approved competitor (false-green-cve-score) reads the same four sources.
    Ours differs by labelling each score's scorer and adding the priority rule.

### 14.5 Serving Telegraph Cascade (30 Dec)

- **What Cascade asks.** The live app's incident data
  (`telegraph-cascade.vercel.app/data/cascade-seed.js`) records each Telegraph ask
  it makes, with the Miner, cost and receipt. The intents it asks:
  - VULNERABILITY_TRIAGE_GENERAL ("Triage CVE-2024-3094 with NVD CVSS v3.1, FIRST
    EPSS exploitation probability and CISA KEV status");
  - THREAT_INTELLIGENCE_INDICATOR;
  - URL_SAFE_GENERAL;
  - SERVER_UPTIME_MONITOR_GENERAL;
  - STOCK_PRICE_ASX_EQUITY;
  - MACRO_ECONOMIC_INDICATOR_GENERAL;
  - SHIP_RATE_ETA_GENERAL;
  - INVOICE_LEDGER_RECONCILE_GENERAL;
  - WAREHOUSE_INVENTORY_GENERAL.
- **Why it matters.** Cascade's headline scenario ("a cyber alert lands: do you
  reroute the refrigerated truck?") is the Latch Part 1 dispatch decision.
- **What we changed.** Miner 7774 now also serves VULNERABILITY_TRIAGE_GENERAL at
  `/triage`: the same NVD, KEV and EPSS answer, with the score as
  `cvss_base_score`.
  - Of the 64 registered Miners for that intent, 7464 is the only recent approval
    we found.
  - Commit 3c514ec; updateMiner tx
    0xa57ef2f7bd4bd5da3d58ee4092577f09ef1180ef8e27398c109fb78bf7da0866 (nonce 37).
  - The bond now covers 10 intents.
- **What we chose not to do.** No new Miner and no own Cascade app: the same
  service under a second intent counts once, and Cascade has no Part 2 prize.

### 14.6 Unemployment-rate Miner 7865 (30 Dec)

- **Why this intent.** Cascade asks MACRO_ECONOMIC_INDICATOR_GENERAL. Of the 60
  registered Miners, 18 are approved and 3 rejected (checked 30 Dec), so it is
  crowded but passable; the scored field is one number (`rate_pct`, World Bank
  SL.UEM.TOTL.ZS).
- **What it adds.** The ILO's own current release for the same year beside the
  World Bank figure, survey or model. In December 2026 the World Bank still had
  an older ILO vintage (Germany 2023: 3.071% against the ILO's Nov. 2026 2.978%).
  `rate_pct` stays the World Bank figure the intent names.
- **Record.** Repo https://github.com/Alike001/latch-macro-unemployment, commit
  369c840; registerMiner tx
  0xad71843f2810bd1e34d9cd8004dd8835ad456f17e0a186cfa0452356a2c15ff4; YAML sha
  0xbe3fb79b…caa55 (matches the pinned raw URL).

### 14.7 URL-safety Miner 7869 (30 Dec)

- **Why this intent.** Cascade asks URL_SAFE_GENERAL; 19 approved and 3 rejected
  of 36 registered (checked 30 Dec). Scored field: `detections`.
- **What it adds.** Only lists whose terms allow paid use (OpenPhish's community
  feed, used by approved competitors, is non-commercial). A whole shared host
  (bit.ly, sites.google.com, 000webhostapp.com) is never flagged: before this
  rule Phishing.Database flagged every bit.ly link.
- **Record.** Repo https://github.com/Alike001/latch-url-safety, commit bef6659;
  registerMiner tx
  0x7094a184e86466d7a0db56ba61e16d718f14f8f93cc8d8c688132d723643649a; YAML sha
  0xe018cf7e…09ef17 (matches the pinned raw URL).

### 14.8 Company-registry Miner 7887 and the URL-safety mapping (31 Dec)

- **URL safety 7869.** A paid MCP ask returned `url` and `summary` as missing: the YAML
  mapped only `detections`. updateMiner (nonce 46) mapped all four fields; re-approved
  4 of 5 at 05:49 UTC.
- **Why company registry.** 25 approved, 1 rejected of 56 (31 Dec). The useful need is
  a counterparty check before paying a supplier. The approved leader (7840) reads the
  same national registers and GLEIF, and calls Wirecard, FTX and Lehman "active" with a
  caveat, since GLEIF keeps the last-reported status. Ours checks a lapsed LEI against
  Wikidata's dissolution record (P576 by P1278) and answers No when both agree, and it
  resolves short names (BMW AG) through Wikidata's LEI.
- **Record.** Repo https://github.com/Alike001/latch-company-registry, commit c45f9ff;
  registerMiner tx 0x76039d6d79e4b707522102d97b0d2ec13769cef314bacf15a394cea6bf175a7d;
  YAML sha 0x38edb962…7554a (matches the pinned raw URL). All six intent fields mapped.
