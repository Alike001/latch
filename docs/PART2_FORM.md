# Part 2 form entries (paste one block per Miner)

## 7705 latch-tls-verify

```
Miner 7705 (latch-tls-verify) — SSL_VERIFICATION_CERT
Repo: https://github.com/Alike001/latch-tls-verify
Live endpoint: https://latch-tls-verify.vercel.app/verify (Vercel serverless, always on; floor price $0.01)
Source: Its own TLS handshake: chain to the Mozilla roots, hostname, validity dates
Validation: approved, 3 of 3
Paid through Telegraph MCP: receipt 0x2f21045f3080243f9b2e8ee925da7732d031df82ae491290443590c095de7cbc, evidence https://github.com/Alike001/latch/blob/main/evidence/part2-mcp/2026-12-31T07-15-45-260Z-miners-paid.json
Demo video: https://youtu.be/DfrpUMuH_Nc · Full entry: https://github.com/Alike001/latch/blob/main/docs/PART2_SUBMISSION.md
```

## 7715 latch-dns-authoritative

```
Miner 7715 (latch-dns-authoritative) — DNS_RECORD_LOOKUP_GENERAL
Repo: https://github.com/Alike001/latch-dns-authoritative
Live endpoint: https://latch-dns-authoritative.vercel.app/lookup (Vercel serverless, always on; floor price $0.01)
Source: Its own DNS wire client asking the zone's authoritative nameservers (no public resolver)
Validation: approved, 4 of 4
Paid through Telegraph MCP: receipt 0x029b41493cbe7b81e8aefa308582888846f5164a389179ce6ae1bb32fe10aa82, evidence https://github.com/Alike001/latch/blob/main/evidence/part2-mcp/2026-12-31T07-15-45-260Z-miners-paid.json
Demo video: https://youtu.be/DfrpUMuH_Nc · Full entry: https://github.com/Alike001/latch/blob/main/docs/PART2_SUBMISSION.md
```

## 7722 latch-met-forecast

```
Miner 7722 (latch-met-forecast) — WEATHER_FORECAST_GENERAL
Repo: https://github.com/Alike001/latch-met-forecast
Live endpoint: https://latch-met-forecast.vercel.app/forecast (Vercel serverless, always on; floor price $0.01)
Source: MET Norway Locationforecast 2.0 (national weather service, CC BY 4.0)
Validation: approved, 3 of 4
Paid through Telegraph MCP: receipt 0x0afb6549722b425be92777ccafd657df234a5d23204cab337a4aa6f0ceb306f1, evidence https://github.com/Alike001/latch/blob/main/evidence/part2-mcp/2026-12-29T21-11-36-180Z-miners-paid.json
Demo video: https://youtu.be/DfrpUMuH_Nc · Full entry: https://github.com/Alike001/latch/blob/main/docs/PART2_SUBMISSION.md
```

## 7724 latch-storm-nws

```
Miner 7724 (latch-storm-nws) — STORM_ALERT_GENERAL
Repo: https://github.com/Alike001/latch-storm-nws
Live endpoint: https://latch-storm-nws.vercel.app/storm (Vercel serverless, always on; floor price $0.01)
Source: US National Weather Service alerts and gridded forecast, with an index of all 12,350 NWS zones
Validation: approved, 4 of 5
Paid through Telegraph MCP: receipt 0xb19e6b373701d45de12502dd5308318c54cc6666939428e22d2d795670a97a61, evidence https://github.com/Alike001/latch/blob/main/evidence/part2-mcp/2026-12-31T07-15-45-260Z-miners-paid.json
Demo video: https://youtu.be/DfrpUMuH_Nc · Full entry: https://github.com/Alike001/latch/blob/main/docs/PART2_SUBMISSION.md
```

## 7726 latch-gas-rpc

```
Miner 7726 (latch-gas-rpc) — GAS_PRICE_GENERAL
Repo: https://github.com/Alike001/latch-gas-rpc
Live endpoint: https://latch-gas-rpc.vercel.app/gas (Vercel serverless, always on; floor price $0.01)
Source: Each chain's own JSON-RPC at two providers, chain id checked; 14 EVM chains
Validation: approved, 3 of 4 (active)
Paid through Telegraph MCP: receipt 0x0a1d765cbf8b51a2a9c2f50dbd1fa375eea62f1b5f203f5ff582f221192654b6, evidence https://github.com/Alike001/latch/blob/main/evidence/part2-mcp/2026-12-31T07-15-45-260Z-miners-paid.json
Demo video: https://youtu.be/DfrpUMuH_Nc · Full entry: https://github.com/Alike001/latch/blob/main/docs/PART2_SUBMISSION.md
```

## 7725 latch-mail-auth

