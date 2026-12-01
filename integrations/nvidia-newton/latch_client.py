"""Reusable bridge from a Python robot or simulator to the Latch controller.

    from latch_client import recover
    run = recover(sensor="NOAA CO-OPS station 8454000", metric="water temperature",
                  unit="°C", low=-5, high=40, max_age=1800, miners=["7317701"], pay=True)
    if may_move(run): ...

`recover` spends test USDC only with pay=True. A dead, slow or malformed
controller never allows movement.
"""

import json
import math
import subprocess
from pathlib import Path

ROOT = Path(__file__).resolve().parents[2]
TSX = ROOT / "node_modules" / ".bin" / "tsx"


def _run(script, args, timeout):
    return subprocess.run(
        [str(TSX), str(ROOT / script), *args],
        cwd=ROOT, capture_output=True, text=True, timeout=timeout, check=True,
    ).stdout


def replay(paths, timeout=120):
    """Re-decide recorded purchases. Free: nothing is signed or bought."""
    return json.loads(_run("integrations/nvidia-newton/replay.ts", [str(p) for p in paths], timeout))


def recover(*, sensor, metric, unit, low, high, miners, max_age=120, revoked=False,
            pay=False, out=None, timeout=240):
    """Run one live recovery. Returns the evidence record, or None for a dry run."""
    args = [f"--sensor={sensor}", f"--metric={metric}", f"--unit={unit}",
            f"--range={low}:{high}", f"--max-age={max_age}"]
    args += [f"--miner={m}" for m in miners]
    if revoked:
        args.append("--revoked")
    if pay:
        args.append("--pay")
    if out:
        args.append(f"--out={out}")
    text = _run("scripts/recover.ts", args, timeout)
    return json.loads(text) if pay else None


def accepted_value(run):
    """The reading a robot may act on, or None. Only CONTINUE yields one."""
    try:
        if "result" in run:
            result = run["result"]
            local = result["localDecision"]["accepted"]
            action = result["finalDecision"]["action"]
            reading = run["localReading"] if local else run["asks"][-1]["reading"]
        else:
            action, reading = run["action"], run["reading"]
        value = reading["value"]
    except (TypeError, KeyError, IndexError):
        return None
    usable = type(value) in (int, float) and math.isfinite(value)
    return value if action == "CONTINUE" and usable else None


def may_move(run, *, limit, rule):
    """Local safety rule. Telegraph supplies evidence; the robot still decides."""
    value = accepted_value(run)
    if value is None:
        return False
    if rule == "at_most":
        return value <= limit
    if rule == "at_least":
        return value >= limit
    raise ValueError(f"unknown rule {rule!r}")
