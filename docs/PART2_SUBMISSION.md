# Season II Part 2: final entry (draft; ⟨…⟩ is filled in before submitting)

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
| 7725 | [latch-mail-auth](https://github.com/Alike001/latch-mail-auth) | `EMAIL_SECURITY_GENERAL` | SPF (with the RFC 7208 10-lookup count), DMARC, DKIM, MTA-STS, TLS-RPT from authoritative DNS | ⟨result⟩ |
| 7773 | [latch-wallet-balance](https://github.com/Alike001/latch-wallet-balance) | `WALLET_BALANCE_CHECK_GENERAL` | 16 chains read at one stated block from two independent nodes each (PublicNode and dRPC; mempool.space and Blockstream; Solana Labs); ENS resolved on-chain; issuer token contracts verified on-chain | ⟨result⟩ |
| 7774 | [latch-cve-priority](https://github.com/Alike001/latch-cve-priority) | `CVE_LOOKUP_CVSS` | NIST NVD, the CVE Program record, CISA KEV and FIRST EPSS; every score labelled by its scorer; stated patch-priority rule | ⟨result⟩ |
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

- Demo video (⟨duration⟩): ⟨link⟩. Script: `docs/PART2_DEMO_SCRIPT.md`.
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

⟨One paid `telegraph_ask` per approved intent through
`@telegraphprotocol/telegraph-protocol-mcp`, recording which Miner answered, cost and
receipt.⟩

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
