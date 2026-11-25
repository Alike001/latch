# Community and X posts

These drafts are public-safe. They do not claim that the Virtuals integration
or independent testing is complete.

## Telegraph Commercial Use Cases / Showcase post

Before posting, replace `[USE_CASE_NUMBER]` with the number shown in the thread
and confirm that the opportunity is still available.

> **Taking on [USE_CASE_NUMBER] — Virtuals: Telegraph Intelligence Marketplace
> for ACP (subject to availability confirmation).**
>
> I’m extending Latch rather than starting another product. Latch already has a
> working Mission 11 Apps & Agents path and active telemetry Provider:
> missing machine telemetry → bounded Telegraph purchase → Evidence Gate →
> CONTINUE or fail closed. The preserved Sepolia run includes a $0.01 test-USDC
> purchase, Provider/signal identifiers and receipt evidence.
>
> The ACP extension will expose this as a discoverable Virtuals job. An ACP
> client will fund a verified-telemetry request; Latch will buy the specialist
> intelligence through Telegraph, validate it, and return a deliverable carrying
> the result, decision, Telegraph cost and receipt. We will preserve ACP job and
> settlement evidence separately and clearly label sandbox/testnet behavior.
>
> Existing app: https://latch-control-room.onrender.com
> Repository: https://github.com/Alike001/latch
> Independent tester request: https://github.com/Alike001/latch/issues/17
>
> **What I need:** confirmation that this use case is still available, the
> official use-case number, and access/guidance for registering the buyer and
> provider agents in the Virtuals ACP sandbox. Happy to collaborate with a
> Virtuals builder who already has sandbox access.

## Independent tester request for Discord or direct messages

> Could one developer who is not part of Latch test its safe recovery workflow?
> No wallet, key, token or paid request is needed. Clone the repo, run one
> verification command, try the documented failure scenarios, and file the
> structured report—even if something fails or is confusing.
>
> Guide and request: https://github.com/Alike001/latch/issues/17
> Public demo: https://latch-control-room.onrender.com/control-room
>
> This is Telegraph Season II work. I’m looking for genuine technical feedback,
> not stars, likes or manufactured adoption.

## X thread for 2026-11-26

### Post 1

> Machines should not continue because an API returned HTTP 200.
>
> I built Latch for @Telegraphprotoc Season II: when an autonomous controller
> loses trusted telemetry, it can buy the missing signal, verify the evidence,
> then CONTINUE, REBUY, HOLD or ESCALATE.
>
> Built for the hackathon; testnet and simulation boundaries are explicit. 🧵

### Post 2

> The pain: a cold-chain cart enters infrastructure operated by another vendor.
> Its required temperature feed is missing or stale.
>
> Blindly continue? Stop for manual review? Build another bespoke integration?
>
> Latch uses a bounded Telegraph purchase as an operational recovery path.

### Post 3

> The working Sepolia run:
>
> missing telemetry → spend authority → $0.01 Telegraph purchase → Evidence
> Gate → CONTINUE
>
> It preserves Provider, cost, latency, signal and receipt evidence. Revoked
> spend or exhausted Provider retries ends at HOLD.
>
> https://latch-control-room.onrender.com

### Post 4

> Next I’m extending the same system to Virtuals ACP: an agent funds a verified
> telemetry job, Latch buys intelligence through Telegraph, and the ACP result
> returns with both commerce and evidence receipts.
>
> Want to test the current build honestly? No wallet needed:
> https://github.com/Alike001/latch/issues/17

## Suggested media

- Post 1: `evidence/stage11-ui/ui-after-landing-desktop.png`
- Post 3: `evidence/stage11-ui/ui-after-control-desktop.png`
- Showcase: link the deployed app rather than claiming ACP screenshots before a
  real job exists.
