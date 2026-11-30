# Paid checks of Provider 7317701, 2026-11-30

Bought through Telegraph after the real-sensor deployment. These are this
project's own requests, not independent demand.

- `01`: NOAA tide station, accepted. Miner time 302 ms, 4.3 s wall clock, $0.01.
- `02`: Telegraph's edge answered HTTP 520. Not billed, per the ledger. Latch
  wrongly assumed that from the reply alone; it now counts such a reply as spent.
- `03`: USGS could not be reached from the host, 503, not billed. The source was
  replaced afterwards.
- `04`: unknown station, refused. It answered 503 and Telegraph retried for 24 s.
  Such questions now answer 404.
- `05`: USGS river level through the new source, accepted. Miner time 958 ms.
- `06`: NOAA buoy wind speed, accepted. Miner time 470 ms.
- `07`: unknown station, refused with 404 in 3 s and not billed.

Runs 05 to 07 used commit `a74715e`. The owner lifted the disqualification with
`requalifyMiner` in Sepolia transaction
[`0xe99d3ca2...`](https://sepolia.etherscan.io/tx/0xe99d3ca228e49ddf304484ce5a46db382bcc2c850f9ea5caf2538fd9d21970f7).
Telegraph showed `online`, "requalified by owner", at 2026-11-30 12:56 UTC. No
new score existed at that time.
