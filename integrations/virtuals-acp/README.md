# Latch × Virtuals ACP

Status: **contract and fail-closed lifecycle preparation implemented; buyer,
seller, offering and dashboard signers registered; live job evidence not yet
created**.

## Commercial use case

This integration targets confirmed Commercial Use Case **#07 — Virtuals:
Telegraph Intelligence Marketplace for ACP**. A Virtuals agent should be able
to purchase a `verifiedTelemetry` job without integrating an individual
telemetry Provider.

```text
ACP job requirement
→ ACP budget and escrow
→ Latch Telegraph purchase
→ deterministic Evidence Gate replay
→ deliverable with intelligence + decision + Telegraph receipt
→ ACP client completes or rejects the job
```

The registered ACP service price is `$0.01`. The demonstrated Telegraph cost is
also `$0.01`, so the first job proves the complete payment and delivery path; it
does not claim a positive margin. Future pricing must cover intelligence cost,
runtime cost and a sustainable service margin.

## Official integration surface

- EconomyOS agent registry: `https://app.virtuals.io/os`
- Python SDK: `virtuals-acp`
- Maintained CLI reference: `@virtuals-protocol/acp-cli@1.0.40`
- Maintained Node SDK: `@virtuals-protocol/acp-node-v2`
- ACP environment: standard EconomyOS with pre-graduated agents; current CLI
  reports Base `8453` under its `mainnet` chain list
- Job lifecycle: `open → budget_set → funded → submitted → completed/rejected`

The legacy `@virtuals-protocol/acp-node` package is deprecated and must not be
used.

## What is implemented

- strict ACP telemetry requirement schema;
- conversion to Latch's canonical Telegraph request;
- fixed-price offering arguments matching the registered `$0.01` offering;
- explicit-chain client-job and Provider-submit arguments that refuse to guess
  a chain for pre-graduated agents;
- fail-closed ACP deliverable builder;
- independent Evidence Gate replay;
- mandatory positive Telegraph payment, Provider ID, signal ID and receipt;
- explicit Virtuals pre-graduated and Telegraph Sepolia labels;
- mandatory funded-job transaction evidence;
- ACP job value, Telegraph cost and projected gross-margin calculation;
- read-only ACP account/agent preflight that is safe before signer setup;
- argument builders for discovery, job creation, Provider budget, client
  funding, deliverable submission, completion and final history capture;
- an offline funded-job executor that checks funding, seller capability and
  achievable integrity policy before acquisition, then independently verifies
  purchased telemetry and requires an HTTPS deliverable publisher.

The code cannot manufacture a successful deliverable from a simulation or from
a rejected reading.

## Prerequisites for a real job

The Telegraph administrator clarified on 2026-11-26 that the ACP sandbox is a
pre-graduated-agent flow on the public Service Registry, not the CLI's separate
`IS_TESTNET=true` environment. Do not retry the `app-dev.virtuals.io` OAuth
request for this demonstration.

Completed registration uses two agents under `https://app.virtuals.io/os`:
   - buyer: sandbox discovery, purchase and evaluation;
   - seller: the actual Latch verified-intelligence service.
Both agents remain pre-graduated and the `verifiedTelemetry` offering exists.
Both dashboard signers are registered with the EVM `VIRTUALS-ONLY` policy, and
their keys are held by the user outside this repository. The CLI account can
list the agents but cannot use dashboard keys absent from its local keystore;
`acp browse` returned `NO_SIGNER`. The maintained Node SDK accepts dashboard
P-256 signer keys and is the intended runtime path.
The remaining gated steps are:

1. Finish the Node SDK buyer/seller runtimes and local secret loading. Never
   copy signer keys into this repository, evidence, chat or Discord.
2. Provide a durable HTTPS publication path for each job's JSON result and
   prevent event replay from triggering duplicate paid Telegraph requests.
3. Prove the SDK event flow with mocks, including funding, purchase, delivery,
   evaluation and failure paths.
4. Confirm the exact Base USDC amount, fees and funding source with the user.
5. Fund only the buyer with the explicitly approved minimum and run one job.
6. Keep the Telegraph acquisition on Ethereum Sepolia testnet.

The installed CLI is authenticated against the standard EconomyOS environment.
The obsolete `IS_TESTNET=true`/`app-dev.virtuals.io` route is deliberately
removed from the executor.

Historical CLI installation reference:

   ```bash
   npm install -g @virtuals-protocol/acp-cli@1.0.40
   ```

The administrator-linked Python `self_evaluation` example was removed from the
current SDK repository. Its last historical version used a whitelisted EOA and
must not be treated as authority for the new embedded-wallet flow.

## Safety and truthfulness

- OAuth and signer keys stay outside version control; the Node SDK runtime will
  read signer keys only from local process configuration.
- No signer, OAuth token or wallet secret belongs in this repository.
- The CLI testnet executor is not used for the approved pre-graduated sandbox
  onboarding flow.
- A real ACP job and a new Telegraph payment are not yet authorized.
- Do not claim this commercial use case until both are complete and reproducible.

Official references:

- https://github.com/Virtual-Protocol/acp-cli
- https://github.com/Virtual-Protocol/acp-node-v2
- https://github.com/Virtual-Protocol/agent-commerce-protocol
