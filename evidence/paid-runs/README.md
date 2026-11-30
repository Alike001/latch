# Paid recovery runs, 2026-11-30

Six controller runs through the session spend authority. Ethereum Sepolia /
Telegraph testnet, test USDC. The controller is simulated. The purchases,
sensor readings, receipts and refusals are real. Latch does not operate either
Provider bought here.

| Run | Input | What happened | Decision | Spent |
| --- | --- | --- | --- | --- |
| `01` | NOAA buoy 44013, sea temperature | Provider 7317615: 10.7 °C, accepted. 8.3 s wall clock | CONTINUE | $0.01 |
| `02` | USGS 01646500, gage height | Provider 302 rejected; REBUY from 7317615 failed at source and was not billed | HOLD | $0.01 |
| `03` | NOAA tide station 8454000, water temperature | Provider 7317615: 9.5 °C, accepted. 7.7 s | CONTINUE | $0.01 |
| `04` | NOAA buoy 44013 with a deliberately strict 60 s age limit | Real reading rejected as stale | ESCALATE | $0.01 |
| `05` | Spending revoked | Nothing asked, nothing signed | HOLD | $0 |
| `06` | NOAA tide station 8454000, water temperature | Provider 302 rejected; REBUY from 7317615: 9.5 °C, accepted. 13.0 s for both asks | CONTINUE | $0.02 |

Total: $0.06. The Telegraph ledger moved from 90000 to 30000 uUSDC available.

## What Provider 302 sold

Raw answers, kept verbatim in `raw-signals.json`:

- Run `02`: "10 ft - typical recent gage height for USGS site 01646500 (Colorado
  River at Grand Junction)." The station is on the Potomac, and USGS reported
  5.21-5.24 ft over the preceding two hours.
- Run `06`: "10 °C - approximate current water temperature". NOAA reported 9.5 °C.

Neither answer carried an observation time. Telegraph could not read a number
from them, and Latch rejected both. Provider 302 was listed first on purpose,
because an earlier check had also found its telemetry unusable. These runs are
not a sample of the market.

## Files

- `independent-truth.json`: readings fetched directly from USGS and NOAA.
- `raw-signals.json`: each purchased answer as Telegraph recorded it.
- `ledger-proof-2026-11-22.json`: Telegraph's Merkle delivery proof for the
  first purchase. Receipts from epoch 85 can be proved the same way at
  `/v1/blocks/85/deliveries/{receipt_hash}` once that epoch's block is recorded.

## Limits

- These are requests made by this project, not independent adoption.
- The Intent's answer does not include a signature, so integrity was not checked.
- Provider 7317615 reports NOAA and USGS data; calibration is not verified.
- `ledgerBefore` or `ledgerAfter` is null where the balance lookup failed.
