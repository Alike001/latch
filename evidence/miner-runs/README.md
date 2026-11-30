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
