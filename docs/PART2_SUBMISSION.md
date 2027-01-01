# Season II Part 2: final entry

Copy each section into the matching part of https://anjoman.ai/dashboard/submit.
The headings follow the rules' "Submit your work" list (items 1–5).

## 1. Entrant, track, missions, inventory

- **Entrant:** Hammed Ali Oyeleye (GitHub `Alike001`), individual.
- **Wallet (Ethereum Sepolia):** `0x95dC03c1F3937341aEa4943fC5376085fDffBEba`
- **Main track: Miners.** Also listed: Evaluation Pool Material (§5).
- **Missions:** 11 Autonomous Systems (bounties#199, primary), 18 Science &
  Engineering (bounties#268), 12 Mining & Power (bounties#200).

Each Miner is its own public repository and service with its own data source, on a
different intent. None wraps another Miner or a gas/weather/DNS aggregator site.

| Id | Miner | Intent | Source it reads itself | Validation |
|---|---|---|---|---|
| 7705 | [latch-tls-verify](https://github.com/Alike001/latch-tls-verify) | `SSL_VERIFICATION_CERT` | Its own TLS handshake: chain to the Mozilla roots, hostname, validity dates | approved, 3 of 3 |
| 7715 | [latch-dns-authoritative](https://github.com/Alike001/latch-dns-authoritative) | `DNS_RECORD_LOOKUP_GENERAL` | Its own DNS wire client asking the zone's authoritative nameservers (no public resolver) | approved, 4 of 4 |
| 7722 | [latch-met-forecast](https://github.com/Alike001/latch-met-forecast) | `WEATHER_FORECAST_GENERAL` | MET Norway Locationforecast 2.0 (national weather service, CC BY 4.0) | approved, 3 of 4 |
| 7724 | [latch-storm-nws](https://github.com/Alike001/latch-storm-nws) | `STORM_ALERT_GENERAL` | US National Weather Service alerts and gridded forecast, with an index of all 12,350 NWS zones | approved, 4 of 5 |
| 7726 | [latch-gas-rpc](https://github.com/Alike001/latch-gas-rpc) | `GAS_PRICE_GENERAL` | Each chain's own JSON-RPC at two providers, chain id checked; 14 EVM chains | approved, 3 of 4 (active) |
| 7725 | [latch-mail-auth](https://github.com/Alike001/latch-mail-auth) | `EMAIL_SECURITY_GENERAL` | SPF (with the RFC 7208 10-lookup count), DMARC, DKIM, MTA-STS, TLS-RPT from authoritative DNS | Not approved: 2 of 5 on four attempts (30 Dec, last 18:49 UTC). Every lookup_ok matched Google DNS; only the answer wording changed between attempts. |
| 7773 | [latch-wallet-balance](https://github.com/Alike001/latch-wallet-balance) | `WALLET_BALANCE_CHECK_GENERAL` | 16 chains read at one stated block from two independent nodes each (PublicNode and dRPC; mempool.space and Blockstream; Solana Labs); ENS resolved on-chain; issuer token contracts verified on-chain | Approved, 3 of 5 (29 Dec 21:03 UTC) |
| 7774 | [latch-cve-priority](https://github.com/Alike001/latch-cve-priority) | `CVE_LOOKUP_CVSS`, `VULNERABILITY_TRIAGE_GENERAL` (added 30 Dec for Telegraph Cascade) | NIST NVD, the CVE Program record, CISA KEV and FIRST EPSS; every score labelled by its scorer; stated patch-priority rule | CVE_LOOKUP_CVSS approved, 4 of 4 (29 Dec), re-confirmed 1 of 1 after the update (30 Dec 08:08 UTC); VULNERABILITY_TRIAGE_GENERAL approved, 2 of 3 (30 Dec 19:16 UTC) |
| 7852 | [latch-threat-intel](https://github.com/Alike001/latch-threat-intel) | `THREAT_INTELLIGENCE_INDICATOR` (asked by Telegraph Cascade) | IPv4 against IPsum, Spamhaus DROP, Feodo, Emerging Threats and CINS Army; a Tor exit is context, never malicious alone; domains and URL hosts across two protective resolvers (Cloudflare 1.1.1.2, Quad9) against unfiltered DNS; CVEs against CISA KEV; every list licensed for paid use | Approved, 4 of 4 (30 Dec 19:12 UTC) |
| 7853 | [latch-token-supply](https://github.com/Alike001/latch-token-supply) | `TOKEN_TOTAL_SUPPLY_VERIFY_GENERAL` | totalSupply() at one block from two nodes on 14 EVM chains and Sepolia; SPL and SOL supply on Solana; BTC from the subsidy schedule; Circle's native USDC summed across chains without double-counting bridged copies | Approved, 3 of 4 (30 Dec 15:43 UTC, after a fix: first try 15:34 refused symbols outside its own list) |
| 7865 | [latch-macro-unemployment](https://github.com/Alike001/latch-macro-unemployment) | `MACRO_ECONOMIC_INDICATOR_GENERAL` (asked by Telegraph Cascade) | World Bank SL.UEM.TOTL.ZS with its WDI update date; the ILO's own current release (ILOSTAT) for the same country and year beside it, survey or model; ambiguous countries and other indicators refused | Approved, 3 of 5 (30 Dec 20:09 UTC) |
| 7869 | [latch-url-safety](https://github.com/Alike001/latch-url-safety) | `URL_SAFE_GENERAL` (asked by Telegraph Cascade) | CERT Polska Warning List, Phishing.Database and The Block List Project (terms allow paid use) plus Cloudflare 1.1.1.2 and Quad9 against unfiltered DNS; each flagging source named; whole shared hosts never flagged | Approved, 4 of 5 (30 Dec 20:51 UTC); re-approved 4 of 5 (31 Dec 05:49 UTC) after mapping url, verdict and summary for buyers |
| 7887 | [latch-company-registry](https://github.com/Alike001/latch-company-registry) | `CORPORATE_REGISTRY_LOOKUP_GENERAL` | National registers of Norway (Brønnøysund), France (INSEE Sirene) and Finland (PRH) where they apply; GLEIF everywhere else, with the LEI's own status kept apart; a lapsed LEI checked against Wikidata dissolution records; ambiguous names refused | Approved, 3 of 4 (31 Dec 06:15 UTC) |
| 7658 | [latch-au-water](https://github.com/Alike001/latch-au-water) | `SENSOR_TELEMETRY_VERIFY_GENERAL` | Victorian and Queensland water agencies | rejected (§5), listed for review only |

## 2. Artifacts, versions, reproduction, network

- Every Miner repo: MIT, `npm ci && npm test` (offline unit tests on recorded
  fixtures), `LIVE=1 npm test` where live tests exist, `npm run serve` for a local
  server. Each README states its method, refusals and what it does not check.
- Hosting: Vercel serverless (no sleep). Live URLs are `https://<repo>.vercel.app`.
- Each Miner's YAML is pinned on-chain at a commit-specific raw GitHub URL, with its
  SHA-256; the current commit and tx of every update are in
  `docs/PART2_STRATEGY.md` §14.1–14.3.
- Every answer is short by default (the intent's fields, the source, one plain
  sentence in `answer`); `&detail=full` returns every intermediate value.
- Network: Ethereum Sepolia testnet, main node devnode.telegraphprotocol.com. No
  real-money use.

## 3. Demo and evidence

- Demo video (3:03, 1080p, synthetic narration): https://youtu.be/DfrpUMuH_Nc.
- Bounty comment: https://github.com/telegraphprotocol/bounties/issues/199#issuecomment-8285213974. X thread: https://x.com/IamAlikeX/status/2139039639982030943. Anjoman form submitted 1 Jan 2027: 14 Miners and 450 pool rows. Narration and how it was made: `docs/PART2_DEMO_SCRIPT.md`.
- Validation record for each Miner: `GET https://devnode.telegraphprotocol.com/api/miners/<id>/validation`.
- Error cases each Miner shows instead of guessing: unknown host, place or chain
  (`404`), non-EVM chain (`422`), IP or private address for TLS (`400`), handshake
  timeout (`504`), upstream failure (`502`). A storm zone name shared by several US
  states is not matched to any one of them; the place goes to the geocoder instead,
  and the answer names the place it resolved to.
- Costs: 0.1 test USDC bond per Miner (refundable), Sepolia gas, $0 data (MET
  Norway CC BY 4.0, NWS public domain, public RPC and Esplora, Coinbase public spot
  price, NVD, CVE.org, CISA KEV and FIRST EPSS, all public).

## 4. MCP usage evidence

Run on 29 Dec 2026, 21:09–21:11 UTC, by `scripts/part2-mcp-miners.ts`. The client is
the official MCP SDK. The server is `@telegraphprotocol/telegraph-protocol-mcp` 2.4.5
in wallet mode, paying from Sepolia escrow.

The scenario is a Latch controller about to dispatch a delivery and settle on-chain.
It buys each fact it lacks with `telegraph_ask_miner`. Record:
`evidence/part2-mcp/2026-12-29T21-11-36-180Z-miners-paid.json`.

| Need | Miner that answered | Answer | Cost | Receipt |
|---|---|---|---|---|
| Storm before dispatch | 7724 latch-storm-nws | Miami, FL next 24 h: LOW, risk 0, gust 30 km/h, rain 0.3 mm | $0.01 | `0xd9324d3b…bc963` |
| Route and cooling load | 7722 latch-met-forecast | 13.3–19.5 °C, cloudy with rain at times (precipitation probability: not published by MET Norway, reported missing) | $0.01 | `0x0afb6549…306f1` |
| Settlement cost | 7726 latch-gas-rpc | Ethereum 0.1362 gwei, transfer $0.0044 | $0.01 | `0x8c3e1d0f…d8ba1` |
| Endpoint resolves | 7715 latch-dns-authoritative | devnode.telegraphprotocol.com has A records | $0.01 | `0x9158df39…8adf5` |
| Endpoint certificate | 7705 latch-tls-verify | certificate valid | $0.01 | `0xfc6bd951…f59fc3` |
| Own balance | 7773 latch-wallet-balance | 21:11: `miner_not_found` (approved, not yet active). Repeated 30 Dec 05:36 once active: 3.6 test USDC on Sepolia, every field `ok` | $0.01 | `0xf2e9ff50…4928b` |
| Is the log library it deploys exploitable | 7774 latch-cve-priority | 30 Dec 05:37: CVE-2021-44228 scores 10. The first try sent params and got `invalid_params`: this intent takes the CVE in the question | $0.01 | `0x6e8ed50f…60490` |
| Same gas question, open market (`telegraph_ask`) | 6496 TrapTest Verity, chosen by the network | 0.1370 gwei, about 0.6% from ours | $0.01 | `0x155fd4b1…75c6a` |

- Escrow spendable went from 0.17 to 0.11 USDC (0.06 billed), then to 0.09 after the
  two later asks. Records:
  `evidence/part2-mcp/2026-12-30T05-36-50-413Z-miners-paid.json` and
  `evidence/part2-mcp/2026-12-30T05-37-24-235Z-miners-paid.json`.
- Every returned field was `ok`, except MET's precipitation probability, which is
  reported as missing.
- `telegraph_find_miners` returned "terminated" from the node on every call; this
  is recorded as is.

Second run, 31 Dec 2026 05:35 UTC, same script, for the four Miners approved on 30 Dec
(`evidence/part2-mcp/2026-12-31T05-35-36-818Z-miners-paid.json`):

| Why the controller asks | Miner | Answer | Cost | Receipt |
| --- | --- | --- | --- | --- |
| An unknown IP is probing the telemetry gateway | 7852 latch-threat-intel | 185.220.101.4 malicious: true | $0.01 | `0xc95aba36…583854` |
| Is a carrier's tracking link safe to open | 7869 latch-url-safety | malware.wicar.org test URL: Malicious, 3 detections | $0.01 | `0x4d531fbc…19b8bf` |
| Check the settlement stablecoin before a large payment | 7853 latch-token-supply | USDC on Base: 4,285,988,193.06 | $0.01 | `0xdf244e84…c3a59b` |
| Size the Johannesburg depot's staffing plan | 7865 latch-macro-unemployment | South Africa 2024: 32.279% | $0.01 | `0xf2e0fa8f…551b31` |

- Escrow spendable went from 0.09 to 0.05 USDC (0.04 unbilled).
- `telegraph_find_miners` found each Miner by slug this time.
- URL safety returned `url` and `summary` as missing: the YAML maps only the scored
  `detections` (and the network fills `verdict`), so a buyer through Telegraph gets the
  count and verdict, not the sentence. Recorded as is.

Third run, 31 Dec 2026 07:15 UTC, the demo video's delivery scenario: eight asks in one run,
all paid, including the company-registry Miner 7887 once it was active
(`evidence/part2-mcp/2026-12-31T07-15-45-260Z-miners-paid.json`):

| Why the controller asks | Miner | Answer | Cost | Receipt |
| --- | --- | --- | --- | --- |
| Hold the dispatch if a storm is coming | 7724 latch-storm-nws | Miami: MODERATE (0.3), Rip Current Statement | $0.01 | `0xb19e6b37…a97a61` |
| Know what the on-chain settlement will cost | 7726 latch-gas-rpc | 0.07911 gwei, a transfer ≈ $0.00272 | $0.01 | `0x0a1d765c…2654b6` |
| Check its own spending balance before buying more | 7773 latch-wallet-balance | 2.88 test USDC; both nodes agree | $0.01 | `0x30251009…f0658c` |
| Confirm the telemetry endpoint it reports to resolves | 7715 latch-dns-authoritative | A 13.237.89.59 (authoritative) | $0.01 | `0x029b4149…10aa82` |
| Confirm that endpoint's TLS certificate is valid before sending data | 7705 latch-tls-verify | valid; 74 days left | $0.01 | `0x2f21045f…de7cbc` |
| An unknown IP is probing the telemetry gateway: block it or not | 7852 latch-threat-intel | 185.220.101.4 malicious (IPsum; Tor exit relay) | $0.01 | `0x1d80f58d…f9b1b7` |
| A carrier emailed a tracking link: is it safe for the operator to open | 7869 latch-url-safety | Malicious, 3 of 5 sources | $0.01 | `0xef5df547…a4919b` |
| Before paying a new supplier, check that it is a registered, active company | 7887 latch-company-registry | Wirecard AG: not active (GLEIF last-reported ACTIVE, LEI LAPSED; Wikidata dissolved 2020-09-03) | $0.01 | `0xec2a6aae…af246f` |

- Escrow spendable went from 0.30 to 0.22 USDC (0.08 unbilled). Escrow was funded with
  0.1 and 0.2 test USDC from the wallet beforehand with the official CLI's `fund`
  (txs `0x0a593493bae3c0552a500617d802a0ff3b6cae299f3659a88fbcf983c7a48e60`;
  `0xe0fbfb1efb94915f045f3c772cac0ab0fa47c01807077816b9f4d5b0c80cd44c` and
  `0x279c0738ea5fb27ef1fadd030fef83885591bb33fb531267ec520ab6677230da`).
- An earlier attempt at 06:30 UTC (`2026-12-31T06-30-03-290Z-miners-paid.json`) paid
  five asks, then got "payment required" with 0.10 USDC still spendable, and 7887 was
  "miner_not_found" because it was not active yet. Kept as is.

Earlier record (Mission 11, sensor intent):
`evidence/part2-mcp/2026-12-29T07-48-55-106Z-paid.json`. Miner 6945 answered
`value 0 m` with no source for a Queensland gauge that read 1.607 m.

Consent: the public repositories and this evidence may be showcased.

## 5. Track details

**What we learned from validation.** The first versions of forecast, storm, mail and
gas returned correct numbers and were rejected. Approved Miners on the same intents
all declare `signal_mapping` with a one-sentence answer; the storm intent only
allows `LOW, MODERATE, HIGH, SEVERE`; approved gas Miners report the node's
`eth_gasPrice`. Fixing those (not the data) is what got them approved. The full
record is in `docs/PART2_STRATEGY.md` §14.

**Pool material (secondary).** `GRID_POWER_PRICE_GENERAL` batches 1–2 (139 + 61
rows) and `SENSOR_TELEMETRY_VERIFY_GENERAL` batch 1 (497 rows). On 29 Dec the
sensor rows stood at 294 rejected off-intent, 199 in review and 4 eligible; the
batch 2 pilot admitted 1 of 10, so the remaining 417 rows were not uploaded.
Generators and manifests: `evalpool/`. Rows themselves are not public.

**Miner 7658 (latch-au-water).** Rejected (`no answer to 4 of 4`): the intent's
questions ask about private factory sensors, and the service refuses rather than
invents. Listed so reviewers can test it, not counted on to qualify.

**Limitations.** Testnet only. The forecast's precipitation probability and gusts
exist only where MET publishes them (Nordic area). Storm alerts are official only in
NWS coverage; elsewhere the score uses MET forecast wind and rain. Gas transfer fees
on OP Stack chains exclude the L1 data fee. TLS does not check revocation (OCSP/CRL).
