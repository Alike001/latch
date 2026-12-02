import { readFileSync } from "node:fs";
import { join } from "node:path";

import { describe, expect, it } from "vitest";

import {
  dcgmTotal,
  holdWithoutPrice,
  latchCeiling,
  makeJobs,
  runOnArrival,
  simulate,
  type Job,
} from "../scheduler.js";

const sample = readFileSync(
  join(process.cwd(), "integrations/gpu-scheduler/fixtures/dcgm-node-busy.prom"),
  "utf8",
);

describe("DCGM sample", () => {
  it("sums power across the eight GPUs and ignores other gauges", () => {
    expect(dcgmTotal(sample, "DCGM_FI_DEV_POWER_USAGE")).toBeCloseTo(5172.2, 1);
  });

  it("refuses a sample without the gauge", () => {
    expect(() => dcgmTotal("# nothing\n", "DCGM_FI_DEV_POWER_USAGE")).toThrow();
  });
});

const job: Job = { id: 0, arrival: 0, hours: 2, nodes: 1, deadline: 10 };
// Expensive now, cheap later.
const prices = [90, 90, 90, 90, 30, 30, 30, 30, 30, 30];
const base = { prices, capacityNodes: 1, nodeKw: 1000 };

describe("scheduler", () => {
  it("is deterministic", () => {
    const options = { hours: 96, firstHourUtc: 8, jobsPerDay: 5 };
    expect(makeJobs(options)).toEqual(makeJobs(options));
  });

  it("runs on arrival at whatever the price is", () => {
    const outcome = simulate({ ...base, jobs: [job], policy: runOnArrival });
    expect(outcome).toMatchObject({ completed: 1, energyUsd: 180, priceAsks: 0 });
  });

  it("defers to a cheaper hour when the trusted price is above the ceiling", () => {
    const outcome = simulate({ ...base, jobs: [job], policy: latchCeiling(60) });
    expect(outcome).toMatchObject({ completed: 1, energyUsd: 60, deadlineMisses: 0 });
    expect(outcome.priceAsks).toBe(5);
  });

  it("holds optional work without a trusted price, then meets the deadline", () => {
    const outcome = simulate({
      ...base,
      jobs: [job],
      policy: latchCeiling(60),
      observed: () => null,
    });
    // Started at its last possible hour (8).
    expect(outcome).toMatchObject({ completed: 1, deadlineMisses: 0, meanDelayHours: 8 });
  });

  it("counts a job that can no longer finish as a miss", () => {
    const blocked: Job[] = [
      { id: 0, arrival: 0, hours: 10, nodes: 1, deadline: 10 },
      { id: 1, arrival: 0, hours: 2, nodes: 1, deadline: 3 },
    ];
    const outcome = simulate({ ...base, jobs: blocked, policy: holdWithoutPrice });
    expect(outcome.completed + outcome.deadlineMisses).toBe(2);
    expect(outcome.deadlineMisses).toBe(1);
  });
});
