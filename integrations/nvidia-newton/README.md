# Latch × NVIDIA Newton (commercial use case #28)

A simulated warehouse cart in [Newton](https://github.com/newton-physics/newton)
1.8.0, the open-source physics engine initiated by NVIDIA, Google DeepMind and
Disney Research and built on NVIDIA Warp. The cart needs a reading from a sensor
it does not own before it enters a zone. It stops at a line, asks Latch, and
moves only if Latch returns CONTINUE **and** the cart's own limit is met.

```text
Newton cart → stop line → Latch controller → Telegraph purchase → Evidence Gate
            → CONTINUE + local limit met → drive in
            → anything else              → stay behind the line
```

## Results

Four policies on 3,600 missions made from nine recorded paid runs, replayed
through the real controller. The correct action comes from what NOAA or USGS
published for the moment of each decision, fetched separately.

| Policy | Completed | Held correctly | Missed | Wrong moves |
| --- | --- | --- | --- | --- |
| No Telegraph, wait | 0 | 1,800 | 1,800 | 0 |
| No Telegraph, drive anyway | 1,800 | 0 | 0 | 1,800 |
| Telegraph, first answer trusted | 1,362 | 1,762 | 438 | 38 |
| Telegraph with Latch | 1,197 | 1,797 | 603 | 3 |

Latch cut wrong moves from 38 to 3 and completed 165 fewer missions. All 3 came
from one genuine wind reading, 13 m/s, that had become 12 m/s by the decision,
inside that run's two-hour age limit. A shorter limit trades them for more holds.

The physics run drove 33 carts, one per distinct decision and moment. All 33 did
what was decided: none entered the zone without a go.

### Live, with real purchases

On 2026-12-01 the cart bought its own readings while driving. The limits were
[written down first](../../evidence/nvidia-missions/live/PLAN.md). Every attempt
is kept in `evidence/nvidia-missions/live/`.

| Mission | Latch | Reading | Cart's rule | Cart | Spent |
| --- | --- | --- | --- | --- | --- |
| A | CONTINUE | 9.5 °C | at most 15 | entered | $0.01 |
| B | CONTINUE | 9.5 °C | at most 5 | stayed behind the line | $0.01 |
| C | REBUY, then CONTINUE | 9.5 °C | at most 15 | entered | $0.02 |
| D | CONTINUE | 4.71 ft | at most 10 | entered | $0.01 |
| E | HOLD, spending revoked | none | at most 15 | stayed behind the line | $0 |

NOAA and USGS gave the same values directly (`independent-truth.json`). The
Telegraph ledger moved by exactly $0.05. The run was on testnet, on a laptop CPU.

## Run it

```bash
npm ci
python3 integrations/nvidia-newton/missions.py --no-sim    # decisions, seconds

python3 -m venv .venv-newton                               # physics, CPU is enough
.venv-newton/bin/pip install -r integrations/nvidia-newton/requirements.txt
.venv-newton/bin/python integrations/nvidia-newton/missions.py
```

The first physics run compiles kernels, and the full set took about 19 minutes
on a busy laptop CPU. No wallet is needed
and nothing is bought. Output: `evidence/nvidia-missions/result.json`.

Physics check: the cart moves only by wheel contact, so every run first confirms
that it goes nowhere on a frictionless floor.

## Use it in your own robot

`latch_client.py` has no dependency on Newton or any Python package, so it can
sit in an Isaac Sim, ROS or plain Python process next to this repository.

```python
from latch_client import recover, may_move

run = recover(sensor="NOAA CO-OPS station 8454000", metric="water temperature",
              unit="°C", low=-5, high=40, max_age=1800,
              miners=["7317701", "7317615"], pay=True)   # spends test USDC
if may_move(run, limit=12, rule="at_most"):
    ...
```

Without `pay=True` nothing is signed or bought and `recover` returns `None`,
which never allows movement. Only Newton has been tested.

## Who would pay

Teams running mixed fleets on sites they do not own. Each gap costs at most the
session cap; the nine scored runs spent $0.08 of test USDC. Price, service
levels and customers are unproven.

## Limits

- The robot, zone and limits are simulated. Readings, purchases and refusals are
  real testnet records made by this project, not independent demand.
- 3,600 missions come from nine runs (eight charged asks): 200 evenly spaced limits, two rules
  each. They are not market error rates. Counts change with the spacing: with
  `--limits 20` Latch shows 0 wrong moves, and that version is not the headline.
- Provider 302 was listed first on purpose in two runs because it had already
  given unusable answers. Every wrong move by the unchecked policy that Latch
  avoided comes from those two runs.
- 600 of Latch's 603 missed missions come from three runs where no usable
  answer arrived: a failed source, an HTTP 520 and an unreachable publisher.
- Simulated time runs slower than wall time on CPU. Each live record gives both.
- Five of the nine runs, and live missions A, B and D, bought from Latch's own Provider.
- It is a mission-continuation policy. It does not replace emergency stop,
  collision avoidance or certified safety.
- Newton on CPU only. Isaac Sim and GPU were not tested.
