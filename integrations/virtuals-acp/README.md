# Latch × Virtuals ACP

> **Update 2026-11-30:** real jobs now run on Base Sepolia without the
> `app-dev` sign-in, through the public ACP contract and the official SDK. See
> [the evidence](../../evidence/acp-testnet/README.md). The mainnet notes below
> remain accurate for the registered agents, which have no funded job.

Status: **buyer and seller SDK runtimes implemented locally; both agents,
offering and dashboard signers registered; both signer keys verified through
remote read-only SDK signing; live job evidence not yet created**.

**Funding pause (2026-11-30):** The owner has no Base USDC and expected a
Sepolia-only test. The registered pre-graduated ACP agents use Base mainnet
escrow, so this `$0.01` offering cannot produce a funded-job proof with
Sepolia test USDC. Do not request a transfer or start the live job unless the
owner explicitly chooses the real-money ACP route after reviewing its network
and costs. Latch's Mission 11 Telegraph purchase and core demo remain on
Ethereum Sepolia. Virtuals' separate `IS_TESTNET=true` environment would need
its own accessible account and agent registration; the current identities and
offering cannot simply be treated as testnet assets.
The maintained CLI confirms Base Sepolia (`84532`) exists under
`IS_TESTNET=true`, but its `app-dev.virtuals.io` OAuth page currently responds
with HTTP 401 Basic authentication before normal Virtuals sign-in. Access to
that testnet account/registry is the current blocker for the no-real-money ACP
job; ask Virtuals DevRel for the supported public flow or authorized access.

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

Current Base mainnet read: buyer and seller embedded wallets each have `0`
USDC and `0` ETH. The buyer destination is
`0x7788f8bbb016cf1872723fee5ae20fb6478cf186`, and native Base USDC is
`0x833589fCD6eDb6E08f4c7C32D4f71b54bdA02913`. A $0.01 ACP job requires
at least $0.01 Base USDC in that buyer wallet. Funding source and any transfer
fees must be reviewed before moving funds; Sepolia test USDC cannot fund this
Base escrow.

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
- a Base `JobFunded` log lookup that obtains the real funding transaction hash
  absent from the SDK's chat event;
- a local mode-600 replay journal that prevents a second paid Telegraph ask for
  the same ACP job;
- an unlisted GitHub Gist publisher for a durable public HTTPS deliverable;
- seller and buyer Node SDK listeners with explicit live-action gates. The
  buyer independently checks Base funding, the delivered requirement, the
  pinned Telegraph Provider and an Evidence Gate replay at both publication
  time and buyer assessment time before completing.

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
The signer authentication step is complete. The remaining gated steps, if the
owner chooses the Base ACP route, are:

1. Confirm the exact Base USDC amount, fees and funding source with the user.
2. Fund only the buyer with the explicitly approved minimum and run one job.
3. Preserve the actual job history, Base transaction, Telegraph Sepolia receipt
   and buyer assessment. Keep Telegraph on Ethereum Sepolia testnet.

## Running the one-job flow after funding approval

ACP escrow is on **Base mainnet** even for these pre-graduated agents. The
registered price is **$0.01 USDC**. A separate Base funding transaction and
possibly fees are needed; these instructions are not authority to fund or run
the job. Telegraph acquisition remains on **Ethereum Sepolia testnet**.

Store the dashboard seller and buyer P-256 private keys in separate files
outside the repository, owned by your user and readable only by that user
(`chmod 600`). The Gist is unlisted but readable by anyone with its URL.
Never paste keys into a command, chat, issue, log, evidence file or repository.
If a signer key was copied into a Telegram chat, replace that signer in the
Virtuals dashboard before funding its wallet. The helper commands below accept
the newly generated one-line key as hidden terminal input and create the files
without overwriting any existing key:

```bash
npm run virtuals:save-seller-key
npm run virtuals:save-buyer-key
npm run virtuals:auth-check
```

You can check one signer at a time with `npm run virtuals:auth-check -- seller`
or `npm run virtuals:auth-check -- buyer`. This makes a fresh remote
`signMessage` request through the SDK and reads the matching registered agent;
it does not submit an onchain transaction.

The default file paths are `~/.config/latch/virtuals-acp/seller.key` and
`~/.config/latch/virtuals-acp/buyer.key`. The folder is mode 700; files are
mode 600. The helper validates that each input is a base64 PKCS#8 P-256 private
key. If a file already exists, it refuses to overwrite it; review and remove
the obsolete file yourself before storing a replacement. A custom path can
still be selected through these environment variables:

```text
LATCH_ACP_SELLER_SIGNER_FILE=/absolute/private/path/seller.key
LATCH_ACP_BUYER_SIGNER_FILE=/absolute/private/path/buyer.key
```

Run `npm run virtuals:auth-check` first. It authenticates and reads each
registered identity; it does not create or fund a job. The runtime scripts
are gated separately.

The seller uses the locally authenticated GitHub CLI for Gist access; its
current account has the `gist` scope. `LATCH_ACP_GIST_TOKEN_FILE` is an optional
override for a separate mode-600 token file outside the repository.

After explicit approval, start the seller with `LATCH_ACP_LIVE_JOB=1` and
`LATCH_LIVE_PAID=1` using `npm run virtuals:seller`. Start the buyer with the
same gates using `npm run virtuals:buyer -- --create`. The buyer also needs
enough **Base mainnet USDC** in its embedded wallet to fund the $0.01 job.
Starting without `--create` listens to an existing in-flight job. The seller
resumes an already-published deliverable without purchasing Telegraph again.
For this first controlled run, the seller accepts only the registered Latch
Buyer as client and self-evaluator. Opening sales to other buyers requires a
separate price, authorization and spending-policy review.
If a paid ask occurred but publication was interrupted, the seller journal
stops automatic replay and requires manual recovery. The buyer also claims a
job locally before calling Base `fund()`; an uncertain funding attempt needs
manual chain inspection before retrying.

The resulting record must include the ACP job ID, Base funding transaction,
Telegraph Sepolia receipt, verified reading and decision, raw Gist URL,
submission and completion transaction/history. A completed self-purchased job
demonstrates the integration; it is not independent customer adoption.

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

- The Virtuals SDK is an optional dependency because the deployed Latch app
  and Provider do not use it. Its current upstream dependency tree has high
  severity npm advisories with no published fix. CI audits the core dependency
  set with `npm audit --omit=optional --audit-level=high`; this does not certify
  the optional ACP runtime as vulnerability-free. Recheck `npm audit` and
  upstream releases before operating an ACP seller for outside buyers.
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
