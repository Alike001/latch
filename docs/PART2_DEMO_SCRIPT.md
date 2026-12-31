# Season II Part 2 — demo video narration (3:03, limit 2–5 min)

The rules ask for "real functionality, plus evidence for every claimed contribution.
Include representative inputs, results, relevant error cases, costs and limitations."

How it was made:
- The depot (Truck 14, Miami) is simulated and says so on screen. Every answer, receipt,
  cost and verdict is real: the eight paid asks come from one Telegraph MCP run,
  `evidence/part2-mcp/2026-12-31T07-15-45-260Z-miners-paid.json` (8 of 8 paid, $0.08
  test USDC). The validation board is read from `devnode.telegraphprotocol.com` at
  06:35 UTC on 31 Dec. The refusals are live `curl` calls to the Miners.
- The validator questions shown for Miner 7887 are the grader's own (06:15:16–06:15:29
  UTC from the Miner's request log), not our tests.
- Voice: synthetic, Kokoro `af_heart`, generated locally. Each line was transcribed back
  with Parakeet to check pronunciation and to time the screen to the words. Music from
  the HeyGen library; sounds CC0.
- Source: a HyperFrames project built from the evidence files (`tools/extract.mjs`
  turns the evidence into the data the scenes show; nothing is typed in by hand).

## Narration


### Docket

**0:00** — Six in the morning, at a cold-storage depot in Miami. Truck fourteen is loaded with frozen food, and the dispatch controller, a piece of software, has to decide: go, or hold.

**0:12** — But the controller doesn't own the facts it needs. No weather feed. No blockchain node. No company register. So it does what a sensible person would do: it asks someone who knows, and pays for the answer.

**0:24** — That's Latch, on Telegraph. Each missing fact is bought from a Telegraph Miner: a small service that answers one kind of question from a primary source. One cent of test USDC per answer, with a receipt.

**0:39** — Storm risk on the route: moderate. The National Weather Service has one alert in force, a rip current statement, with gusts up to thirty-seven kilometres an hour. A beach warning, not a road one.

**0:52** — Gas to settle on-chain: a fraction of a cent per transfer.

**0:57** — The controller's own wallet holds two dollars and eighty-eight cents of test USDC, and two separate nodes agree.

**1:05** — The gateway it reports to: the DNS record resolves, and the TLS certificate is valid.

**1:12** — An IP probing that gateway is listed as malicious: a Tor exit relay. Block it. And the tracking link a carrier emailed? Flagged by three sources. Don't open it.

**1:24** — Last, the supplier it's about to pay. The global LEI register still lists it as active. But its LEI was never renewed, and Wikidata records it dissolved in September twenty-twenty. So the Miner answers: no. The supplier is Wirecard.

**1:41** — Eight questions. Eight receipts. Eight cents. The truck can go. The payment waits for a person.


### Validation board

**1:48** — Twelve Miners answered questions like these. Each is open source, in its own repository, and each passed Telegraph's own validator, which asks questions of its own choosing.

**1:59** — For the company Miner, the validator asked about a Dutch B.V., a Danish ApS, a Czech company, a Hong Kong firm whose Chinese name was spelled in Latin letters, and a company that doesn't exist, which the Miner refused. It passed three of four graded answers.


### Refusals

**2:18** — Saying no is part of the job. A token nickname instead of a wallet address. A CVE number that was never issued. A company that isn't registered anywhere. Each gets a clear error, never a made-up answer.


### What did not pass

**2:36** — Not everything passed. The email-security Miner failed validation four times. The water-sensor Miner was rejected: its questions ask about private factory sensors, and Latch won't invent readings. All of this runs on the Sepolia testnet.


### End card

**2:54** — Buy the fact. Check it. Then act. That's Latch, on Telegraph.
