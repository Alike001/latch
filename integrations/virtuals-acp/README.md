# Latch × Virtuals ACP

Status: **contract and testnet CLI adapter implemented; live ACP identity and job
evidence not yet created**.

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

- Maintained CLI: `@virtuals-protocol/acp-cli@1.0.40`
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

1. Install Node.js `>=20.19.0`, as required by the published CLI package.
2. Install the official CLI:

   ```bash
   npm install -g @virtuals-protocol/acp-cli@1.0.40
   ```

3. Authenticate using the split flow. Do not run the blocking bare configure
   command through an agent harness:

   ```bash
   IS_TESTNET=true acp configure start --json
   # Open the returned URL yourself, then:
   IS_TESTNET=true acp configure complete --request-id <requestId> --json
   ```

4. Create separate buyer and Provider agents, and add restricted/ACP-only
   signers through the Virtuals approval flow.
5. Fund only the sandbox amount needed for the job.
6. Run the read-only Latch preflight:

   ```bash
   npm run virtuals:preflight
   ```

7. Create the `Verified Telegraph Telemetry` offering using the arguments
   emitted by the integration contract.
8. Create and fund an actual buyer job.
9. Authorize a separate live Telegraph purchase for that job.
10. Submit the HTTPS deliverable, complete or reject the ACP job, and preserve
    both payment layers.

The administrator also supplied the official Python SDK. Latch uses the CLI
path first because the repository and integration are TypeScript and the CLI
currently exposes the complete required lifecycle. The Python SDK remains a
fallback if the CLI path blocks the live job.

## Safety and truthfulness

- OAuth and signer keys stay in the Virtuals-supported keychain/dashboard flow.
- No signer, OAuth token or wallet secret belongs in this repository.
- `IS_TESTNET=true` is enforced by the Latch CLI executor.
- A real ACP job and a new Telegraph payment are not yet authorized.
- Do not claim this commercial use case until both are complete and reproducible.

Official references:

- https://github.com/Virtual-Protocol/acp-cli
- https://github.com/Virtual-Protocol/acp-node-v2
- https://github.com/Virtual-Protocol/agent-commerce-protocol
