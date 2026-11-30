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

## Reproduce it

Needs Node.js 22 or newer, a little Base Sepolia ETH for two throwaway wallets,
and Telegraph test USDC in escrow (see the main README).

1. `npm ci`
2. `npm run acp:testnet:buyer -- --address` creates the buyer key and prints its
   address. Send it about 0.0001 Base Sepolia ETH.
3. `LATCH_LIVE_PAID=1 npm run acp:testnet:seller -- --client=<buyer address>`
   prints the seller address. Send it about 0.0001 Base Sepolia ETH too.
4. In a second terminal, `npm run acp:testnet:buyer -- --out=my-job.json`.
   Expect `completed`. The buyer mints valueless test USDC by itself.
5. Stop the seller with Ctrl+C. Restart it with `--fault=incomplete` and buy
   again with another `--out`. Expect `rejected` and a refund.

Cost: $0.01 to $0.02 test USDC on Telegraph per honest job, none for a faulty
one. The seller stops at `--max-spend` across all jobs.

## Every transaction

Base Sepolia. Open any at `https://sepolia.basescan.org/tx/<hash>`.

| Job | Step | Transaction |
| --- | --- | --- |
| 490 | createJob | [`0x8b9d0ee1a839b743f21de96528d546cceb2d0183e06c74a61633235601a37d11`](https://sepolia.basescan.org/tx/0x8b9d0ee1a839b743f21de96528d546cceb2d0183e06c74a61633235601a37d11) |
| 490 | setBudget | [`0x2a090096d44ebcf57c7e0f716ca2c108d1b6b20f6b324a57b55f111954df771b`](https://sepolia.basescan.org/tx/0x2a090096d44ebcf57c7e0f716ca2c108d1b6b20f6b324a57b55f111954df771b) |
| 490 | approve | [`0xd0388a68a23e9cf114c46f5e6570ff9c9de32c6536632da35e04db2a6d24dc4b`](https://sepolia.basescan.org/tx/0xd0388a68a23e9cf114c46f5e6570ff9c9de32c6536632da35e04db2a6d24dc4b) |
| 490 | fund | [`0xd38f73652634a242bf1eca86e5d3758fcc5fdc752ce2d3eecc57003e38f9eb13`](https://sepolia.basescan.org/tx/0xd38f73652634a242bf1eca86e5d3758fcc5fdc752ce2d3eecc57003e38f9eb13) |
| 490 | submit | [`0x960c4ed7ca0ead08fa3e2db9ce606f05c92704fd8a2876cae06aa8c14a9a36a0`](https://sepolia.basescan.org/tx/0x960c4ed7ca0ead08fa3e2db9ce606f05c92704fd8a2876cae06aa8c14a9a36a0) |
| 490 | complete | [`0xba98cc9c4fefafb2ff6caf66bfc600e46dc5e9a5e6b7ffa43e724b18de7bdb85`](https://sepolia.basescan.org/tx/0xba98cc9c4fefafb2ff6caf66bfc600e46dc5e9a5e6b7ffa43e724b18de7bdb85) |
| 491 | createJob | [`0x6ebc27ee10ae0036cc339eeba75413d06f73083be510a36522bd8c7e976a966d`](https://sepolia.basescan.org/tx/0x6ebc27ee10ae0036cc339eeba75413d06f73083be510a36522bd8c7e976a966d) |
| 491 | setBudget | [`0xe479f8c32aa84e23f916ad774dc5ca9d76a346e6c23c66f82f311b4628e14c1a`](https://sepolia.basescan.org/tx/0xe479f8c32aa84e23f916ad774dc5ca9d76a346e6c23c66f82f311b4628e14c1a) |
| 491 | approve | [`0x2602f75b360b61f6cdf8daa405de8c3b28e064886a7e80f36838b869fea1a7c2`](https://sepolia.basescan.org/tx/0x2602f75b360b61f6cdf8daa405de8c3b28e064886a7e80f36838b869fea1a7c2) |
| 491 | fund | [`0x5f793cc4126145859036b5e26a772205c3e3dbd58b7b926f3ccf876acda69e5a`](https://sepolia.basescan.org/tx/0x5f793cc4126145859036b5e26a772205c3e3dbd58b7b926f3ccf876acda69e5a) |
| 491 | submit | [`0x36c2648e9412adffa7b904567378dd31e14caed1bf151e86b374f01c64b5c6fa`](https://sepolia.basescan.org/tx/0x36c2648e9412adffa7b904567378dd31e14caed1bf151e86b374f01c64b5c6fa) |
| 491 | complete | [`0x275e38a786b5fee19cbb39ca0a1c9040bf1a7908448356b8daed7d92f813705b`](https://sepolia.basescan.org/tx/0x275e38a786b5fee19cbb39ca0a1c9040bf1a7908448356b8daed7d92f813705b) |
| 492 | createJob | [`0xcc470642b57654362db2534a6ee68bb5a9d89694126f7d922064e7552819ddb5`](https://sepolia.basescan.org/tx/0xcc470642b57654362db2534a6ee68bb5a9d89694126f7d922064e7552819ddb5) |
| 492 | setBudget | [`0x1201706bf3dca229b1b818a8f3de568e8bf070af7412a3bb7352b5c89993eb4f`](https://sepolia.basescan.org/tx/0x1201706bf3dca229b1b818a8f3de568e8bf070af7412a3bb7352b5c89993eb4f) |
| 492 | approve | [`0x600bccabab16243983123ea8e8fa21c59ce518b89dc3a7e249870a2f4f104a42`](https://sepolia.basescan.org/tx/0x600bccabab16243983123ea8e8fa21c59ce518b89dc3a7e249870a2f4f104a42) |
| 492 | fund | [`0xbac16cfdac3366341ca19afd13ed95d6388c55c694764c45182a534974a25c58`](https://sepolia.basescan.org/tx/0xbac16cfdac3366341ca19afd13ed95d6388c55c694764c45182a534974a25c58) |
| 492 | submit | [`0x4fde95080f1304be6b3c08ac395410fac91bbf1d0c9d7416ea0590bd6e1dcb4b`](https://sepolia.basescan.org/tx/0x4fde95080f1304be6b3c08ac395410fac91bbf1d0c9d7416ea0590bd6e1dcb4b) |
| 492 | complete | [`0xf80e276c589d57fe53b750808814959414da96d2b2794cde83394f4af1885f79`](https://sepolia.basescan.org/tx/0xf80e276c589d57fe53b750808814959414da96d2b2794cde83394f4af1885f79) |
| 493 | createJob | [`0xf21f2b3f30889ba6b93e21bbd69c9214085a5acd733746b3ff7b641ae661140e`](https://sepolia.basescan.org/tx/0xf21f2b3f30889ba6b93e21bbd69c9214085a5acd733746b3ff7b641ae661140e) |
| 493 | setBudget | [`0x2d007f6d1e60051c57bd1eb736e81ca404186014285534d400d2887ac200b928`](https://sepolia.basescan.org/tx/0x2d007f6d1e60051c57bd1eb736e81ca404186014285534d400d2887ac200b928) |
| 493 | approve | [`0x4fe4af1eb5703537598d44c6c56a8d241a2e7c2ace81f78b82e234136a1fe81f`](https://sepolia.basescan.org/tx/0x4fe4af1eb5703537598d44c6c56a8d241a2e7c2ace81f78b82e234136a1fe81f) |
| 493 | fund | [`0xa8cc07b7f0ab18d72c71522de27da4e4f9246d222cf2cca0f92548d65e673879`](https://sepolia.basescan.org/tx/0xa8cc07b7f0ab18d72c71522de27da4e4f9246d222cf2cca0f92548d65e673879) |
| 493 | submit | [`0xeeb852313ccf05c53c7180aaed78589fd896898db4c7130b3754a3a89831865e`](https://sepolia.basescan.org/tx/0xeeb852313ccf05c53c7180aaed78589fd896898db4c7130b3754a3a89831865e) |
| 493 | reject | [`0x19c099da34c5a58217064b7f9606ff160a41f1521b7a2dfceecdd3c3ac8b0c2f`](https://sepolia.basescan.org/tx/0x19c099da34c5a58217064b7f9606ff160a41f1521b7a2dfceecdd3c3ac8b0c2f) |
| 494 | createJob | [`0x36370723f151af6d70fa9cbed7009dfea4077b6aca4fd6a04d5b3eb9d30a115c`](https://sepolia.basescan.org/tx/0x36370723f151af6d70fa9cbed7009dfea4077b6aca4fd6a04d5b3eb9d30a115c) |
| 494 | setBudget | [`0x4f057e00687a6d4edeeca274b9ae5de14714e23616bcb768f3cfc4544c2adf91`](https://sepolia.basescan.org/tx/0x4f057e00687a6d4edeeca274b9ae5de14714e23616bcb768f3cfc4544c2adf91) |
| 494 | approve | [`0xb582762512aaa20f569ec06d6e8162085cdacec96d665d56f6cfe35dda3b6943`](https://sepolia.basescan.org/tx/0xb582762512aaa20f569ec06d6e8162085cdacec96d665d56f6cfe35dda3b6943) |
| 494 | fund | [`0x7119855f8f805ef3b690d8b0f81db2fa1ec5cd256b29a2c7c0087bab465170cf`](https://sepolia.basescan.org/tx/0x7119855f8f805ef3b690d8b0f81db2fa1ec5cd256b29a2c7c0087bab465170cf) |
| 494 | submit | [`0x72c63f1a52391da5bef352096f544e147ee64009d5a2110e8ee861c56856d664`](https://sepolia.basescan.org/tx/0x72c63f1a52391da5bef352096f544e147ee64009d5a2110e8ee861c56856d664) |
| 494 | reject | [`0x4f642a414abcc9bc9e67f2f150c04d77d88aa6ec48f63d9543ed5b8052896b99`](https://sepolia.basescan.org/tx/0x4f642a414abcc9bc9e67f2f150c04d77d88aa6ec48f63d9543ed5b8052896b99) |

## Limits

- Both agents are operated by this project, so this is not independent demand.
- The buyer found the offering on the seller's own endpoint. Virtuals' testnet
  agent registry needs a sign-in at `app-dev.virtuals.io` that answers HTTP 401,
  so discovery through the registry, and its chat rooms, were not used.
- Buyer and evaluator are the same agent.
- The requirement says which sensor; the paid answer carries no signature.
- Jobs 491 and 492 were meant to be the two faulty runs. An earlier honest
  seller process was still running and served them correctly instead.