```
Miner 7725 (latch-mail-auth) — EMAIL_SECURITY_GENERAL
Repo: https://github.com/Alike001/latch-mail-auth
Live endpoint: https://latch-mail-auth.vercel.app/mail (Vercel serverless, always on; floor price $0.01)
Source: SPF (with the RFC 7208 10-lookup count), DMARC, DKIM, MTA-STS, TLS-RPT from authoritative DNS
Validation: Not approved: 2 of 5 on four attempts (30 Dec, last 18:49 UTC). Every lookup_ok matched Google DNS; only the answer wording changed between attempts.
Demo video: https://youtu.be/DfrpUMuH_Nc · Full entry: https://github.com/Alike001/latch/blob/main/docs/PART2_SUBMISSION.md
```

## 7773 latch-wallet-balance

```
Miner 7773 (latch-wallet-balance) — WALLET_BALANCE_CHECK_GENERAL
Repo: https://github.com/Alike001/latch-wallet-balance
Live endpoint: https://latch-wallet-balance.vercel.app/balance (Vercel serverless, always on; floor price $0.01)
Source: 16 chains read at one stated block from two independent nodes each (PublicNode and dRPC; mempool.space and Blockstream; Solana Labs); ENS resolved on-chain; issuer token contracts verified on-chain
Validation: Approved, 3 of 5 (29 Dec 21:03 UTC)
Paid through Telegraph MCP: receipt 0x30251009e20dfc33c4da30409b411066bd2bd962f6017314752f7f3a7df0658c, evidence https://github.com/Alike001/latch/blob/main/evidence/part2-mcp/2026-12-31T07-15-45-260Z-miners-paid.json
Demo video: https://youtu.be/DfrpUMuH_Nc · Full entry: https://github.com/Alike001/latch/blob/main/docs/PART2_SUBMISSION.md
```

## 7774 latch-cve-priority

```
Miner 7774 (latch-cve-priority) — CVE_LOOKUP_CVSS, VULNERABILITY_TRIAGE_GENERAL
Repo: https://github.com/Alike001/latch-cve-priority
Live endpoint: https://latch-cve-priority.vercel.app/cve (Vercel serverless, always on; floor price $0.01)
Source: NIST NVD, the CVE Program record, CISA KEV and FIRST EPSS; every score labelled by its scorer; stated patch-priority rule
Validation: CVE_LOOKUP_CVSS approved, 4 of 4 (29 Dec), re-confirmed 1 of 1 after the update (30 Dec 08:08 UTC); VULNERABILITY_TRIAGE_GENERAL approved, 2 of 3 (30 Dec 19:16 UTC)
Paid through Telegraph MCP: receipt 0x6e8ed50f71489bba17b1feb24e0a1a04d658f0c20091a7ca67e55d018b560490, evidence https://github.com/Alike001/latch/blob/main/evidence/part2-mcp/2026-12-30T05-37-24-235Z-miners-paid.json
Demo video: https://youtu.be/DfrpUMuH_Nc · Full entry: https://github.com/Alike001/latch/blob/main/docs/PART2_SUBMISSION.md
```

## 7852 latch-threat-intel

```
Miner 7852 (latch-threat-intel) — THREAT_INTELLIGENCE_INDICATOR
Repo: https://github.com/Alike001/latch-threat-intel
Live endpoint: https://latch-threat-intel.vercel.app/indicator (Vercel serverless, always on; floor price $0.01)
Source: IPv4 against IPsum, Spamhaus DROP, Feodo, Emerging Threats and CINS Army; a Tor exit is context, never malicious alone; domains and URL hosts across two protective resolvers (Cloudflare 1.1.1.2, Quad9) against unfiltered DNS; CVEs against CISA KEV; every list licensed for paid use
Validation: Approved, 4 of 4 (30 Dec 19:12 UTC)
Paid through Telegraph MCP: receipt 0x1d80f58d9ea9fd3175b356ce6a0d8101300946bb44d7ba9b20c2f40203f9b1b7, evidence https://github.com/Alike001/latch/blob/main/evidence/part2-mcp/2026-12-31T07-15-45-260Z-miners-paid.json
Demo video: https://youtu.be/DfrpUMuH_Nc · Full entry: https://github.com/Alike001/latch/blob/main/docs/PART2_SUBMISSION.md
```

## 7853 latch-token-supply

