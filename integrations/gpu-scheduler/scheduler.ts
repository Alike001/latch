/**
 * A small GPU batch scheduler used to measure what a trusted electricity price
 * is worth. Pure functions, deterministic, no network.
 */

/** Sums one DCGM gauge across every GPU in dcgm-exporter text output. */
export function dcgmTotal(text: string, metric: string): number {
  let total = 0;
  let seen = 0;

  for (const line of text.split("\n")) {
    const match = new RegExp(`^${metric}\\{[^}]*\\}\\s+(-?[0-9.]+)\\s*$`).exec(line.trim());

    if (match) {
      total += Number(match[1]);
      seen += 1;
    }
  }

  if (seen === 0) {
    throw new Error(`${metric} not found in DCGM sample`);
  }

  return total;
}

export interface Job {
  id: number;
  arrival: number; // hour index
  hours: number;
  nodes: number;
  deadline: number; // must finish by this hour index
}

/** Deterministic job stream: work submitted in Pacific business hours. */
export function makeJobs(options: {
  hours: number;
  firstHourUtc: number;
  jobsPerDay: number;
  seed?: number;
}): Job[] {
  let state = options.seed ?? 20261202;
  const random = () => {
    state = (Math.imul(state, 1664525) + 1013904223) >>> 0;
    return state / 2 ** 32;
  };
  const jobs: Job[] = [];
  // 09:00 to 18:00 Pacific (UTC-8) is 17:00 to 02:00 UTC.
  const days = Math.floor(options.hours / 24);

  for (let day = 0; day < days; day += 1) {
    for (let index = 0; index < options.jobsPerDay; index += 1) {
      const utcHour = (17 + Math.floor(random() * 9)) % 24;
      const offset = (utcHour - options.firstHourUtc + 24) % 24;
      const arrival = day * 24 + offset;
      const hours = 2 + Math.floor(random() * 5);
      const nodes = 1 + Math.floor(random() * 4);
      const deadline = arrival + 24;

      if (deadline <= options.hours) {
        jobs.push({ id: jobs.length, arrival, hours, nodes, deadline });
      }
    }
  }

  return jobs.sort((a, b) => a.arrival - b.arrival || a.id - b.id);
}

export type PriceView = (hour: number) => number | null;

export interface Policy {
  name: string;
  /** May queued jobs that could still wait start in this hour? */
  startOptional: (hour: number, price: PriceView) => boolean;
  /** Does this policy buy a price each hour it has queued work? */
  buysPrice: boolean;
}

export interface Outcome {
  policy: string;
  jobs: number;
  completed: number;
  deadlineMisses: number;
  energyMwh: number;
  energyUsd: number;
  priceAsks: number;
  telegraphUsd: number;
  usdPerCompletedJob: number;
  meanDelayHours: number;
}

export function simulate(options: {
  jobs: readonly Job[];
  prices: readonly number[];
  capacityNodes: number;
  nodeKw: number;
  policy: Policy;
  /** What the scheduler is told the price is. Default: the true price. */
  observed?: PriceView;
  askUsd?: number;
  /** Start a waiting job this many hours before its last possible start. */
  slackHours?: number;
}): Outcome {
  const { jobs, prices, capacityNodes, nodeKw, policy } = options;
  const observed = options.observed ?? ((hour: number) => prices[hour] ?? null);
  const askUsd = options.askUsd ?? 0.01;
  const slack = options.slackHours ?? 0;
  const queue: Job[] = [];
  const running: { job: Job; end: number }[] = [];
  let next = 0;
  let energyMwh = 0;
  let energyUsd = 0;
  let asks = 0;
  let completed = 0;
  let misses = 0;
  let delay = 0;

  for (let hour = 0; hour < prices.length; hour += 1) {
    while (next < jobs.length && jobs[next]!.arrival <= hour) {
      queue.push(jobs[next]!);
      next += 1;
    }

    for (let index = running.length - 1; index >= 0; index -= 1) {
      if (running[index]!.end <= hour) {
        running.splice(index, 1);
      }
    }

    // Earliest deadline first.
    queue.sort((a, b) => a.deadline - b.deadline || a.id - b.id);

    if (policy.buysPrice && queue.length > 0) {
      asks += 1;
    }

    let free = capacityNodes - running.reduce((sum, item) => sum + item.job.nodes, 0);
    const optional = policy.startOptional(hour, observed);

    for (let index = 0; index < queue.length; ) {
      const job = queue[index]!;
      const latestStart = job.deadline - job.hours;
      const mustStart = hour >= latestStart - slack;

      if (hour > latestStart) {
        // Can no longer finish in time. Counted, not run.
        misses += 1;
        queue.splice(index, 1);
        continue;
      }

      if ((mustStart || optional) && job.nodes <= free) {
        free -= job.nodes;
        running.push({ job, end: hour + job.hours });
        queue.splice(index, 1);
        completed += 1;
        delay += hour - job.arrival;

        for (let h = hour; h < hour + job.hours && h < prices.length; h += 1) {
          const mwh = (job.nodes * nodeKw) / 1000;
          energyMwh += mwh;
          energyUsd += mwh * prices[h]!;
        }

        continue;
      }

      index += 1;
    }
  }

  misses += queue.length;
  const telegraphUsd = asks * askUsd;

  return {
    policy: policy.name,
    jobs: jobs.length,
    completed,
    deadlineMisses: misses,
    energyMwh: round(energyMwh, 3),
    energyUsd: round(energyUsd, 2),
    priceAsks: asks,
    telegraphUsd: round(telegraphUsd, 2),
    usdPerCompletedJob: completed ? round((energyUsd + telegraphUsd) / completed, 4) : 0,
    meanDelayHours: completed ? round(delay / completed, 2) : 0,
  };
}

function round(value: number, places: number): number {
  const factor = 10 ** places;
  return Math.round(value * factor) / factor;
}

export const runOnArrival: Policy = {
  name: "Run on arrival (no price)",
  startOptional: () => true,
  buysPrice: false,
};

export const holdWithoutPrice: Policy = {
  name: "Price feed lost, no Telegraph (wait until deadline)",
  startOptional: () => false,
  buysPrice: false,
};

export function latchCeiling(ceiling: number): Policy {
  return {
    name: `Latch, start if trusted price <= ${ceiling} USD/MWh`,
    startOptional: (hour, price) => {
      const value = price(hour);
      // No trusted price: hold optional work, as in the live mission E.
      return value !== null && value <= ceiling;
    },
    buysPrice: true,
  };
}
