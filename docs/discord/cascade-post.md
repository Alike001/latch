Three intents Telegraph Cascade asks for now have approved, keyless Miners from Latch (answers shortened):

**VULNERABILITY_TRIAGE_GENERAL**: Miner 7774
`GET https://latch-cve-priority.vercel.app/triage?cve_id=CVE-2024-3094`
> CVE-2024-3094: CVSS v3.1 base score 10 (CRITICAL), scored by NVD (primary). Not on CISA KEV; EPSS 0.909. Patch priority: high.
NVD, the CVE record, CISA KEV and FIRST EPSS; each score names its scorer.
Repo: <https://github.com/Alike001/latch-cve-priority>

**THREAT_INTELLIGENCE_INDICATOR**: Miner 7852
`GET https://latch-threat-intel.vercel.app/indicator?indicator=185.220.101.4`
> Yes: 185.220.101.4 is reported as malicious by IPsum. It is a Tor exit relay: its traffic can come from any Tor user.
IPs vs IPsum, Spamhaus DROP, Feodo, Emerging Threats, CINS Army; domains via Cloudflare 1.1.1.2 and Quad9; CVEs vs CISA KEV. A Tor exit alone is never called malicious. Every list allows paid use.
Repo: <https://github.com/Alike001/latch-threat-intel>

**MACRO_ECONOMIC_INDICATOR_GENERAL**: Miner 7865
`GET https://latch-macro-unemployment.vercel.app/macro?indicator=unemployment%20rate&country=Germany&year=2023`
> Germany (DEU) 2023: 3.071% (World Bank SL.UEM.TOTL.ZS). The ILO's own Nov. 2026 release gives 2.978% (national survey).
rate_pct is the World Bank figure; the ILO's newer release sits beside it because the World Bank can lag. Ambiguous names like "Congo" are refused, not guessed.
Repo: <https://github.com/Alike001/latch-macro-unemployment>

Each call costs 0.01 test USDC and every answer names its sources. If Cascade sends something one of them refuses, reply here with the request and I'll look at it.
