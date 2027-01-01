# Season II Part 2: posts to publish

## 1. `/submit` comment on telegraphprotocol/bounties#199

```
/submit Season II Part 2, Miners track: Latch's supply side, fourteen Telegraph Miners.

Latch is a controller that buys facts it doesn't own through Telegraph, checks them, then decides. For Part 2 I built the Miners it buys from: each its own repo, its own primary source, a different intent, tests on recorded responses, and a README that says what it checks and what it refuses.

- 12 approved by Telegraph's validator: 7705 TLS, 7715 DNS, 7722 forecast, 7724 storm, 7726 gas, 7773 wallet balance, 7774 CVE (two intents), 7852 threat intel, 7853 token supply, 7865 unemployment, 7869 URL safety, 7887 company registry
- 2 not approved and listed as such: 7725 mail auth (2 of 5, four attempts), 7658 au-water (its questions ask about private sensors; Latch won't invent readings)
- Every approved Miner was bought through Telegraph MCP with a receipt. The demo run paid eight in a row for $0.08 test USDC: evidence/part2-mcp/2026-12-31T07-15-45-260Z-miners-paid.json
- Evaluation pool material: 450 signed rows (GRID_POWER_PRICE_GENERAL, SENSOR_TELEMETRY_VERIFY_GENERAL) in eligible, admitted or quarantine status submitted; rejected rows left out. Method: evalpool/README.md
- Refusals shown live: a token nickname instead of an address (400), a CVE that was never issued (404), a company that isn't registered (404)

- Video (3:03): https://youtu.be/DfrpUMuH_Nc
- Repo and Miner table: https://github.com/Alike001/latch
- Full entry: https://github.com/Alike001/latch/blob/main/docs/PART2_SUBMISSION.md

Network: Ethereum Sepolia testnet. The official Anjoman form is submitted separately.
```

## 2. X thread

Post 1 (main):
```
Machines can buy the facts they don't have.

For @Telegraphprotoc Season II I built 14 Miners that sell them: storm alerts, gas, wallet balances, DNS, TLS, threat intel, company registers and more.

12 passed Telegraph's validator.

Demo: https://youtu.be/DfrpUMuH_Nc
```

Post 2 (reply):
```
A depot controller decides if a truck leaves. It buys 8 answers through Telegraph MCP: 1 cent and a receipt each.

Last one: the supplier it's about to pay is Wirecard. The register still says ACTIVE, but it was dissolved. The truck goes; the payment waits for a person.
```

Post 3 (reply):
```
Saying no is part of the job: wrong inputs get a clear error, never a made-up answer.

Two Miners didn't pass validation, and they're listed, not hidden.

Every Miner is open source in its own repo:
https://github.com/Alike001/latch
```
