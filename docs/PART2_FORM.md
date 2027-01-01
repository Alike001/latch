# Part 2 form: every field for every Miner

Same for every Miner: Demo (optional) = https://youtu.be/DfrpUMuH_Nc


==================== 7705 latch-tls-verify ====================

[Project name]
Latch TLS certificate check — Miner 7705

[GitHub repository]
https://github.com/Alike001/latch-tls-verify

[Working links and reviewer access]
https://latch-tls-verify.vercel.app/verify?host=github.com

[Missions — tick]
Autonomous Systems; Business & Commerce

[Contribution inventory]
Miner 7705 (latch-tls-verify) — intent SSL_VERIFICATION_CERT.
Quality: Telegraph validation approved, 3 of 3.
Availability: https://latch-tls-verify.vercel.app (Vercel serverless, always on); floor price $0.01 test USDC per answer; Ethereum Sepolia testnet.
Serving conditions: answers only from its named primary source; refuses input it can't check instead of guessing; every answer carries its source and time.

[Consumption claims (optional)]
Bought by the Latch dispatch controller (our own app, not independent) through Telegraph MCP in the paid runs listed under MCP usage evidence. No independent consumers are claimed.

[MCP usage evidence]
Telegraph MCP @telegraphprotocol/telegraph-protocol-mcp 2.4.5 (wallet/escrow mode) driven by the official MCP SDK client (scripts/part2-mcp-miners.ts in the Latch repo), Ethereum Sepolia testnet. telegraph_find_miners found latch-tls-verify by slug; telegraph_ask_miner sent {"host": "devnode.telegraphprotocol.com"} and paid $0.01 test USDC from escrow.
Returned: certificate_valid true: "Certificate chains to a trusted root, matches the host and is within its validity period" (issuer YR2, 74 days remaining).
Receipt: 0x2f21045f3080243f9b2e8ee925da7732d031df82ae491290443590c095de7cbc
Evidence: https://github.com/Alike001/latch/blob/main/evidence/part2-mcp/2026-12-31T07-15-45-260Z-miners-paid.json

