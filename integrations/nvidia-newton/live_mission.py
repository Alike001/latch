"""One closed-loop mission: the cart drives while Latch really buys the reading.

    python integrations/nvidia-newton/live_mission.py --sensor="NOAA CO-OPS station 8454000" \\
        --metric="water temperature" --unit="°C" --range=-5:40 --max-age=1800 \\
        --rule=at_most --limit=15 --miner=7317701 --out=mission.json --pay

Spends test USDC, at most $0.01 per Provider listed. The purchase runs in another
thread and the cart polls for it every physics frame. Simulated time is slower
than wall time on a CPU, so both are recorded.
"""

import argparse
import json
import time
from concurrent.futures import ThreadPoolExecutor

import newton

from cart import simulate
from latch_client import accepted_value, may_move, recover


def main():
    p = argparse.ArgumentParser()
    for name in ("sensor", "metric", "unit", "range", "out"):
        p.add_argument(f"--{name}", required=True)
    p.add_argument("--rule", choices=("at_most", "at_least"), required=True)
    p.add_argument("--limit", type=float, required=True)
    p.add_argument("--miner", action="append", required=True)
    p.add_argument("--max-age", type=int, default=120)
    p.add_argument("--revoked", action="store_true")
    p.add_argument("--pay", action="store_true", required=True, help="confirms that test USDC may be spent")
    a = p.parse_args()
    low, high = a.range.split(":")
    out = open(a.out, "x", encoding="utf8")  # never overwrite evidence, and fail before paying

    # Load and compile the physics first, so that nothing is bought if it fails.
    simulate([(False, 0)], seconds=0.1)

    seen = {}
    started = time.time()
    with ThreadPoolExecutor(1) as pool:
        job = pool.submit(recover, sensor=a.sensor, metric=a.metric, unit=a.unit, low=low, high=high,
                          max_age=a.max_age, miners=a.miner, revoked=a.revoked, pay=True)

        def poll(t):
            if "go" not in seen and job.done():
                run = None if job.exception() else job.result()
                seen.update(sim_s=round(t, 2), wall_s=round(time.time() - started, 2),
                            go=may_move(run, limit=a.limit, rule=a.rule))
            return seen.get("go")

        outcome = simulate([(True, 0)], seconds=20, live=poll)[0]

    run = None if job.exception() else job.result()
    record = {"mission": {"rule": a.rule, "limit": a.limit}, "newton": newton.__version__,
              "decided": seen or "no decision before the mission ended",
              "controller_error": str(job.exception()) if job.exception() else None,
              "accepted_value": accepted_value(run), "physical_outcome": outcome, "purchase_record": run}
    with out:
        out.write(json.dumps(record, ensure_ascii=False, indent=2) + "\n")
    action = run["result"]["finalDecision"]["action"] if run else "no decision"
    print(f"Latch: {action}  value: {record['accepted_value']}  rule: {a.rule} {a.limit}  "
          f"cart entered zone: {outcome['entered_zone']}")


if __name__ == "__main__":
    main()