```
Miner 7853 (latch-token-supply) — TOKEN_TOTAL_SUPPLY_VERIFY_GENERAL
Repo: https://github.com/Alike001/latch-token-supply
Live endpoint: https://latch-token-supply.vercel.app/supply (Vercel serverless, always on; floor price $0.01)
Source: totalSupply() at one block from two nodes on 14 EVM chains and Sepolia; SPL and SOL supply on Solana; BTC from the subsidy schedule; Circle's native USDC summed across chains without double-counting bridged copies
Validation: Approved, 3 of 4 (30 Dec 15:43 UTC, after a fix: first try 15:34 refused symbols outside its own list)
Paid through Telegraph MCP: receipt 0xdf244e84d2096f7bb3b37cb996a323465ee43046de145692c557df5404c3a59b, evidence https://github.com/Alike001/latch/blob/main/evidence/part2-mcp/2026-12-31T05-35-36-818Z-miners-paid.json
Demo video: https://youtu.be/DfrpUMuH_Nc · Full entry: https://github.com/Alike001/latch/blob/main/docs/PART2_SUBMISSION.md
```

## 7865 latch-macro-unemployment

```
Miner 7865 (latch-macro-unemployment) — MACRO_ECONOMIC_INDICATOR_GENERAL
Repo: https://github.com/Alike001/latch-macro-unemployment
Live endpoint: https://latch-macro-unemployment.vercel.app/macro (Vercel serverless, always on; floor price $0.01)
Source: World Bank SL.UEM.TOTL.ZS with its WDI update date; the ILO's own current release (ILOSTAT) for the same country and year beside it, survey or model; ambiguous countries and other indicators refused
Validation: Approved, 3 of 5 (30 Dec 20:09 UTC)
Paid through Telegraph MCP: receipt 0xf2e0fa8fcf4be24e4afaeb18fbe98b3234b8346ea5b1ce257491692560551b31, evidence https://github.com/Alike001/latch/blob/main/evidence/part2-mcp/2026-12-31T05-35-36-818Z-miners-paid.json
Demo video: https://youtu.be/DfrpUMuH_Nc · Full entry: https://github.com/Alike001/latch/blob/main/docs/PART2_SUBMISSION.md
```

## 7869 latch-url-safety

```
Miner 7869 (latch-url-safety) — URL_SAFE_GENERAL
Repo: https://github.com/Alike001/latch-url-safety
Live endpoint: https://latch-url-safety.vercel.app/url-safe (Vercel serverless, always on; floor price $0.01)
Source: CERT Polska Warning List, Phishing.Database and The Block List Project (terms allow paid use) plus Cloudflare 1.1.1.2 and Quad9 against unfiltered DNS; each flagging source named; whole shared hosts never flagged
Validation: Approved, 4 of 5 (30 Dec 20:51 UTC); re-approved 4 of 5 (31 Dec 05:49 UTC) after mapping url, verdict and summary for buyers
Paid through Telegraph MCP: receipt 0xef5df547274799ef863259cd67b3e4efe2a58568e8a1ee6862eb83c03da4919b, evidence https://github.com/Alike001/latch/blob/main/evidence/part2-mcp/2026-12-31T07-15-45-260Z-miners-paid.json
Demo video: https://youtu.be/DfrpUMuH_Nc · Full entry: https://github.com/Alike001/latch/blob/main/docs/PART2_SUBMISSION.md
```

## 7887 latch-company-registry

```
Miner 7887 (latch-company-registry) — CORPORATE_REGISTRY_LOOKUP_GENERAL
Repo: https://github.com/Alike001/latch-company-registry
Live endpoint: https://latch-company-registry.vercel.app/company (Vercel serverless, always on; floor price $0.01)
Source: National registers of Norway (Brønnøysund), France (INSEE Sirene) and Finland (PRH) where they apply; GLEIF everywhere else, with the LEI's own status kept apart; a lapsed LEI checked against Wikidata dissolution records; ambiguous names refused
Validation: Approved, 3 of 4 (31 Dec 06:15 UTC)
Paid through Telegraph MCP: receipt 0xec2a6aaed428a420e1e9b9c5549bc62e4697f7eb20325b4fae3440a076af246f, evidence https://github.com/Alike001/latch/blob/main/evidence/part2-mcp/2026-12-31T07-15-45-260Z-miners-paid.json
Demo video: https://youtu.be/DfrpUMuH_Nc · Full entry: https://github.com/Alike001/latch/blob/main/docs/PART2_SUBMISSION.md
```

## 7658 latch-au-water

```
Miner 7658 (latch-au-water) — SENSOR_TELEMETRY_VERIFY_GENERAL
Repo: https://github.com/Alike001/latch-au-water
Live endpoint: https://latch-au-water.onrender.com/telemetry (Render free tier: the first call after idle can take a minute; floor price $0.01)
Source: Victorian and Queensland water agencies
Validation: rejected, no answer to 4 of 4: its questions ask about private factory sensors, and it refuses rather than invents. Listed for review, not counted on to qualify.
Demo video: https://youtu.be/DfrpUMuH_Nc · Full entry: https://github.com/Alike001/latch/blob/main/docs/PART2_SUBMISSION.md
```