[How to run it]
Try it (no key, no wallet): curl -s "https://latch-tls-verify.vercel.app/verify?host=github.com"
Expected: certificate_valid true, with issuer, days left and chain.
Run locally: git clone https://github.com/Alike001/latch-tls-verify && cd latch-tls-verify && npm ci && npm test (offline, on recorded responses); npm run serve for a local server.
Through Telegraph: telegraph_ask_miner with miner "latch-tls-verify", $0.01 test USDC per answer, Ethereum Sepolia.
Known limits: Revocation (OCSP/CRL) is not checked. A revoked but otherwise valid certificate reads as valid. The answer says so in not_checked.; One vantage point (Vercel's region); port 443 only.

[Reproduction and test evidence]
npm test: 5 offline tests pass on recorded source responses (run 1 Jan 2027); LIVE=1 npm test adds live tests.
Telegraph's own validator: approved, 3 of 3 — check: https://devnode.telegraphprotocol.com/api/miners/7705/validation
Refusals and limits are listed in the README. Demo video with real inputs, results, refusals and costs: https://youtu.be/DfrpUMuH_Nc
Full entry: https://github.com/Alike001/latch/blob/main/docs/PART2_SUBMISSION.md

[Short public summary]
Is this host's TLS certificate valid right now? Verified by the Miner's own handshake against the Mozilla roots. Open source (MIT), Telegraph Miner 7705 for SSL_VERIFICATION_CERT. Try it with the curl above or through Telegraph MCP.

[Links (optional) — one per line]
https://youtu.be/DfrpUMuH_Nc
https://github.com/Alike001/latch-tls-verify#readme
https://github.com/Alike001/latch
https://github.com/Alike001/latch/blob/main/docs/PART2_SUBMISSION.md


==================== 7715 latch-dns-authoritative ====================

[Project name]
Latch Authoritative DNS lookup — Miner 7715

[GitHub repository]
https://github.com/Alike001/latch-dns-authoritative

[Working links and reviewer access]
https://latch-dns-authoritative.vercel.app/lookup?name=github.com&record_type=MX

[Missions — tick]
Autonomous Systems; Business & Commerce

[Contribution inventory]
Miner 7715 (latch-dns-authoritative) — intent DNS_RECORD_LOOKUP_GENERAL.
Quality: Telegraph validation approved, 4 of 4.
Availability: https://latch-dns-authoritative.vercel.app (Vercel serverless, always on); floor price $0.01 test USDC per answer; Ethereum Sepolia testnet.
Serving conditions: answers only from its named primary source; refuses input it can't check instead of guessing; every answer carries its source and time.

[Consumption claims (optional)]
Bought by the Latch dispatch controller (our own app, not independent) through Telegraph MCP in the paid runs listed under MCP usage evidence. No independent consumers are claimed.

[MCP usage evidence]
Telegraph MCP @telegraphprotocol/telegraph-protocol-mcp 2.4.5 (wallet/escrow mode) driven by the official MCP SDK client (scripts/part2-mcp-miners.ts in the Latch repo), Ethereum Sepolia testnet. telegraph_find_miners found latch-dns-authoritative by slug; telegraph_ask_miner sent {"name": "devnode.telegraphprotocol.com", "record_type": "A"} and paid $0.01 test USDC from escrow.
Returned: Yes: devnode.telegraphprotocol.com has 1 A record: 13.237.89.59.
Receipt: 0x029b41493cbe7b81e8aefa308582888846f5164a389179ce6ae1bb32fe10aa82
Evidence: https://github.com/Alike001/latch/blob/main/evidence/part2-mcp/2026-12-31T07-15-45-260Z-miners-paid.json

[How to run it]
Try it (no key, no wallet): curl -s "https://latch-dns-authoritative.vercel.app/lookup?name=github.com&record_type=MX"
Expected: the MX records as the zone's own nameservers publish them.
Run locally: git clone https://github.com/Alike001/latch-dns-authoritative && cd latch-dns-authoritative && npm ci && npm test (offline, on recorded responses); npm run serve for a local server.
Through Telegraph: telegraph_ask_miner with miner "latch-dns-authoritative", $0.01 test USDC per answer, Ethereum Sepolia.
Known limits: IPv4 transport only: nameservers are reached at their A addresses.; DNSSEC signatures are not validated. DS and DNSKEY records are returned as published.

[Reproduction and test evidence]
npm test: 9 offline tests pass on recorded source responses (run 1 Jan 2027); LIVE=1 npm test adds live tests.
Telegraph's own validator: approved, 4 of 4 — check: https://devnode.telegraphprotocol.com/api/miners/7715/validation
Refusals and limits are listed in the README. Demo video with real inputs, results, refusals and costs: https://youtu.be/DfrpUMuH_Nc
Full entry: https://github.com/Alike001/latch/blob/main/docs/PART2_SUBMISSION.md

[Short public summary]
DNS records read straight from a zone's authoritative nameservers, never a public resolver's cache. Open source (MIT), Telegraph Miner 7715 for DNS_RECORD_LOOKUP_GENERAL. Try it with the curl above or through Telegraph MCP.

[Links (optional) — one per line]
https://youtu.be/DfrpUMuH_Nc
https://github.com/Alike001/latch-dns-authoritative#readme
https://github.com/Alike001/latch
https://github.com/Alike001/latch/blob/main/docs/PART2_SUBMISSION.md


==================== 7722 latch-met-forecast ====================

[Project name]
Latch Weather forecast (MET Norway) — Miner 7722

[GitHub repository]
https://github.com/Alike001/latch-met-forecast

[Working links and reviewer access]
https://latch-met-forecast.vercel.app/forecast?location=Reykjavik,%20Iceland&window_hours=24

[Missions — tick]
Autonomous Systems; Resources and Agriculture

[Contribution inventory]
Miner 7722 (latch-met-forecast) — intent WEATHER_FORECAST_GENERAL.
Quality: Telegraph validation approved, 3 of 4.
Availability: https://latch-met-forecast.vercel.app (Vercel serverless, always on); floor price $0.01 test USDC per answer; Ethereum Sepolia testnet.
Serving conditions: answers only from its named primary source; refuses input it can't check instead of guessing; every answer carries its source and time.

[Consumption claims (optional)]
Bought by the Latch dispatch controller (our own app, not independent) through Telegraph MCP in the paid runs listed under MCP usage evidence. No independent consumers are claimed.

[MCP usage evidence]
Telegraph MCP @telegraphprotocol/telegraph-protocol-mcp 2.4.5 (wallet/escrow mode) driven by the official MCP SDK client (scripts/part2-mcp-miners.ts in the Latch repo), Ethereum Sepolia testnet. telegraph_find_miners found latch-met-forecast by slug; telegraph_ask_miner sent {"location": "Miami, FL", "window_hours": 24} and paid $0.01 test USDC from escrow.
Returned: Forecast for Miami, Florida, United States, next 24 hours: high 19.5 °C, low 13.3 °C, cloudy, with rain at times, 1.7 mm of precipitation, wind up to 28 km/h.
Receipt: 0x0afb6549722b425be92777ccafd657df234a5d23204cab337a4aa6f0ceb306f1
Evidence: https://github.com/Alike001/latch/blob/main/evidence/part2-mcp/2026-12-29T21-11-36-180Z-miners-paid.json

[How to run it]
Try it (no key, no wallet): curl -s "https://latch-met-forecast.vercel.app/forecast?location=Reykjavik,%20Iceland&window_hours=24"
Expected: temperature, wind, gusts and precipitation for the next 24 h, with the forecast time.
Run locally: git clone https://github.com/Alike001/latch-met-forecast && cd latch-met-forecast && npm ci && npm test (offline, on recorded responses); npm run serve for a local server.
Through Telegraph: telegraph_ask_miner with miner "latch-met-forecast", $0.01 test USDC per answer, Ethereum Sepolia.
Known limits: An ambiguous name ("Springfield") resolves to OpenStreetMap's top match. Add the country, or pass lat,lon.; A forecast is a model, not an observation.

[Reproduction and test evidence]
npm test: 10 offline tests pass on recorded source responses (run 1 Jan 2027).
Telegraph's own validator: approved, 3 of 4 — check: https://devnode.telegraphprotocol.com/api/miners/7722/validation
Refusals and limits are listed in the README. Demo video with real inputs, results, refusals and costs: https://youtu.be/DfrpUMuH_Nc
Full entry: https://github.com/Alike001/latch/blob/main/docs/PART2_SUBMISSION.md

[Short public summary]
A forecast for any place from MET Norway, the national weather service, with its source and forecast time. Open source (MIT), Telegraph Miner 7722 for WEATHER_FORECAST_GENERAL. Try it with the curl above or through Telegraph MCP.

[Links (optional) — one per line]
https://youtu.be/DfrpUMuH_Nc
https://github.com/Alike001/latch-met-forecast#readme
https://github.com/Alike001/latch
https://github.com/Alike001/latch/blob/main/docs/PART2_SUBMISSION.md


==================== 7724 latch-storm-nws ====================

[Project name]
Latch Storm risk (US National Weather Service) — Miner 7724

[GitHub repository]
https://github.com/Alike001/latch-storm-nws

[Working links and reviewer access]
https://latch-storm-nws.vercel.app/storm?location=Miami,%20Florida

[Missions — tick]
Autonomous Systems; Consumer Automation

[Contribution inventory]
Miner 7724 (latch-storm-nws) — intent STORM_ALERT_GENERAL.
Quality: Telegraph validation approved, 4 of 5.
Availability: https://latch-storm-nws.vercel.app (Vercel serverless, always on); floor price $0.01 test USDC per answer; Ethereum Sepolia testnet.
Serving conditions: answers only from its named primary source; refuses input it can't check instead of guessing; every answer carries its source and time.

[Consumption claims (optional)]
Bought by the Latch dispatch controller (our own app, not independent) through Telegraph MCP in the paid runs listed under MCP usage evidence. No independent consumers are claimed.

[MCP usage evidence]
Telegraph MCP @telegraphprotocol/telegraph-protocol-mcp 2.4.5 (wallet/escrow mode) driven by the official MCP SDK client (scripts/part2-mcp-miners.ts in the Latch repo), Ethereum Sepolia testnet. telegraph_find_miners found latch-storm-nws by slug; telegraph_ask_miner sent {"location": "Miami, FL", "window_hours": 24} and paid $0.01 test USDC from escrow.
Returned: Storm risk for Miami, Florida, United States, next 24 hours: moderate (0.3). 1 NWS alert in force: Rip Current Statement; peak gusts 37 km/h, 0.4 mm precipitation.
Receipt: 0xb19e6b373701d45de12502dd5308318c54cc6666939428e22d2d795670a97a61
Evidence: https://github.com/Alike001/latch/blob/main/evidence/part2-mcp/2026-12-31T07-15-45-260Z-miners-paid.json

[How to run it]
Try it (no key, no wallet): curl -s "https://latch-storm-nws.vercel.app/storm?location=Miami,%20Florida"
Expected: LOW / MODERATE / HIGH / SEVERE with the NWS alerts in force.
Run locally: git clone https://github.com/Alike001/latch-storm-nws && cd latch-storm-nws && npm ci && npm test (offline, on recorded responses); npm run serve for a local server.
Through Telegraph: telegraph_ask_miner with miner "latch-storm-nws", $0.01 test USDC per answer, Ethereum Sepolia.
Known limits: Outside the US, no official warnings are read. The score rests on forecast wind and rain only, and coverage says so. MET Norway publishes gusts only for the Nordic area; elsewhere sustained wind stands in at a lower weight.; A zone's forecast is taken at the mean of its boundary points, which is one grid cell for a whole zone.

[Reproduction and test evidence]
npm test: 11 offline tests pass on recorded source responses (run 1 Jan 2027).
Telegraph's own validator: approved, 4 of 5 — check: https://devnode.telegraphprotocol.com/api/miners/7724/validation
Refusals and limits are listed in the README. Demo video with real inputs, results, refusals and costs: https://youtu.be/DfrpUMuH_Nc
Full entry: https://github.com/Alike001/latch/blob/main/docs/PART2_SUBMISSION.md

[Short public summary]
Storm risk for a place from the alerts and forecast the US National Weather Service publishes, with the alerts named. Open source (MIT), Telegraph Miner 7724 for STORM_ALERT_GENERAL. Try it with the curl above or through Telegraph MCP.

[Links (optional) — one per line]
https://youtu.be/DfrpUMuH_Nc
https://github.com/Alike001/latch-storm-nws#readme
https://github.com/Alike001/latch
https://github.com/Alike001/latch/blob/main/docs/PART2_SUBMISSION.md


==================== 7726 latch-gas-rpc ====================

[Project name]
Latch EVM gas price — Miner 7726

[GitHub repository]
https://github.com/Alike001/latch-gas-rpc

[Working links and reviewer access]
https://latch-gas-rpc.vercel.app/gas?chain=ethereum

[Missions — tick]
Web3 Native and DeFi; Autonomous Systems

[Contribution inventory]
Miner 7726 (latch-gas-rpc) — intent GAS_PRICE_GENERAL.
Quality: Telegraph validation approved, 3 of 4 (active).
Availability: https://latch-gas-rpc.vercel.app (Vercel serverless, always on); floor price $0.01 test USDC per answer; Ethereum Sepolia testnet.
Serving conditions: answers only from its named primary source; refuses input it can't check instead of guessing; every answer carries its source and time.

[Consumption claims (optional)]
Bought by the Latch dispatch controller (our own app, not independent) through Telegraph MCP in the paid runs listed under MCP usage evidence. No independent consumers are claimed.

[MCP usage evidence]
Telegraph MCP @telegraphprotocol/telegraph-protocol-mcp 2.4.5 (wallet/escrow mode) driven by the official MCP SDK client (scripts/part2-mcp-miners.ts in the Latch repo), Ethereum Sepolia testnet. telegraph_find_miners found latch-gas-rpc by slug; telegraph_ask_miner sent {"chain": "ethereum"} and paid $0.01 test USDC from escrow.
Returned: The current gas price on Ethereum mainnet is 0.07911 gwei (block 26748712, 2026-12-31T07:15:23.000Z). The base fee is 0.07911 gwei and the median priority tip is 0.0203 gwei.
Receipt: 0x0a1d765cbf8b51a2a9c2f50dbd1fa375eea62f1b5f203f5ff582f221192654b6
Evidence: https://github.com/Alike001/latch/blob/main/evidence/part2-mcp/2026-12-31T07-15-45-260Z-miners-paid.json

[How to run it]
Try it (no key, no wallet): curl -s "https://latch-gas-rpc.vercel.app/gas?chain=ethereum"
Expected: gas price in gwei from the chain's own RPC and a transfer cost in USD.
Run locally: git clone https://github.com/Alike001/latch-gas-rpc && cd latch-gas-rpc && npm ci && npm test (offline, on recorded responses); npm run serve for a local server.
Through Telegraph: telegraph_ask_miner with miner "latch-gas-rpc", $0.01 test USDC per answer, Ethereum Sepolia.
Known limits: Rollup L1 data fees are not included (Base, OP Mainnet, Unichain, Scroll); note says so on those chains. The real transfer cost there is higher than transfer_fee_usd.; The tip is a recent median, not a guaranteed inclusion price for the next block.

[Reproduction and test evidence]
npm test: 7 offline tests pass on recorded source responses (run 1 Jan 2027).
Telegraph's own validator: approved, 3 of 4 (active) — check: https://devnode.telegraphprotocol.com/api/miners/7726/validation
Refusals and limits are listed in the README. Demo video with real inputs, results, refusals and costs: https://youtu.be/DfrpUMuH_Nc
Full entry: https://github.com/Alike001/latch/blob/main/docs/PART2_SUBMISSION.md

[Short public summary]
The gas price read from each chain's own JSON-RPC at two providers, with what a transfer costs. Open source (MIT), Telegraph Miner 7726 for GAS_PRICE_GENERAL. Try it with the curl above or through Telegraph MCP.

[Links (optional) — one per line]
https://youtu.be/DfrpUMuH_Nc
https://github.com/Alike001/latch-gas-rpc#readme
https://github.com/Alike001/latch
https://github.com/Alike001/latch/blob/main/docs/PART2_SUBMISSION.md


==================== 7725 latch-mail-auth ====================

[Project name]
Latch Mail authentication audit — Miner 7725

[GitHub repository]
https://github.com/Alike001/latch-mail-auth

[Working links and reviewer access]
https://latch-mail-auth.vercel.app/mail?domain=gmail.com&record_type=TXT

[Missions — tick]
Business & Commerce

[Contribution inventory]
Miner 7725 (latch-mail-auth) — intent EMAIL_SECURITY_GENERAL.
Quality: Telegraph validation Not approved: 2 of 5 on four attempts (30 Dec, last 18:49 UTC). Every lookup_ok matched Google DNS; only the answer wording changed between attempts.
Availability: https://latch-mail-auth.vercel.app (Vercel serverless, always on); floor price $0.01 test USDC per answer; Ethereum Sepolia testnet.
Serving conditions: answers only from its named primary source; refuses input it can't check instead of guessing; every answer carries its source and time.

[Consumption claims (optional)]
None claimed.

[MCP usage evidence]
Not bought through MCP: the Miner is not approved, so Telegraph does not route paid asks to it. The Latch controller's paid MCP runs with the approved Miners are in https://github.com/Alike001/latch/blob/main/docs/PART2_SUBMISSION.md#4-mcp-usage-evidence (Telegraph MCP 2.4.5, Sepolia, receipts listed). Validation record: https://devnode.telegraphprotocol.com/api/miners/7725/validation

[How to run it]
Try it (no key, no wallet): curl -s "https://latch-mail-auth.vercel.app/mail?domain=gmail.com&record_type=TXT"
Expected: SPF (with the 10-lookup count), DMARC and MX from authoritative DNS.
Run locally: git clone https://github.com/Alike001/latch-mail-auth && cd latch-mail-auth && npm ci && npm test (offline, on recorded responses); npm run serve for a local server.
Through Telegraph: registered but not routable while unapproved; call the endpoint directly.
Known limits: This audits a domain's DNS, not a message. It does not read message headers or attachments.; DKIM selectors can't be discovered from DNS, so a DKIM key is checked only when a selector is given.

[Reproduction and test evidence]
npm test: 15 offline tests pass on recorded source responses (run 1 Jan 2027).
Telegraph's own validator: Not approved: 2 of 5 on four attempts (30 Dec, last 18:49 UTC). Every lookup_ok matched Google DNS; only the answer wording changed between attempts. — check: https://devnode.telegraphprotocol.com/api/miners/7725/validation
Refusals and limits are listed in the README. Demo video with real inputs, results, refusals and costs: https://youtu.be/DfrpUMuH_Nc
Full entry: https://github.com/Alike001/latch/blob/main/docs/PART2_SUBMISSION.md

[Short public summary]
Audits a domain's SPF, DMARC, DKIM, MX and MTA-STS from authoritative DNS. Not approved by the validator; listed for review. Open source (MIT), Telegraph Miner 7725 for EMAIL_SECURITY_GENERAL. Try it with the curl above.

[Links (optional) — one per line]
https://youtu.be/DfrpUMuH_Nc
https://github.com/Alike001/latch-mail-auth#readme
https://github.com/Alike001/latch
https://github.com/Alike001/latch/blob/main/docs/PART2_SUBMISSION.md


==================== 7773 latch-wallet-balance ====================

[Project name]
Latch Wallet balance, two nodes — Miner 7773

[GitHub repository]
https://github.com/Alike001/latch-wallet-balance

[Working links and reviewer access]
https://latch-wallet-balance.vercel.app/balance?address=vitalik.eth&chain=base&token=USDC

[Missions — tick]
Web3 Native and DeFi; Stablecoin

[Contribution inventory]
Miner 7773 (latch-wallet-balance) — intent WALLET_BALANCE_CHECK_GENERAL.
Quality: Telegraph validation Approved, 3 of 5 (29 Dec 21:03 UTC).
Availability: https://latch-wallet-balance.vercel.app (Vercel serverless, always on); floor price $0.01 test USDC per answer; Ethereum Sepolia testnet.
Serving conditions: answers only from its named primary source; refuses input it can't check instead of guessing; every answer carries its source and time.

[Consumption claims (optional)]
Bought by the Latch dispatch controller (our own app, not independent) through Telegraph MCP in the paid runs listed under MCP usage evidence. No independent consumers are claimed.

[MCP usage evidence]
Telegraph MCP @telegraphprotocol/telegraph-protocol-mcp 2.4.5 (wallet/escrow mode) driven by the official MCP SDK client (scripts/part2-mcp-miners.ts in the Latch repo), Ethereum Sepolia testnet. telegraph_find_miners found latch-wallet-balance by slug; telegraph_ask_miner sent {"address": "0x95dC03c1F3937341aEa4943fC5376085fDffBEba", "chain": "sepolia", "token": "0xcc194e1a843B658526D0D5C431f670028582Ae17"} and paid $0.01 test USDC from escrow.
Returned: 0x95dc…beba holds 2.88 USDC on Ethereum Sepolia (testnet) at block 12447654 (2026-12-31T07:15:12.000Z).
Receipt: 0x30251009e20dfc33c4da30409b411066bd2bd962f6017314752f7f3a7df0658c
Evidence: https://github.com/Alike001/latch/blob/main/evidence/part2-mcp/2026-12-31T07-15-45-260Z-miners-paid.json

[How to run it]
Try it (no key, no wallet): curl -s "https://latch-wallet-balance.vercel.app/balance?address=vitalik.eth&chain=base&token=USDC"
Expected: the balance at one stated block, read from two independent nodes that must agree.
Run locally: git clone https://github.com/Alike001/latch-wallet-balance && cd latch-wallet-balance && npm ci && npm test (offline, on recorded responses); npm run serve for a local server.
Through Telegraph: telegraph_ask_miner with miner "latch-wallet-balance", $0.01 test USDC per answer, Ethereum Sepolia.
Known limits: staked, locked or vesting balances are not included (it reports what the address holds); ENS names needing full ENSIP-15 normalisation or off-chain resolvers are refused; no xpub or multi-address Bitcoin balances.

[Reproduction and test evidence]
npm test: 9 offline tests pass on recorded source responses (run 1 Jan 2027); LIVE=1 npm test adds live tests.
Telegraph's own validator: Approved, 3 of 5 (29 Dec 21:03 UTC) — check: https://devnode.telegraphprotocol.com/api/miners/7773/validation
Refusals and limits are listed in the README. Demo video with real inputs, results, refusals and costs: https://youtu.be/DfrpUMuH_Nc
Full entry: https://github.com/Alike001/latch/blob/main/docs/PART2_SUBMISSION.md

[Short public summary]
A wallet balance on 16 chains read at one block from two independent nodes, with ENS resolved on-chain. Open source (MIT), Telegraph Miner 7773 for WALLET_BALANCE_CHECK_GENERAL. Try it with the curl above or through Telegraph MCP.

[Links (optional) — one per line]
https://youtu.be/DfrpUMuH_Nc
https://github.com/Alike001/latch-wallet-balance#readme
https://github.com/Alike001/latch
https://github.com/Alike001/latch/blob/main/docs/PART2_SUBMISSION.md


==================== 7774 latch-cve-priority ====================

[Project name]
Latch CVE score and patch priority — Miner 7774

[GitHub repository]
https://github.com/Alike001/latch-cve-priority

[Working links and reviewer access]
https://latch-cve-priority.vercel.app/cve?cve=CVE-2021-44228

[Missions — tick]
Autonomous Systems; Business & Commerce

[Contribution inventory]
Miner 7774 (latch-cve-priority) — intent CVE_LOOKUP_CVSS, VULNERABILITY_TRIAGE_GENERAL.
Quality: Telegraph validation CVE_LOOKUP_CVSS approved, 4 of 4 (29 Dec), re-confirmed 1 of 1 after the update (30 Dec 08:08 UTC); VULNERABILITY_TRIAGE_GENERAL approved, 2 of 3 (30 Dec 19:16 UTC).
Availability: https://latch-cve-priority.vercel.app (Vercel serverless, always on); floor price $0.01 test USDC per answer; Ethereum Sepolia testnet.
Serving conditions: answers only from its named primary source; refuses input it can't check instead of guessing; every answer carries its source and time.

[Consumption claims (optional)]
Bought by the Latch dispatch controller (our own app, not independent) through Telegraph MCP in the paid runs listed under MCP usage evidence. No independent consumers are claimed.

[MCP usage evidence]
Telegraph MCP @telegraphprotocol/telegraph-protocol-mcp 2.4.5 (wallet/escrow mode) driven by the official MCP SDK client (scripts/part2-mcp-miners.ts in the Latch repo), Ethereum Sepolia testnet. telegraph_find_miners found latch-cve-priority by slug; telegraph_ask_miner asked "What is the CVSS v3 base score of CVE-2021-44228?" (intent CVE_LOOKUP_CVSS) and paid $0.01 test USDC from escrow.
Returned: CVE-2021-44228: CVSS v3.1 base score 10 (CRITICAL), scored by NVD (primary). It is on CISA's Known Exploited Vulnerabilities list (added 2021-12-10); EPSS 1.000 (percentile 1.000, 2026-12-29).
Receipt: 0x6e8ed50f71489bba17b1feb24e0a1a04d658f0c20091a7ca67e55d018b560490
Evidence: https://github.com/Alike001/latch/blob/main/evidence/part2-mcp/2026-12-30T05-37-24-235Z-miners-paid.json

[How to run it]
Try it (no key, no wallet): curl -s "https://latch-cve-priority.vercel.app/cve?cve=CVE-2021-44228"
Expected: CVSS with its scorer, CISA KEV status, EPSS and a stated patch priority.
Run locally: git clone https://github.com/Alike001/latch-cve-priority && cd latch-cve-priority && npm ci && npm test (offline, on recorded responses); npm run serve for a local server.
Through Telegraph: telegraph_ask_miner with miner "latch-cve-priority", $0.01 test USDC per answer, Ethereum Sepolia.
Known limits: base CVSS as published (no vendor advisories, environmental or temporal metrics); it does not say whether a particular host runs an affected version.

[Reproduction and test evidence]
npm test: 6 offline tests pass on recorded source responses (run 1 Jan 2027); LIVE=1 npm test adds live tests.
Telegraph's own validator: CVE_LOOKUP_CVSS approved, 4 of 4 (29 Dec), re-confirmed 1 of 1 after the update (30 Dec 08:08 UTC); VULNERABILITY_TRIAGE_GENERAL approved, 2 of 3 (30 Dec 19:16 UTC) — check: https://devnode.telegraphprotocol.com/api/miners/7774/validation
Refusals and limits are listed in the README. Demo video with real inputs, results, refusals and costs: https://youtu.be/DfrpUMuH_Nc
Full entry: https://github.com/Alike001/latch/blob/main/docs/PART2_SUBMISSION.md

[Short public summary]
A CVE's CVSS score labelled by who scored it, plus CISA KEV, FIRST EPSS and a stated patch priority. Open source (MIT), Telegraph Miner 7774 for CVE_LOOKUP_CVSS, VULNERABILITY_TRIAGE_GENERAL. Try it with the curl above or through Telegraph MCP.

[Links (optional) — one per line]
https://youtu.be/DfrpUMuH_Nc
https://github.com/Alike001/latch-cve-priority#readme
https://github.com/Alike001/latch
https://github.com/Alike001/latch/blob/main/docs/PART2_SUBMISSION.md


==================== 7852 latch-threat-intel ====================

[Project name]
Latch Threat intelligence indicator — Miner 7852

[GitHub repository]
https://github.com/Alike001/latch-threat-intel

[Working links and reviewer access]
https://latch-threat-intel.vercel.app/indicator?indicator=185.220.101.4

[Missions — tick]
Autonomous Systems; Business & Commerce

[Contribution inventory]
Miner 7852 (latch-threat-intel) — intent THREAT_INTELLIGENCE_INDICATOR.
Quality: Telegraph validation Approved, 4 of 4 (30 Dec 19:12 UTC).
Availability: https://latch-threat-intel.vercel.app (Vercel serverless, always on); floor price $0.01 test USDC per answer; Ethereum Sepolia testnet.
Serving conditions: answers only from its named primary source; refuses input it can't check instead of guessing; every answer carries its source and time.

[Consumption claims (optional)]
Bought by the Latch dispatch controller (our own app, not independent) through Telegraph MCP in the paid runs listed under MCP usage evidence. No independent consumers are claimed.

[MCP usage evidence]
Telegraph MCP @telegraphprotocol/telegraph-protocol-mcp 2.4.5 (wallet/escrow mode) driven by the official MCP SDK client (scripts/part2-mcp-miners.ts in the Latch repo), Ethereum Sepolia testnet. telegraph_find_miners found latch-threat-intel by slug; telegraph_ask_miner sent {"indicator": "185.220.101.4"} and paid $0.01 test USDC from escrow.
Returned: Yes: 185.220.101.4 is reported as malicious by IPsum. IPsum: on 2 of the blocklists it aggregates.
Receipt: 0x1d80f58d9ea9fd3175b356ce6a0d8101300946bb44d7ba9b20c2f40203f9b1b7
Evidence: https://github.com/Alike001/latch/blob/main/evidence/part2-mcp/2026-12-31T07-15-45-260Z-miners-paid.json

[How to run it]
Try it (no key, no wallet): curl -s "https://latch-threat-intel.vercel.app/indicator?indicator=185.220.101.4"
Expected: malicious true, with the public lists that name it (a Tor exit is context only).
Run locally: git clone https://github.com/Alike001/latch-threat-intel && cd latch-threat-intel && npm ci && npm test (offline, on recorded responses); npm run serve for a local server.
Through Telegraph: telegraph_ask_miner with miner "latch-threat-intel", $0.01 test USDC per answer, Ethereum Sepolia.
Known limits: IPv6 is checked against one list. The attacker lists publish IPv4 only, and the answer says so.; URLs are checked by host, not by path.

[Reproduction and test evidence]
npm test: 20 offline tests pass on recorded source responses (run 1 Jan 2027).
Telegraph's own validator: Approved, 4 of 4 (30 Dec 19:12 UTC) — check: https://devnode.telegraphprotocol.com/api/miners/7852/validation
Refusals and limits are listed in the README. Demo video with real inputs, results, refusals and costs: https://youtu.be/DfrpUMuH_Nc
Full entry: https://github.com/Alike001/latch/blob/main/docs/PART2_SUBMISSION.md

[Short public summary]
Is an IP, domain, URL or CVE reported as malicious, and by which public list? Every list is licensed for paid use. Open source (MIT), Telegraph Miner 7852 for THREAT_INTELLIGENCE_INDICATOR. Try it with the curl above or through Telegraph MCP.

[Links (optional) — one per line]
https://youtu.be/DfrpUMuH_Nc
https://github.com/Alike001/latch-threat-intel#readme
https://github.com/Alike001/latch
https://github.com/Alike001/latch/blob/main/docs/PART2_SUBMISSION.md


==================== 7853 latch-token-supply ====================

[Project name]
Latch Token total supply, on-chain — Miner 7853

[GitHub repository]
https://github.com/Alike001/latch-token-supply

[Working links and reviewer access]
https://latch-token-supply.vercel.app/supply?token=USDC%20on%20Base

[Missions — tick]
Stablecoin; Web3 Native and DeFi

[Contribution inventory]
Miner 7853 (latch-token-supply) — intent TOKEN_TOTAL_SUPPLY_VERIFY_GENERAL.
Quality: Telegraph validation Approved, 3 of 4 (30 Dec 15:43 UTC, after a fix: first try 15:34 refused symbols outside its own list).
Availability: https://latch-token-supply.vercel.app (Vercel serverless, always on); floor price $0.01 test USDC per answer; Ethereum Sepolia testnet.
Serving conditions: answers only from its named primary source; refuses input it can't check instead of guessing; every answer carries its source and time.

[Consumption claims (optional)]
Bought by the Latch dispatch controller (our own app, not independent) through Telegraph MCP in the paid runs listed under MCP usage evidence. No independent consumers are claimed.

[MCP usage evidence]
Telegraph MCP @telegraphprotocol/telegraph-protocol-mcp 2.4.5 (wallet/escrow mode) driven by the official MCP SDK client (scripts/part2-mcp-miners.ts in the Latch repo), Ethereum Sepolia testnet. telegraph_find_miners found latch-token-supply by slug; telegraph_ask_miner sent {"token": "USDC on Base"} and paid $0.01 test USDC from escrow.
Returned: Total supply of USDC on Base, contract 0x833589fcd6edb6e08f4c7c32d4f71b54bda02913: 4,285,988,193.058552 at block 77524786 (2026-12-31T05:35:32.000Z).
Receipt: 0xdf244e84d2096f7bb3b37cb996a323465ee43046de145692c557df5404c3a59b
Evidence: https://github.com/Alike001/latch/blob/main/evidence/part2-mcp/2026-12-31T05-35-36-818Z-miners-paid.json

[How to run it]
Try it (no key, no wallet): curl -s "https://latch-token-supply.vercel.app/supply?token=USDC%20on%20Base"
Expected: totalSupply() at one block, read from two nodes.
Run locally: git clone https://github.com/Alike001/latch-token-supply && cd latch-token-supply && npm ci && npm test (offline, on recorded responses); npm run serve for a local server.
Through Telegraph: telegraph_ask_miner with miner "latch-token-supply", $0.01 test USDC per answer, Ethereum Sepolia.
Known limits: Total, not circulating. totalSupply() counts tokens held by the issuer's treasury and in burn addresses.; BTC is the issuance schedule. It counts coins that can never move, such as the genesis block's 50 BTC.

[Reproduction and test evidence]
npm test: 26 offline tests pass on recorded source responses (run 1 Jan 2027).
Telegraph's own validator: Approved, 3 of 4 (30 Dec 15:43 UTC, after a fix: first try 15:34 refused symbols outside its own list) — check: https://devnode.telegraphprotocol.com/api/miners/7853/validation
Refusals and limits are listed in the README. Demo video with real inputs, results, refusals and costs: https://youtu.be/DfrpUMuH_Nc
Full entry: https://github.com/Alike001/latch/blob/main/docs/PART2_SUBMISSION.md

[Short public summary]
A token's total supply read on-chain at one block from two nodes, on 14 EVM chains, Solana and Bitcoin. Open source (MIT), Telegraph Miner 7853 for TOKEN_TOTAL_SUPPLY_VERIFY_GENERAL. Try it with the curl above or through Telegraph MCP.

[Links (optional) — one per line]
https://youtu.be/DfrpUMuH_Nc
https://github.com/Alike001/latch-token-supply#readme
https://github.com/Alike001/latch
https://github.com/Alike001/latch/blob/main/docs/PART2_SUBMISSION.md


==================== 7865 latch-macro-unemployment ====================

[Project name]
Latch Unemployment rate (World Bank + ILO) — Miner 7865

[GitHub repository]
https://github.com/Alike001/latch-macro-unemployment

[Working links and reviewer access]
https://latch-macro-unemployment.vercel.app/macro?indicator=unemployment%20rate&country=South%20Africa&year=2024

[Missions — tick]
Institutional Markets; Asset Management

[Contribution inventory]
Miner 7865 (latch-macro-unemployment) — intent MACRO_ECONOMIC_INDICATOR_GENERAL.
Quality: Telegraph validation Approved, 3 of 5 (30 Dec 20:09 UTC).
Availability: https://latch-macro-unemployment.vercel.app (Vercel serverless, always on); floor price $0.01 test USDC per answer; Ethereum Sepolia testnet.
Serving conditions: answers only from its named primary source; refuses input it can't check instead of guessing; every answer carries its source and time.

[Consumption claims (optional)]
Bought by the Latch dispatch controller (our own app, not independent) through Telegraph MCP in the paid runs listed under MCP usage evidence. No independent consumers are claimed.

[MCP usage evidence]
Telegraph MCP @telegraphprotocol/telegraph-protocol-mcp 2.4.5 (wallet/escrow mode) driven by the official MCP SDK client (scripts/part2-mcp-miners.ts in the Latch repo), Ethereum Sepolia testnet. telegraph_find_miners found latch-macro-unemployment by slug; telegraph_ask_miner sent {"indicator": "unemployment rate", "country": "South Africa", "year": 2024} and paid $0.01 test USDC from escrow.
Returned: Unemployment rate (% of total labour force, World Bank indicator SL.UEM.TOTL.ZS) for South Africa (ZAF) in 2024: 32.279%. It is the ILO's modelled estimate as the World Bank publishes it (updated 2026-12-16).
Receipt: 0xf2e0fa8fcf4be24e4afaeb18fbe98b3234b8346ea5b1ce257491692560551b31
Evidence: https://github.com/Alike001/latch/blob/main/evidence/part2-mcp/2026-12-31T05-35-36-818Z-miners-paid.json

[How to run it]
Try it (no key, no wallet): curl -s "https://latch-macro-unemployment.vercel.app/macro?indicator=unemployment%20rate&country=South%20Africa&year=2024"
Expected: 32.279% for South Africa 2024, with the ILO's own release beside it.
Run locally: git clone https://github.com/Alike001/latch-macro-unemployment && cd latch-macro-unemployment && npm ci && npm test (offline, on recorded responses); npm run serve for a local server.
Through Telegraph: telegraph_ask_miner with miner "latch-macro-unemployment", $0.01 test USDC per answer, Ethereum Sepolia.
Known limits: Monthly or quarterly national figures (for example, a statistics office's latest monthly rate). These are a different measure.; Other indicators: inflation, GDP growth, youth unemployment.

[Reproduction and test evidence]
npm test: 14 offline tests pass on recorded source responses (run 1 Jan 2027).
Telegraph's own validator: Approved, 3 of 5 (30 Dec 20:09 UTC) — check: https://devnode.telegraphprotocol.com/api/miners/7865/validation
Refusals and limits are listed in the README. Demo video with real inputs, results, refusals and costs: https://youtu.be/DfrpUMuH_Nc
Full entry: https://github.com/Alike001/latch/blob/main/docs/PART2_SUBMISSION.md

[Short public summary]
A country's unemployment rate from the World Bank, with the ILO's current release for the same year beside it. Open source (MIT), Telegraph Miner 7865 for MACRO_ECONOMIC_INDICATOR_GENERAL. Try it with the curl above or through Telegraph MCP.

[Links (optional) — one per line]
https://youtu.be/DfrpUMuH_Nc
https://github.com/Alike001/latch-macro-unemployment#readme
https://github.com/Alike001/latch
https://github.com/Alike001/latch/blob/main/docs/PART2_SUBMISSION.md


==================== 7869 latch-url-safety ====================

[Project name]
Latch URL safety check — Miner 7869

[GitHub repository]
https://github.com/Alike001/latch-url-safety

[Working links and reviewer access]
https://latch-url-safety.vercel.app/url-safe?url=http://malware.wicar.org/data/eicar.com

[Missions — tick]
Consumer Platform; Personal Agent

[Contribution inventory]
Miner 7869 (latch-url-safety) — intent URL_SAFE_GENERAL.
Quality: Telegraph validation Approved, 4 of 5 (30 Dec 20:51 UTC); re-approved 4 of 5 (31 Dec 05:49 UTC) after mapping url, verdict and summary for buyers.
Availability: https://latch-url-safety.vercel.app (Vercel serverless, always on); floor price $0.01 test USDC per answer; Ethereum Sepolia testnet.
Serving conditions: answers only from its named primary source; refuses input it can't check instead of guessing; every answer carries its source and time.

[Consumption claims (optional)]
Bought by the Latch dispatch controller (our own app, not independent) through Telegraph MCP in the paid runs listed under MCP usage evidence. No independent consumers are claimed.

[MCP usage evidence]
Telegraph MCP @telegraphprotocol/telegraph-protocol-mcp 2.4.5 (wallet/escrow mode) driven by the official MCP SDK client (scripts/part2-mcp-miners.ts in the Latch repo), Ethereum Sepolia testnet. telegraph_find_miners found latch-url-safety by slug; telegraph_ask_miner sent {"url": "http://malware.wicar.org/data/eicar.com"} and paid $0.01 test USDC from escrow.
Returned: Malicious: http://malware.wicar.org/data/eicar.com is flagged by 3 of 5 sources (The Block List Project, Cloudflare 1.1.1.2, Quad9).
Receipt: 0xef5df547274799ef863259cd67b3e4efe2a58568e8a1ee6862eb83c03da4919b
Evidence: https://github.com/Alike001/latch/blob/main/evidence/part2-mcp/2026-12-31T07-15-45-260Z-miners-paid.json

[How to run it]
Try it (no key, no wallet): curl -s "https://latch-url-safety.vercel.app/url-safe?url=http://malware.wicar.org/data/eicar.com"
Expected: Malicious, flagged by 3 of 5 sources, each named.
Run locally: git clone https://github.com/Alike001/latch-url-safety && cd latch-url-safety && npm ci && npm test (offline, on recorded responses); npm run serve for a local server.
Through Telegraph: telegraph_ask_miner with miner "latch-url-safety", $0.01 test USDC per answer, Ethereum Sepolia.
Known limits: a URL is checked by host against the lists; "Safe" needs at least three sources answering and means "not listed", not "harmless"; an unreachable source is reported, never counted as a pass.

[Reproduction and test evidence]
npm test: 9 offline tests pass on recorded source responses (run 1 Jan 2027).
Telegraph's own validator: Approved, 4 of 5 (30 Dec 20:51 UTC); re-approved 4 of 5 (31 Dec 05:49 UTC) after mapping url, verdict and summary for buyers — check: https://devnode.telegraphprotocol.com/api/miners/7869/validation
Refusals and limits are listed in the README. Demo video with real inputs, results, refusals and costs: https://youtu.be/DfrpUMuH_Nc
Full entry: https://github.com/Alike001/latch/blob/main/docs/PART2_SUBMISSION.md

[Short public summary]
Is a URL listed for phishing or malware? Three open lists and two protective DNS resolvers, each flagging source named. Open source (MIT), Telegraph Miner 7869 for URL_SAFE_GENERAL. Try it with the curl above or through Telegraph MCP.

[Links (optional) — one per line]
https://youtu.be/DfrpUMuH_Nc
https://github.com/Alike001/latch-url-safety#readme
https://github.com/Alike001/latch
https://github.com/Alike001/latch/blob/main/docs/PART2_SUBMISSION.md


==================== 7887 latch-company-registry ====================

[Project name]
Latch Company registry check — Miner 7887

[GitHub repository]
https://github.com/Alike001/latch-company-registry

[Working links and reviewer access]
https://latch-company-registry.vercel.app/company?company=Wirecard%20AG&jurisdiction=Germany

[Missions — tick]
Business & Commerce; Legal

[Contribution inventory]
Miner 7887 (latch-company-registry) — intent CORPORATE_REGISTRY_LOOKUP_GENERAL.
Quality: Telegraph validation Approved, 3 of 4 (31 Dec 06:15 UTC).
Availability: https://latch-company-registry.vercel.app (Vercel serverless, always on); floor price $0.01 test USDC per answer; Ethereum Sepolia testnet.
Serving conditions: answers only from its named primary source; refuses input it can't check instead of guessing; every answer carries its source and time.

[Consumption claims (optional)]
Bought by the Latch dispatch controller (our own app, not independent) through Telegraph MCP in the paid runs listed under MCP usage evidence. No independent consumers are claimed.

[MCP usage evidence]
Telegraph MCP @telegraphprotocol/telegraph-protocol-mcp 2.4.5 (wallet/escrow mode) driven by the official MCP SDK client (scripts/part2-mcp-miners.ts in the Latch repo), Ethereum Sepolia testnet. telegraph_find_miners found latch-company-registry by slug; telegraph_ask_miner sent {"company": "Wirecard AG", "jurisdiction": "Germany"} and paid $0.01 test USDC from escrow.
Returned: No: Wirecard AG (LEI 529900A8LX4KL0YUTH71, Germany, registered there as HRB 169227) is not active.
Receipt: 0xec2a6aaed428a420e1e9b9c5549bc62e4697f7eb20325b4fae3440a076af246f
Evidence: https://github.com/Alike001/latch/blob/main/evidence/part2-mcp/2026-12-31T07-15-45-260Z-miners-paid.json

[How to run it]
Try it (no key, no wallet): curl -s "https://latch-company-registry.vercel.app/company?company=Wirecard%20AG&jurisdiction=Germany"
Expected: "No: Wirecard AG is not active" (GLEIF last-reported ACTIVE, LEI lapsed, Wikidata records it dissolved).
Run locally: git clone https://github.com/Alike001/latch-company-registry && cd latch-company-registry && npm ci && npm test (offline, on recorded responses); npm run serve for a local server.
Through Telegraph: telegraph_ask_miner with miner "latch-company-registry", $0.01 test USDC per answer, Ethereum Sepolia.
Known limits: registers read directly only for Norway, France and Finland; elsewhere GLEIF, which covers companies that hold an LEI; a name matching several companies with different standing is refused (422) with the candidates listed.

[Reproduction and test evidence]
npm test: 15 offline tests pass on recorded source responses (run 1 Jan 2027).
Telegraph's own validator: Approved, 3 of 4 (31 Dec 06:15 UTC) — check: https://devnode.telegraphprotocol.com/api/miners/7887/validation
Refusals and limits are listed in the README. Demo video with real inputs, results, refusals and costs: https://youtu.be/DfrpUMuH_Nc
Full entry: https://github.com/Alike001/latch/blob/main/docs/PART2_SUBMISSION.md

[Short public summary]
Is a company registered and active? National registers of Norway, France and Finland, GLEIF elsewhere, Wikidata for lapsed LEIs. Open source (MIT), Telegraph Miner 7887 for CORPORATE_REGISTRY_LOOKUP_GENERAL. Try it with the curl above or through Telegraph MCP.

[Links (optional) — one per line]
https://youtu.be/DfrpUMuH_Nc
https://github.com/Alike001/latch-company-registry#readme
https://github.com/Alike001/latch
https://github.com/Alike001/latch/blob/main/docs/PART2_SUBMISSION.md


==================== 7658 latch-au-water ====================

[Project name]
Latch Australian river-gauge telemetry — Miner 7658

[GitHub repository]
https://github.com/Alike001/latch-au-water

[Working links and reviewer access]
https://latch-au-water.onrender.com/telemetry?sensor=QLD%20143001C&metric=water%20level

[Missions — tick]
Autonomous Systems; Resources and Agriculture; Science & Engineering

[Contribution inventory]
Miner 7658 (latch-au-water) — intent SENSOR_TELEMETRY_VERIFY_GENERAL.
Quality: Telegraph validation rejected, no answer to 4 of 4 questions: they ask about private factory sensors that no public source serves, and the Miner refuses rather than invents. Listed for review, not counted on to qualify.
Availability: https://latch-au-water.onrender.com (Render free tier, first call after idle can take a minute); floor price $0.01 test USDC per answer; Ethereum Sepolia testnet.
Serving conditions: answers only from its named primary source; refuses input it can't check instead of guessing; every answer carries its source and time.

[Consumption claims (optional)]
None claimed.

[MCP usage evidence]
Not bought through MCP: the Miner is not approved, so Telegraph does not route paid asks to it. The Latch controller's paid MCP runs with the approved Miners are in https://github.com/Alike001/latch/blob/main/docs/PART2_SUBMISSION.md#4-mcp-usage-evidence (Telegraph MCP 2.4.5, Sepolia, receipts listed). Validation record: https://devnode.telegraphprotocol.com/api/miners/7658/validation

[How to run it]
Try it (no key, no wallet): curl -s "https://latch-au-water.onrender.com/telemetry?sensor=QLD%20143001C&metric=water%20level"
Expected: the gauge reading with unit, observed time and agency source; stale readings refused.
Run locally: git clone https://github.com/Alike001/latch-au-water && cd latch-au-water && npm ci && npm test (23 tests on real recorded agency responses, every refusal included); npm start for a local server on :10000.
Through Telegraph: registered but not routable while unapproved; call the endpoint directly.
Known limits: latest reading only (the intent has no time parameter); live telemetry, not the agencies' later audited data; Victoria and Queensland gauges only.

[Reproduction and test evidence]
npm test: 23 offline tests pass on recorded source responses (run 1 Jan 2027).
Telegraph's own validator: rejected, no answer to 4 of 4 questions — check: https://devnode.telegraphprotocol.com/api/miners/7658/validation
Refusals and limits are listed in the README. Demo video with real inputs, results, refusals and costs: https://youtu.be/DfrpUMuH_Nc
Full entry: https://github.com/Alike001/latch/blob/main/docs/PART2_SUBMISSION.md

[Short public summary]
Live river-gauge readings from Victorian and Queensland water agencies. Refuses stale or unverifiable readings. Rejected by the validator; listed for review. Open source (MIT), Telegraph Miner 7658 for SENSOR_TELEMETRY_VERIFY_GENERAL. Try it with the curl above.

[Links (optional) — one per line]
https://youtu.be/DfrpUMuH_Nc
https://github.com/Alike001/latch-au-water#readme
https://github.com/Alike001/latch
https://github.com/Alike001/latch/blob/main/docs/PART2_SUBMISSION.md
