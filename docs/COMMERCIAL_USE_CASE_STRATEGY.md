# Commercial Use Case Strategy — 2026-11-25

## Source and status

This record preserves guidance shared by a Telegraph administrator in the
Season II Commercial Use Cases Discord thread on 2026-11-25. It is
user-supplied evidence, not an independently verified rule change.

The administrator advised builders to:

- prioritize the new Tencent, ByteDance and Virtuals opportunities;
- finish existing use cases before taking an additional unclaimed one;
- build Apps & Agents when prior work focused on Miners or Evaluators;
- reuse existing products, Miners and Evaluators instead of starting over;
- allow one strong application to address multiple ecosystem use cases;
- demonstrate working functionality, real Telegraph intelligence consumption,
  receipts, independently sourced evidence and measurable results;
- state the commercial customer, reason to pay and recurring-revenue path;
- label sandbox and testnet behavior clearly;
- provide a repository, walkthrough, results and live demonstration;
- think beyond the hackathon toward products, users and recurring revenue.

The administrator directly advised the Latch builder to focus on these Apps,
Agents and integration opportunities for the highest chance of winning and of
turning the project into a product, while separately investigating the
Evaluator query.

## Evidence impact

This guidance does not invalidate Mission 11 Route 2. It changes prioritization:

1. Finish and submit the working Latch Apps & Agents and Miner contributions.
2. Keep the failed Evaluator route paused; do not retrain or re-register without
   new evidence and the existing quality gates.
3. Make the current app demonstrable, truthful and commercially legible.
4. Only then claim one adjacent commercial opportunity that reuses the same
   purchase, budget, receipt, verification and audit capabilities.

The reusable product statement is:

> Latch is an intelligence-assurance layer for autonomous systems. It purchases
> missing specialist intelligence through Telegraph, validates the evidence,
> and records the resulting autonomous decision.

The cold-chain machine remains the first concrete deployment. This broader
statement must not turn Latch into a generic chatbot or erase its telemetry
market origin.

## Opportunity assessment

### 1. Virtuals — Telegraph Intelligence Marketplace for ACP

**Fit: strongest adjacent opportunity.**

**Claim status:** confirmed available as Commercial Use Case **#07** by the
Telegraph administrator on 2026-11-25. The administrator explicitly approved
Latch proceeding.

The administrator asked Latch to prioritize one complete funded ACP job first:

1. Virtuals agent discovers the Latch offering;
2. client creates the job;
3. Provider proposes the advertised budget;
4. client funds ACP escrow;
5. Latch purchases the required intelligence through Telegraph;
6. Latch independently verifies it and submits the final deliverable;
7. client completes the job and releases payment;
8. both payment and result histories are preserved.

### ACP sandbox setup correction — 2026-11-26

The administrator clarified that the ACP sandbox is **not** the same as the
Virtuals CLI testnet environment. The attempted `IS_TESTNET=true` split OAuth
correctly reached `app-dev.virtuals.io`, but that host returned HTTP `401` with
Basic authentication and the request remained pending. No identity or payment
was created.

The approved setup path is now:

1. register buyer and seller agents through `https://app.virtuals.io/acp/join`;
2. keep both agents pre-graduated for sandbox testing;
3. create the smart wallet and whitelist a dedicated developer wallet;
4. use the official ACP Python self-evaluation flow for the first lifecycle;
5. price the initial offering at `$0.01`;
6. keep Telegraph purchases on Ethereum Sepolia testnet;
7. confirm both registrations before funding anything.

The seller is the real Latch ACP service; the buyer exists only to initiate and
evaluate the sandbox job. Never place a developer-wallet private key in the
repository, evidence, chat or Discord.

Registration checkpoint completed 2026-11-26:

- seller: `Latch Intelligence`;
- seller public agent ID: `01a21771-a5b1-7f9f-94d2-36fafa5b4af1`;
- seller EVM wallet: `0xb72c491988e3abd48537f8f80816f131a22441e3`;
- buyer: `Latch Buyer`;
- buyer public agent ID: `01a21776-2325-7f34-9956-5881ec3711d7`;
- buyer EVM wallet: `0x7788f8bbb016cf1872723fee5ae20fb6478cf186`;
- both identities use newly generated embedded wallets;
- both balances were `$0.00` at capture;
- no token, funding, signer, offering, job or transaction was created as part
  of registration.

Offering checkpoint completed 2026-11-26:

- seller offering: `verifiedTelemetry`;
- fixed price: `$0.01`;
- SLA: `10` minutes;
- no separate working-capital request;
- requirements: required sensor, metric, accepted units, maximum age,
  plausible range and integrity policy;
