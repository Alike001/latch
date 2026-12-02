# Decision Log

## D001 — Mission
COMMIT to Telegraph Season II Mission 11, Route 2: Machines trade telemetry.

## D002 — Product name
Product name: **Latch**. Repository: `Alike001/latch`.

## D003 — Hardware
Software-only. No physical hardware dependency.

## D004 — Product boundary
Cross-operator / multi-vendor missing-intelligence recovery. Not a generic warehouse or IoT dashboard.

## D005 — Three-track design
One coherent system may qualify for Apps & Agents + Provider + Evaluator, but each track must have distinct qualifying evidence.

## D006 — Reverse engineering
Borrow architecture patterns from Open-RMF/Free Fleet, Eclipse Ditto, Mosquitto/MQTT and ThingsBoard. Do not import their full platforms unless justified.

## D007 — Evidence Gate
Never act only because a Provider returned success. Validate semantics, identity and freshness before machine action.

## D008 — Safety
Telegraph is operational task-continuation intelligence, not collision avoidance, emergency stop or certified physical safety.

## D009 — Build order
Contracts/fixtures → simulator → Evidence Gate → Provider → Telegraph registration → controller → paid purchase → retry/spend authority → UI → evaluator → independent adoption.

## D010 — Evaluator submission
Registration 243 passed runtime but failed its public quality gate at 9/15. The
Evaluator track is a no-go for this submission. Do not retrain, re-register or
re-upload the existing material without new evidence clearing the documented
quality gates.

## D011 — Submission focus
Submit the independently qualifying Apps & Agents and Miner/Provider
contributions. Public product copy must not imply that the Evaluator qualified.

## D012 — UI direction
Use the Instrument Panel direction: one visible Detect → Authorize → Acquire →
Verify → Decide sequence, explicit simulation/testnet labels, restrained status
color and progressive disclosure for raw payment evidence.

## D013 — Commercial expansion
Administrator guidance prioritizes reusable Apps & Agents work and the Tencent,
ByteDance and Virtuals opportunities. Finish Latch first. The strongest adjacent
candidate is Virtuals — Telegraph Intelligence Marketplace for ACP, but it may
only be claimed after availability is confirmed and a real ACP integration works.

## D014 — Payment accounting and cross-Provider REBUY
A failure after a signed ask counts as spent unless Telegraph's answer shows it
was not billed. REBUY asks the next configured Provider and never the same one
twice. Live mode in the control room may listen on localhost only.

## D015 — Commercial use case #28 (NVIDIA physical AI)
Opened by the organizers on 2026-11-30. Its example, a warehouse machine that
investigates missing equipment telemetry before continuing, is the existing
Mission 11 product, so it adds an integration and changes no scope. Newton was
chosen because it runs on CPU; Isaac Sim needs an RTX GPU. The other new use
cases were not taken. Earlier evidence is reused unchanged. Expected judging
value: a measured with/without-Telegraph comparison, which did not exist before.

## D016 — Commercial use case #24 (GPU infrastructure economics)
The deadline moved to 2026-12-03 23:59 UTC and the organizers asked for more
commercial use cases. #24 reuses the Mission 11 controller unchanged: a GPU
scheduler buys a missing operational input before acting. Telegraph's
data-centre telemetry Intent was not used, because facility readings are
private and its Providers answer with site weather or language-model
judgments. `GRID_POWER_PRICE_GENERAL` was used instead: it drives GPU job cost,
has many Providers, and every answer can be checked against CAISO directly.
The DCGM readings and cluster are simulated. Earlier evidence is unchanged.
