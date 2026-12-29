# Season II Part 2 — demo video script (target 3:30, limit 2–5 min)

The rules ask for "real functionality, plus evidence for every claimed contribution.
Include representative inputs, results, relevant error cases, costs and limitations."
Every scene below is a real command or page; nothing is mocked. Record the
terminal at a large font size and the browser at 125% zoom.

## 0:00–0:25 — The problem (say this over the title card)

> "Telegraph lets agents buy telemetry. On 29 December I asked Telegraph for the water
> level of a Queensland river gauge. The top-ranked Provider answered zero metres,
> status OK, no source. The Queensland agency's own reading was 1.607 metres. My
> Part 2 work is about measuring that difference, so Telegraph can tell plausible
> telemetry from correct telemetry."

## 0:25–1:05 — Telegraph MCP evidence (Mission 11 request)

```bash
jq '{client: "\(.client.name) \(.client.version)", server: "\(.server.name) \(.server.version)", network, ask: .params, miner: .steps[2].result.miner, answer: .steps[2].result.answer, cost_usd: .steps[2].result.cost_usd, payment: .steps[2].result.payment, escrow_before: .steps[1].result.escrow.balance_usdc, escrow_after: .steps[3].result.escrow.balance_usdc, truth: .independent_truth}' evidence/part2-mcp/2026-12-29T07-48-55-106Z-paid.json
```

Point at: MCP server 2.4.4, Ethereum Sepolia testnet, $0.01 test USDC, the receipt,
the Miner that answered (`asuraproof-iot-sensor`), `value: 0`, and the agency truth.

## 1:05–2:15 — Evaluation pool: SENSOR_TELEMETRY_VERIFY_GENERAL (new)

1. Show `evalpool/sensor-telemetry/MANIFEST.json`: rows, sensors, publishers,
   metrics, faults, question styles, similarity gate. (The rows themselves are
   private; the manifest holds counts and hashes.)
2. Explain one fault on screen, in words, without showing a row: "asked for 10:30
   Eastern Daylight Time; the wrong answer applies the wrong daylight-saving offset,
   so it is the reading from an hour later."
3. Run the independent check live:
   ```bash
   npx tsx evalpool/sensor-telemetry/verify.ts 15
   ```
   It refetches each sampled row's USGS/NOAA source and prints MATCH per row.
4. Show the node's acceptance:
   ```bash
   curl -s "https://devnode.telegraphprotocol.com/api/evalpool/submissions/mine?submitter=0x95dC03c1F3937341aEa4943fC5376085fDffBEba&intent_id=SENSOR_TELEMETRY_VERIFY_GENERAL" | jq '.rows | group_by(.status) | map({status: .[0].status, n: length})'
   ```

## 2:15–2:50 — Evaluation pool: GRID_POWER_PRICE_GENERAL

Same three beats: `evalpool/grid-power-price/MANIFEST*.json` (official Energy-Charts
and Elexon prices, ECB conversion, GB settlement periods and clock changes), the
spot check that matched Elexon 9/9, and the node's `submissions/mine` counts.

## 2:50–3:20 — The Australian water Miner, honestly

```bash
curl -s "https://latch-au-water.onrender.com/telemetry?sensor=QLD%20143001C&metric=water%20level" | jq
curl -s "https://latch-au-water.onrender.com/telemetry?sensor=USGS%2001646500&metric=gage%20height" | jq
curl -s https://devnode.telegraphprotocol.com/api/miners/7658/validation | jq '.intents[0] | {state, reason}'
```

Say: "It answers real Queensland and Victorian gauges with the agency's licence and
quality code, and refuses what it cannot read. Validation rejected it because this
intent's test questions ask for private factory sensors; I did not make up readings
to pass."

## 3:20–3:35 — Costs and limitations

- Network: Ethereum Sepolia testnet. Spend: $0.01 test USDC for the MCP ask, 1 test
  USDC refundable Miner bond, $0 for data (all public-domain or CC BY sources).
- Limitations: references are archived readings (fixed dates), not live; NOAA
  meteorological series are as published (not separately verified like water level);
  the Miner is not routable on Telegraph.
