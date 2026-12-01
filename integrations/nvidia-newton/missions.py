"""Compares four robot policies on the same missions, with and without Telegraph.

    python integrations/nvidia-newton/missions.py            # decisions and physics
    python integrations/nvidia-newton/missions.py --no-sim   # decisions only

Nothing is bought. Answers come from recorded paid runs, decisions are recomputed
by the real controller, and the correct action comes from the publisher's own
value at the moment each decision was made.
"""

import argparse
import json
import re
from datetime import datetime
from pathlib import Path

from latch_client import ROOT, may_move, replay

EVIDENCE = ROOT / "evidence"
POLICIES = {
    "wait": "No Telegraph: wait for the missing reading",
    "blind": "No Telegraph: drive anyway",
    "trust": "Telegraph, first answer trusted unchecked",
    "latch": "Telegraph with Latch",
}
LIMITS = 200  # per run and rule; --limits changes it


def when(text):
    return datetime.fromisoformat(text.replace("Z", "+00:00"))


def truth_at(series, moment):
    """Latest publisher observation at or before the decision."""
    known = [(t, v) for t, v in series["values"] if when(t) <= when(moment)]
    return max(known, key=lambda row: when(row[0]))


def first_number(ask, raw):
    """What a robot without the Evidence Gate would read from the first answer."""
    if ask.get("error"):
        return None
    reading = ask.get("reading") or {}
    if isinstance(reading.get("value"), (int, float)):
        return reading["value"]
    signal = raw.get((ask.get("signalUrl") or "").rsplit("/", 1)[-1])
    match = re.search(r"-?\d+(?:\.\d+)?", (signal or {}).get("raw_response", {}).get("answer", ""))
    return float(match.group()) if match else None


def build(limits=LIMITS):
    truth = json.loads((EVIDENCE / "nvidia-missions/publisher-truth.json").read_text())["series"]
    raw = json.loads((EVIDENCE / "paid-runs/raw-signals.json").read_text())
    files = sorted((EVIDENCE / "paid-runs").glob("0*.json")) + sorted((EVIDENCE / "miner-runs").glob("0*.json"))
    runs = replay(files)
    mismatched = [r["path"] for r in runs if r["action"] != r["recordedAction"]]
    if mismatched:
        raise SystemExit(f"replay disagrees with the recorded decision: {mismatched}")

    missions, cases = [], []
    for run in runs:
        request = run["request"]
        name = str(Path(run["path"]).relative_to(EVIDENCE))
        # Runs that could not have produced a movement: a station that does not
        # exist has no correct answer, and a revoked or deliberately too-strict
        # policy says nothing about supply. They are listed, not scored.
        key = f"{request['sensor']}|{request['metric']}"
        reason = ("no such station" if key not in truth else
                  "spending revoked" if not run["asks"] else
                  "deliberately strict age limit" if request["maxAgeSeconds"] < 600 else None)
        if reason:
            cases.append({"run": name, "scored": False, "why": reason, "action": run["action"]})
            continue
        observed, actual = truth_at(truth[key], run["decidedAt"])
        unchecked = first_number(run["asks"][0], raw)
        cases.append({"run": name, "scored": True, "sensor": request["sensor"], "metric": request["metric"],
                      "publisher_value": actual, "publisher_observed_at": observed,
                      "first_answer_unchecked": unchecked,
                      "latch_value": (run["reading"] or {}).get("value"), "action": run["action"],
                      "asks": len(run["asks"]), "spent_uusdc": run["spentUusdc"],
                      "latency_s": run["latencyMs"] / 1000})
        low, high = request["plausibleRange"]["min"], request["plausibleRange"]["max"]
        first_latency = run["asks"][0]["wallClockMs"] / 1000
        for i in range(limits):
            # Evenly spaced over the range the recorded request already used, so
            # no limit was chosen by looking at the answers.
            limit = round(low + (high - low) * (i + 0.5) / limits, 3)
            for rule in ("at_most", "at_least"):
                ok = (lambda v: v is not None and (v <= limit if rule == "at_most" else v >= limit))
                go = {"wait": False, "blind": True, "trust": ok(unchecked),
                      "latch": may_move(run, limit=limit, rule=rule)}
                missions.append({"run": name, "rule": rule, "limit": limit, "should_go": ok(actual),
                                 "go": go, "seconds": {"wait": 0, "blind": 0, "trust": first_latency,
                                                       "latch": run["latencyMs"] / 1000}})
    return cases, missions


def score(missions, policy):
    s = {"completed": 0, "correctly_held": 0, "missed": 0, "inappropriate_moves": 0}
    for m in missions:
        s[("completed" if m["should_go"] else "inappropriate_moves") if m["go"][policy]
          else ("missed" if m["should_go"] else "correctly_held")] += 1
    return s


def main():
    parser = argparse.ArgumentParser()
    parser.add_argument("--no-sim", action="store_true")
    parser.add_argument("--limits", type=int, default=LIMITS)
    parser.add_argument("--out")
    args = parser.parse_args()
    cases, missions = build(args.limits)
    scored = [c for c in cases if c["scored"]]
    report = {"missions": len(missions), "can_go": sum(m["should_go"] for m in missions), "cases": cases,
              "policies": {p: {"meaning": d, **score(missions, p)} for p, d in POLICIES.items()},
              "by_run": {c["run"]: {p: score([m for m in missions if m["run"] == c["run"]], p) for p in POLICIES}
                         for c in scored}}
    # One answer serves every mission built from that run, so cost is per purchase.
    report["policies"]["latch"]["spent_usd"] = sum(c["spent_uusdc"] for c in scored) / 1e6

    if not args.no_sim:
        import newton
        import warp

        from cart import simulate

        # Control: without ground friction, driven wheels must not move the cart.
        slip = simulate([(True, 0)], seconds=3, friction=0.0)[0]["travelled_m"]
        if abs(slip) > 0.05:
            raise SystemExit(f"control failed: the cart moved {slip} m without friction")

        # Missions with the same decision at the same moment move identically.
        traces = sorted({(m["go"][p], m["seconds"][p]) for m in missions for p in POLICIES})
        outcomes = dict(zip(traces, simulate(traces, seconds=max(t for _, t in traces) + 15)))
        wrong = [t for t, o in outcomes.items() if o["entered_zone"] != t[0] or o["reached_goal"] != t[0]]
        report["physics"] = {
            "newton": newton.__version__, "warp": warp.__version__, "device": "cpu",
            "worlds": len(traces), "travelled_without_friction_m": slip,
            "disagreements_with_decision": len(wrong),
            "traces": [{"go": t[0], "decided_after_s": t[1], **outcomes[t]} for t in traces]}

    text = json.dumps(report, ensure_ascii=False, indent=2)
    if args.out:
        with open(args.out, "x", encoding="utf8") as f:
            f.write(text + "\n")
    print(f"{len(missions)} missions from {len(scored)} recorded runs; {report['can_go']} could safely go\n")
    print(f"{'policy':44}{'completed':>10}{'held ok':>9}{'missed':>8}{'wrong move':>12}")
    for p, d in POLICIES.items():
        r = report["policies"][p]
        print(f"{d:44}{r['completed']:>10}{r['correctly_held']:>9}{r['missed']:>8}{r['inappropriate_moves']:>12}")
    if "physics" in report:
        ph = report["physics"]
        print(f"\nNewton {ph['newton']} on Warp {ph['warp']}: {ph['worlds']} carts, "
              f"{ph['disagreements_with_decision']} did not do what was decided")
        if ph["disagreements_with_decision"]:
            raise SystemExit(1)


if __name__ == "__main__":
    main()