- deliverable: HTTPS JSON result containing the verified reading, Evidence Gate
  decision, Telegraph purchase/receipt evidence, ACP funding reference and job
  economics;
- sample request uses `cold-zone-b-temp`;
- sample deliverable links to the preserved real Telegraph testnet recovery
  summary;
- creating the offering did not fund a wallet or initiate a job.

The standard ACP CLI account link completed successfully and read-only
`agent list` returned exactly these two identities and the offering above. Both
agents have empty `chains` arrays, consistent with not being graduated or
publicly registered on a marketplace chain. The account-link wallet is the
Virtuals owner/login identity and is not either agent wallet.

Reliability correction completed 2026-11-28:

- the local executor no longer forces the obsolete `IS_TESTNET=true` route;
- the code now labels the environment `virtuals_pregraduated`;
- the default offering name and price match the registered
  `verifiedTelemetry` / `$0.01` service;
- lifecycle builders require an explicit positive chain ID instead of silently
  inventing Base Sepolia for agents whose `chains` arrays are empty;
- the read-only preflight uses account-scoped `agent list` and reports
  `safeToFund: false` until the signer gate is cleared;
- the current CLI documents a platform-managed restricted/ACP-only signer
  policy, but no signer was created and no funding was performed.

After #07 works end to end, the same integration may be generalized to multiple
specialist-intelligence types and potentially demonstrate #08 (Independent
Agent Commerce Evaluation) and #09 (Autonomous Intelligence Businesses). Do not
claim #08 or #09 before that extension exists.

Reusable Latch capabilities:

- bounded intelligence purchasing;
- Provider discovery/pinning boundary;
- payment and receipt evidence;
- deterministic result verification;
- completed-result and audit records;
- real Telegraph testnet proof.

Implemented locally on 2026-11-25:

- strict ACP telemetry requirement and deliverable contracts;
- conversion to Latch's canonical Telegraph request;
- maintained Virtuals ACP CLI testnet adapter pinned to `1.0.40`;
- fail-closed Evidence Gate replay and mandatory Telegraph payment evidence;
- separate Virtuals and Telegraph network/payment labels;
- funded-job evidence plus job value, intelligence cost and projected-margin
  reporting;
- read-only identity, chain, balance and offering preflight;
- 13 integration tests, with the complete repository suite passing 90/90.

Required before claiming a completed commercial demonstration:

- register pre-graduated buyer and seller agents through the ACP Service
  Registry;
- create the smart wallet and whitelist a dedicated developer wallet without
  exposing its private key;
- create the discoverable offering in the ACP sandbox;
- execute a real ACP job whose intelligence is purchased through Telegraph;
- preserve ACP and Telegraph payment/result evidence separately;
- document installation and reproduction steps.

The contract and adapter may be described as implemented. Do not claim the
commercial use case as completed until the live sandbox job runs end to end.

### 2. Tencent — Independent Enterprise Agent Verification

**Fit: conceptually strong, larger implementation gap.**

The Evidence Gate and missing-intelligence recovery pattern are reusable, but a
qualifying entry requires actual Tencent Cloud ADP or Hunyuan use across several
enterprise tasks. This is a future extension, not current functionality.

### 3. Tencent — Enterprise Decision Assurance

**Fit: commercially strong, but would require a new decision domain.**

Latch's assurance loop fits supplier or counterparty decisions, but a real
Hunyuan-powered business case, source-backed specialist intelligence and a
materially changed decision are not yet implemented.

### ByteDance opportunities

**Fit: weak for the current deadline.** Creative generation and visual quality
assurance would reuse little of the telemetry Provider and would risk producing
an unrelated second application.

## Decision

- Current committed work: polish, verify and submit Latch for Apps & Agents and
  Miner/Provider.
- Adjacent commercial target: Virtuals — Telegraph Intelligence Marketplace for
  ACP, officially confirmed as use case #07. The local integration contract is
  implemented; identity setup and a real funded sandbox job remain gated.
- Evaluator: preserve evidence and await administrator guidance; no blind retry.
- UI: use the Instrument Panel direction so a judge can understand the complete
  failure-to-decision loop in under 90 seconds.

## Claim record

The administrator confirmed #07 is available and told Latch to proceed. The
claim post and response are user-supplied Discord evidence. Remaining public
communication rules:

1. describe #07 as claimed and in progress, not completed;
2. prioritize the funded end-to-end job over speculative breadth;
3. preserve testnet and sandbox labels;
4. only mention #08/#09 as possible follow-ons until independently demonstrated.

