# Live missions: plan written before any purchase (2026-11-30)

Limits and expected behaviour were fixed here first. Maximum $0.06 test USDC.
Every attempt is kept, including failures.

| Mission | Reading | Providers in order | Rule | Purpose |
| --- | --- | --- | --- | --- |
| `A` | NOAA tide 8454000, water temperature | 7317701 | at most 15 °C | go when evidence and limit pass |
| `B` | same | 7317701 | at most 5 °C | good evidence, but the cart's own limit must stop it |
| `C` | same | 302, then 7317615 | at most 15 °C | reject, re-buy from another Provider |
| `D` | USGS 01646500, gage height | 7317701 | at most 10 ft | second publisher |
| `E` | NOAA tide 8454000, water temperature | 7317701 | at most 15 °C | spending revoked, must not move |
