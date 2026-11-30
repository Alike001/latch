# Virtuals ACP jobs on Base Sepolia, 2026-11-30

Commercial use case #07. Five real jobs on Virtuals' public ACP contract
[`0x0b93793923CD5De81850aF8604a233f3f24d461e`](https://sepolia.basescan.org/address/0x0b93793923CD5De81850aF8604a233f3f24d461e),
using the official `@virtuals-protocol/acp-node-v2` client. Testnet only.

- Buyer and evaluator: `0xc7fE41C36b750211C44821D06Fc60ae12bE3F71A`
- Seller (Latch): `0x8386a6E79C83ed50348cd4A375785Dff6ABafb92`
- Price: 0.05 test USDC, escrowed by the contract

| Job | Delivery | Buyer's verdict | On-chain result |
| --- | --- | --- | --- |
| 490 | 9.3 °C bought through Telegraph | correct | [completed, seller paid](https://sepolia.basescan.org/tx/0xba98cc9c4fefafb2ff6caf66bfc600e46dc5e9a5e6b7ffa43e724b18de7bdb85) |
| 491 | 9.3 °C bought through Telegraph | correct | [completed, seller paid](https://sepolia.basescan.org/tx/0x275e38a786b5fee19cbb39ca0a1c9040bf1a7908448356b8daed7d92f813705b) |
| 492 | 9.3 °C bought through Telegraph | correct | [completed, seller paid](https://sepolia.basescan.org/tx/0xf80e276c589d57fe53b750808814959414da96d2b2794cde83394f4af1885f79) |
| 493 | job 490's file delivered again | incorrect | [rejected, escrow refunded](https://sepolia.basescan.org/tx/0x19c099da34c5a58217064b7f9606ff160a41f1521b7a2dfceecdd3c3ac8b0c2f) |
| 494 | an unsupported sentence, no evidence | incomplete | [rejected, escrow refunded](https://sepolia.basescan.org/tx/0x4f642a414abcc9bc9e67f2f150c04d77d88aa6ec48f63d9543ed5b8052896b99) |

Deliveries 493 and 494 were faulty on purpose, to show the buyer refusing them.
They spent nothing on Telegraph.

## Flow

```text
buyer reads offering → createJob (requirement on-chain) → seller setBudget
→ buyer funds escrow → seller buys through Telegraph, ranked route first
→ Evidence Gate → seller submits keccak256(deliverable)
→ buyer checks hash, job, requirement, reading, and Telegraph's own signal record
→ complete (seller paid) or reject (buyer refunded)
```

The buyer takes the purchase record from Telegraph's node, not from the seller,
and requires it to be newer than the funding transaction.

Telegraph's ranked route chose Provider 7612 for jobs 490 and 491. For job 492
the ranked ask failed on the network before payment, and the seller failed over
to Provider 7317615.

## Economics per completed job (test units)

Buyer pays 0.05 and gets back a 0.0025 evaluator fee. Seller receives 0.047 and
spent 0.01 on Telegraph, leaving 0.037 before gas and hosting. These are
testnet numbers, not revenue.

## Check it yourself

- State: `cast call 0x0b93793923CD5De81850aF8604a233f3f24d461e "jobs(uint256)(address,uint8,address,uint48,address,address,uint256,string)" 490 --rpc-url https://sepolia.base.org` (3 is completed, 4 is rejected).
- `NN-*.deliverable.json` holds the exact bytes whose keccak256 is on-chain.
- `NN-*.json` holds every transaction, balances, the verdict and Telegraph's signal.
- `noaa-8454000-independent.json` was read from NOAA directly: 9.3 °C at 10:42 UTC.

## Limits

- Both agents are operated by this project, so this is not independent demand.
- The buyer found the offering on the seller's own endpoint. Virtuals' testnet
  agent registry needs a sign-in at `app-dev.virtuals.io` that answers HTTP 401,
  so discovery through the registry, and its chat rooms, were not used.
- Buyer and evaluator are the same agent.
- The requirement says which sensor; the paid answer carries no signature.
- Jobs 491 and 492 were meant to be the two faulty runs. An earlier honest
  seller process was still running and served them correctly instead.
