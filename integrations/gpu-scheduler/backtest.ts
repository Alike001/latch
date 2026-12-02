import { readFileSync } from "node:fs";
import { join } from "node:path";

import {
  dcgmTotal,
  holdWithoutPrice,
  latchCeiling,
  makeJobs,
  runOnArrival,
  simulate,
} from "./scheduler.js";

/**
 * Replays four weeks of real CAISO day-ahead prices through a simulated GPU
 * cluster under several scheduling policies. Free: nothing is bought.
 */
// Run from the repository root.
const root = process.cwd();
const here = join(root, "integrations/gpu-scheduler");
const history = JSON.parse(
  readFileSync(join(root, "evidence/gpu-scheduler/caiso-np15-dam.json"), "utf8"),
) as { hours: { start: string; lmp: number }[] };
const prices = history.hours.map((hour) => hour.lmp);
const firstHourUtc = new Date(history.hours[0]!.start).getUTCHours();

// Node power from the DCGM sample, plus cooling and power losses (PUE).
const PUE = 1.3;
const gpuWatts = dcgmTotal(
  readFileSync(join(here, "fixtures/dcgm-node-busy.prom"), "utf8"),
  "DCGM_FI_DEV_POWER_USAGE",
);
const nodeKw = round((gpuWatts / 1000) * PUE, 3);
const capacityNodes = 16;
const jobs = makeJobs({ hours: prices.length, firstHourUtc, jobsPerDay: 24 });

// Deferred work starts `slackHours` before its last possible start, so a busy
// cluster can still meet deadlines. Every margin tried is reported.
const slacks = [0, 4, 8, 12];
const ceilings = [45, 50, 55, 60];
const runs = slacks.map((slackHours) => {
  const base = { jobs, prices, capacityNodes, nodeKw, slackHours };

  return {
    slackHours,
    outcomes: [
      simulate({ ...base, policy: runOnArrival }),
      simulate({ ...base, policy: holdWithoutPrice }),
      ...ceilings.map((ceiling) => simulate({ ...base, policy: latchCeiling(ceiling) })),
    ],
  };
});

function round(value: number, places: number): number {
  const factor = 10 ** places;
  return Math.round(value * factor) / factor;
}

console.log(
  JSON.stringify(
    {
      simulated: { cluster: true, jobs: true, dcgmReadings: true, prices: false },
      prices: {
        source: "CAISO OASIS DAM LMP, TH_NP15_GEN-APND",
        from: history.hours[0]!.start,
        to: history.hours.at(-1)!.start,
        hours: prices.length,
      },
      cluster: { capacityNodes, gpusPerNode: 8, gpuWattsFromDcgm: round(gpuWatts, 1), pue: PUE, nodeKw },
      jobs: { count: jobs.length, perDay: 24, deadlineHoursAfterArrival: 24 },
      telegraphUsdPerAsk: 0.01,
      runs,
    },
    null,
    2,
  ),
);
