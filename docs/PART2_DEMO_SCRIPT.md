# Season II Part 2 — demo video script (Miners track, target 3:45, limit 2–5 min)

The rules ask for "real functionality, plus evidence for every claimed contribution.
Include representative inputs, results, relevant error cases, costs and limitations."
Every scene below is a real command or page; nothing is mocked or edited.

Before recording:
- Terminal at a large font, browser at 125% zoom.
- `cd ~/Desktop/latch`.
- Run each `curl` once beforehand so the serverless functions are warm.
- Keep `jq` installed.

## 0:00–0:25 — Who and what (over the title card)

> "I'm Hammed, building Latch for Telegraph Season II. In Part 1, Latch was a
> controller that buys telemetry it doesn't own through Telegraph, and refuses
> answers it can't verify. For Part 2, I built the supply side: eight Miners, each
> its own repo and its own source. Seven passed Telegraph's validation. Every one
> answers from the primary source, says where the answer came from, and refuses what
> it can't check."

On screen: the table in `docs/PART2_SUBMISSION.md` §2 (Miner id, repo, intent,
source, validation result).

## 0:25–0:50 — Validation results from the node itself

```bash
for id in 7705 7715 7722 7724 7726 7773 7774 7725; do curl -s https://devnode.telegraphprotocol.com/api/miners/$id/validation | jq -c '{id: .registration_id, intent: .intents[0].intent_id, state: .intents[0].state, reason: .intents[0].reason}'; done
```

Say: "This is Telegraph's own validator, not my test. These are seven approved Miners.
Mail authentication, 7725, failed first; I'll come back to it in the limitations."

(Update the line about 7725 to its latest state before recording.)

## 0:50–2:05 — Bought through Telegraph MCP (the core scene)

> "Here's the point of a Miner: an agent buys from it. A Latch controller is about to
> dispatch a delivery and settle on-chain. It owns no weather feed, no chain node, no
> certificate checker, so it buys each missing fact through the official Telegraph
> MCP server, paying test USDC from escrow."

Show the recorded run (official MCP SDK client, Telegraph MCP server 2.4.5):

```bash
jq -c '.steps[] | select(.tool|test("ask")) | {why, miner: .result.miner, answer: .result.answer, cost: .result.cost_usd, receipt: .result.payment.receipt.receipt_hash, error: .result.error}' evidence/part2-mcp/2026-12-29T21-11-36-180Z-miners-paid.json
```

Point at, row by row:
- the storm risk (LOW) and the forecast;
- the gas price, then the open-market ask, where the network picked another Miner
  that agreed with ours to within about 0.6%;
- DNS and TLS for the endpoint the controller reports to;
- $0.01 per ask and a receipt hash for each;
- the honest failures: the wallet Miner was "not found" because it wasn't active
  yet, and the forecast says a field it can't source is missing.

Then show the two asks made after activation:

```bash
jq -c '.steps[] | select(.tool=="telegraph_ask_miner") | {miner: .result.miner, answer: .result.answer, receipt: .result.payment.receipt.receipt_hash}' evidence/part2-mcp/2026-12-30T05-3*-miners-paid.json
```

Say: "The wallet Miner reads my own test-USDC balance, 3.6, the same balance the
escrow just billed. The CVE Miner says Log4Shell scores 10."

Optional, if time allows: run it live with `LATCH_MCP_PAID=1 npx tsx
scripts/part2-mcp-miners.ts`. It takes about two minutes and costs about $0.07 test
USDC, so cut while it waits.

## 2:05–3:05 — Why these Miners are not wrappers (three quick live calls)

1. **Two sources must agree.**

   ```bash
   curl -s "https://latch-wallet-balance.vercel.app/balance?address=vitalik.eth&chain=base&token=USDC" | jq -r .answer
   ```

   Say: "One block, two independent nodes, ENS resolved on-chain. The answer names
   the block and whether both nodes agree."

2. **Who said it matters.**

   ```bash
   curl -s "https://latch-cve-priority.vercel.app/cve?cve=CVE-2024-3094" | jq -r .answer
   ```

   Say: "NVD, the CVE record, CISA's exploited list and FIRST's EPSS. Every score is
   labelled with who gave it, and the patch priority follows a rule you can read."

3. **Refusing beats guessing.**

   ```bash
   curl -s "https://latch-wallet-balance.vercel.app/balance?address=WETH9&chain=optimism" | jq
   curl -s "https://latch-cve-priority.vercel.app/cve?cve=log4shell" | jq
   curl -s "https://latch-cve-priority.vercel.app/cve?cve=CVE-2021-1234567" | jq
   ```

   Say: "A nickname isn't an address. A CVE nickname isn't an id. An id that was never
   issued is not found. Each gets a clear error, never a made-up number. The first
   one is a question Telegraph's validator actually asked."

## 3:05–3:30 — Open source, tested

Show one repo page, for example https://github.com/Alike001/latch-cve-priority: the
README's source table, the refusal table, and the "not checked" section. Then:

```bash
cd ~/Desktop/latch-cve-priority && npm test
```

Say: "Each repo has offline tests on recorded real responses and a LIVE=1 mode. The
YAML Telegraph reads is pinned on-chain to a commit of that repo."

## 3:30–3:45 — Costs and limitations

- **Network:** Ethereum Sepolia testnet.
- **Cost:** a 0.1 test USDC refundable bond per Miner; $0.01 test USDC per MCP ask
  (eight asks, $0.08); $0 for data, all from public sources (NWS, MET Norway, chain
  RPC, NVD, CISA, FIRST).
- **Limitations:**
  - Mail authentication (7725) failed validation first; logged and refixed.
  - The Australian water Miner (7658) was rejected: that intent's questions ask about
    private factory sensors, and I won't invent readings.
  - Solana token balances come from one provider, and the answer says so.
  - The sensor eval-pool upload mostly landed as off-intent, so I stopped it rather
    than pad the count.
