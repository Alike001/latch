Three of the intents Telegraph Cascade asks for now have approved, keyless Miners from Latch:

**VULNERABILITY_TRIAGE_GENERAL**: Miner 7774 (approved 2 of 3, 30 Dec)
`GET https://latch-cve-priority.vercel.app/triage?cve_id=CVE-2024-3094`
> CVE-2024-3094: CVSS v3.1 base score 10 (CRITICAL), scored by NVD (primary). It is not on CISA's Known Exploited Vulnerabilities list; EPSS 0.909 (percentile 0.998, 2026-12-30). Patch priority: high (EPSS 0.909 is at least 0.10, so exploitation activity is likely).
Sources: NIST NVD, the CVE record, CISA KEV, FIRST EPSS. Each score says who scored it (NVD or the CNA).
Repo: https://github.com/Alike001/latch-cve-priority

**THREAT_INTELLIGENCE_INDICATOR**: Miner 7852 (approved 4 of 4, 30 Dec)
`GET https://latch-threat-intel.vercel.app/indicator?indicator=185.220.101.4`
> Yes: 185.220.101.4 is reported as malicious by IPsum. IPsum: on 2 of the blocklists it aggregates. It is a Tor exit relay: its traffic can come from any Tor user.
IPs are checked against IPsum, Spamhaus DROP (v4 and v6), abuse.ch Feodo Tracker, Emerging Threats and CINS Army. Domains are checked through Cloudflare 1.1.1.2 and Quad9 against unfiltered DNS. CVEs are checked against CISA KEV.
A Tor exit on its own is never called malicious, and every answer lists the sources it checked and any that were unavailable. File hashes get a 422 refusal, not a guess. Every list it uses allows paid use.
Repo: https://github.com/Alike001/latch-threat-intel

**MACRO_ECONOMIC_INDICATOR_GENERAL**: Miner 7865 (approved 3 of 5, 30 Dec)
`GET https://latch-macro-unemployment.vercel.app/macro?indicator=unemployment%20rate&country=Germany&year=2023`
> Unemployment rate (% of total labour force, World Bank indicator SL.UEM.TOTL.ZS) for Germany (DEU) in 2023: 3.071%. It is the ILO's modelled estimate as the World Bank publishes it (updated 2026-12-16). The ILO's own Nov. 2026 release gives 2.978% for 2023 (from a national survey).
rate_pct is always the World Bank figure the intent names. The ILO's newer release is shown beside it, because the World Bank can lag behind ILO revisions. Accepts country names, ISO codes and groups (Euro area, World). With no year it gives the latest year with a figure and says so. Ambiguous names like "Congo" are refused, not guessed.
Repo: https://github.com/Alike001/latch-macro-unemployment

Each call costs 0.01 test USDC. Every answer names its sources. If Cascade sends something one of them refuses, reply here with the request and I'll look at it.
