"""A four-wheeled cart in Newton (built on NVIDIA Warp), one world per mission.

The wheels are driven and the cart moves only through ground contact. It drives
to a stop line, waits there for a decision, and enters the zone only on "go".
"""

import math

import newton
import numpy as np
import warp as wp

WHEEL_R = 0.1
HALF_LENGTH = 0.4
STOP_LINE = 3.0
GOAL = 7.0
SPEED = 1.0
DT = 1 / 60
SUBSTEPS = 8


def _cart(friction):
    b = newton.ModelBuilder()
    chassis = b.add_link(xform=wp.transform((0, 0, WHEEL_R + 0.1), wp.quat_identity()))
    b.add_shape_box(chassis, hx=HALF_LENGTH, hy=0.25, hz=0.06)
    joints = [b.add_joint_free(chassis)]
    for x in (-0.28, 0.28):
        for y in (-0.33, 0.33):
            wheel = b.add_link(xform=wp.transform((x, y, WHEEL_R), wp.quat_identity()))
            b.add_shape_sphere(wheel, radius=WHEEL_R,
                               cfg=newton.ModelBuilder.ShapeConfig(mu=friction))
            joints.append(b.add_joint_revolute(
                parent=chassis, child=wheel, axis=(0, 1, 0),
                parent_xform=wp.transform((x, y, -0.1), wp.quat_identity()),
                target_ke=0.0, target_kd=20.0))
    b.add_articulation(joints)
    return b


def simulate(missions, seconds, friction=0.9, live=None):
    """missions: [(go, decided_after_seconds)]. Returns physical outcomes.

    `live(t)` may return None (no decision yet) or True/False. Until it returns
    True the cart stays behind the line, whatever `missions` says.
    """
    n = len(missions)
    scene = newton.ModelBuilder()
    scene.add_ground_plane(cfg=newton.ModelBuilder.ShapeConfig(mu=friction))
    scene.replicate(_cart(friction), n)
    model = scene.finalize(device="cpu")
    solver = newton.solvers.SolverXPBD(model, iterations=8)
    a, b, control = model.state(), model.state(), model.control()
    newton.eval_fk(model, model.joint_q, model.joint_qd, a)
    pipeline = newton.CollisionPipeline(model)
    contacts = pipeline.contacts()

    go = np.array([m[0] for m in missions])
    at = np.array([m[1] for m in missions])
    # Each cart has 6 chassis and 4 wheel degrees of freedom.
    target = np.zeros((n, 10), dtype=np.float32)
    front_max = np.full(n, -math.inf)
    reached = np.full(n, math.nan)
    start_z = a.body_q.numpy().reshape(n, 5, 7)[:, 0, 2].copy()
    first_x = None

    for frame in range(int(seconds / DT)):
        t = frame * DT
        pose = a.body_q.numpy().reshape(n, 5, 7)
        x = pose[:, 0, 0]
        front = x + HALF_LENGTH
        first_x = x.copy() if first_x is None else first_x
        front_max = np.maximum(front_max, front)
        reached = np.where(np.isnan(reached) & (x >= GOAL), t, reached)
        released = (go & (t >= at)) if live is None else np.full(n, live(t) is True)
        # Brake in time for the line. After the goal, stop.
        gap = np.where(released, GOAL + 0.1 - x, STOP_LINE - 0.15 - front)
        v = np.clip(gap * 2.0, 0.0, SPEED)
        target[:, 6:] = (v / WHEEL_R)[:, None]
        control.joint_target_qd.assign(target.reshape(-1))
        for _ in range(SUBSTEPS):
            a.clear_forces()
            pipeline.collide(a, contacts)
            solver.step(a, b, control, contacts, DT / SUBSTEPS)
            a, b = b, a

    pose = a.body_q.numpy().reshape(n, 5, 7)[:, 0]
    if not np.isfinite(pose).all() or (np.abs(pose[:, 2] - start_z) > 0.1).any():
        raise RuntimeError("the simulation became unstable; its results are not usable")
    return [
        {"entered_zone": bool(front_max[i] > STOP_LINE), "reached_goal": not math.isnan(reached[i]),
         "goal_seconds": None if math.isnan(reached[i]) else round(float(reached[i]), 2),
         "final_x_m": round(float(pose[i, 0]), 3), "travelled_m": round(float(pose[i, 0] - first_x[i]), 3)}
        for i in range(n)
    ]
