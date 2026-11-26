# Latch × Virtuals ACP

Status: **contract and lifecycle adapter implemented; pre-graduated ACP buyer
and seller registration plus live job evidence not yet created**.

## Commercial use case

This integration targets confirmed Commercial Use Case **#07 — Virtuals:
Telegraph Intelligence Marketplace for ACP**. A Virtuals agent should be able
to purchase a `Verified Telegraph
Telemetry` job without integrating an individual telemetry Provider.

```text
ACP job requirement
→ ACP budget and escrow
→ Latch Telegraph purchase
→ deterministic Evidence Gate replay
→ deliverable with intelligence + decision + Telegraph receipt
→ ACP client completes or rejects the job
```

The ACP service price defaults to `$0.03`. The demonstrated Telegraph cost is
`$0.01`, so the deliverable reports the funded ACP job value, Telegraph cost and
projected gross margin rather than claiming unsettled revenue.

## Official integration surface

- Service Registry: `https://app.virtuals.io/acp/join`
- Python SDK: `virtuals-acp`
- Maintained CLI reference: `@virtuals-protocol/acp-cli@1.0.40`
- Maintained Node SDK: `@virtuals-protocol/acp-node-v2`
- Sandbox chain: Base Sepolia, chain `84532`
- Job lifecycle: `open → budget_set → funded → submitted → completed/rejected`

The legacy `@virtuals-protocol/acp-node` package is deprecated and must not be
used.

## What is implemented

- strict ACP telemetry requirement schema;
- conversion to Latch's canonical Telegraph request;
- fixed-price discoverable offering arguments;
- Base Sepolia client-job and Provider-submit arguments;
- fail-closed ACP deliverable builder;
- independent Evidence Gate replay;
- mandatory positive Telegraph payment, Provider ID, signal ID and receipt;
- explicit Virtuals testnet and Ethereum Sepolia labels;
- mandatory funded-job transaction evidence;
- ACP job value, Telegraph cost and projected gross-margin calculation;
- read-only ACP identity/chain/balance/offering preflight.
- argument builders for discovery, job creation, Provider budget, client
  funding, deliverable submission, completion and final history capture.

The code cannot manufacture a successful deliverable from a simulation or from
a rejected reading.

## Prerequisites for a real job

The Telegraph administrator clarified on 2026-11-26 that the ACP sandbox is a
pre-graduated-agent flow on the public Service Registry, not the CLI's separate
`IS_TESTNET=true` environment. Do not retry the `app-dev.virtuals.io` OAuth
request for this demonstration.

1. Register two agents at `https://app.virtuals.io/acp/join`:
   - buyer: sandbox discovery, purchase and evaluation;
   - seller: the actual Latch verified-intelligence service.
2. Keep both agents pre-graduated.
3. Create the smart wallet and whitelist a dedicated developer wallet. Never
   copy its private key into this repository, evidence, chat or Discord.
4. Record only the non-secret buyer/seller wallet addresses and entity IDs.
5. Confirm both registrations before funding anything.
6. Prepare the official Python self-evaluation flow and the `$0.01` offering.
7. Keep the Telegraph acquisition on Ethereum Sepolia testnet.

The installed CLI remains useful as a command-surface reference, but its
testnet OAuth environment is not the approved sandbox onboarding path for this
use case.

Historical CLI installation reference:

   ```bash
   npm install -g @virtuals-protocol/acp-cli@1.0.40
   ```

The administrator also supplied the official Python SDK. Latch uses the CLI
path first because the repository and integration are TypeScript and the CLI
currently exposes the complete required lifecycle. The Python SDK remains a
fallback if the CLI path blocks the live job.

## Safety and truthfulness

- OAuth and signer keys stay in the Virtuals-supported keychain/dashboard flow.
- No signer, OAuth token or wallet secret belongs in this repository.
- The CLI testnet executor is not used for the approved pre-graduated sandbox
  onboarding flow.
- A real ACP job and a new Telegraph payment are not yet authorized.
- Do not claim this commercial use case until both are complete and reproducible.

Official references:

- https://github.com/Virtual-Protocol/acp-cli
- https://github.com/Virtual-Protocol/acp-node-v2
- https://github.com/Virtual-Protocol/agent-commerce-protocol
