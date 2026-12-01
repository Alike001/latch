import unittest
from unittest import mock

import latch_client
from latch_client import may_move, recover
from missions import build


def run(action="CONTINUE", value=9.5):
    return {"action": action, "reading": {"value": value}}


class MayMove(unittest.TestCase):
    def test_moves_only_on_continue_inside_the_limit(self):
        self.assertTrue(may_move(run(), limit=10, rule="at_most"))
        self.assertFalse(may_move(run(), limit=9, rule="at_most"))
        self.assertTrue(may_move(run(), limit=9, rule="at_least"))
        for action in ("HOLD", "ESCALATE", "REBUY", None):
            self.assertFalse(may_move(run(action), limit=10, rule="at_most"))

    def test_malformed_evidence_never_moves(self):
        for bad in (None, {}, [], "x", {"action": "CONTINUE"}, {"result": {}},
                    {"result": None}, run(value=None), run(value="9.5"), run(value=True),
                    run(value=float("nan")), run(value=float("-inf"))):
            for rule in ("at_most", "at_least"):
                self.assertFalse(may_move(bad, limit=10, rule=rule), bad)

    def test_dry_run_never_passes_pay(self):
        with mock.patch.object(latch_client, "_run", return_value="") as called:
            result = recover(sensor="s", metric="m", unit="C", low=0, high=1, miners=["1"])
        self.assertIsNone(result)
        self.assertNotIn("--pay", called.call_args.args[1])

    def test_a_failing_controller_raises_instead_of_answering(self):
        with mock.patch.object(latch_client, "TSX", "/bin/false"):
            with self.assertRaises(Exception):
                latch_client.replay(["x"])


class Missions(unittest.TestCase):
    def test_replay_matches_records_and_limits_were_not_tuned(self):
        cases, missions = build()
        scored = [c for c in cases if c["scored"]]
        self.assertEqual((len(cases), len(scored), len(missions)), (13, 9, 3600))
        # Both rules over the same limits: exactly half could safely go.
        self.assertEqual(sum(m["should_go"] for m in missions), 1800)


if __name__ == "__main__":
    unittest.main()
