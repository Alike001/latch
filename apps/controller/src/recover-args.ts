import { parseArgs } from "node:util";

import {
  TelemetryRequestSchema,
  type TelemetryRequest,
} from "../../../packages/core/src/index.js";

export const RECOVER_USAGE = `Usage:
  npm run recover -- --sensor="NOAA NDBC station 44013" --metric="sea temperature" \\
    --unit="°C" --range=-5:40 --max-age=7200 --miner=7317615 [options]

Required:
  --sensor    exact sensor name the Provider returns
  --metric    exact metric name the Provider returns
  --unit      accepted unit (repeatable)
  --range     plausible range as min:max, written with "="
  --miner     Telegraph Provider ID, in REBUY order (repeatable)

Options:
  --max-age   oldest acceptable reading in seconds (default 120)
  --cap       session spending cap in uUSDC (default 10000 per Provider)
  --local     JSON file holding the machine's own reading (default: missing)
  --escalate  end at ESCALATE instead of HOLD
  --revoked   run with spending revoked, to see it fail closed
  --out       write the evidence record to this new JSON file
  --pay       spend test USDC. Without it nothing is signed or paid.`;

export interface RecoverOptions {
  request: TelemetryRequest;
  miners: string[];
  capUusdc: number;
  localPath?: string;
  escalate: boolean;
  revoked: boolean;
  outPath?: string;
  pay: boolean;
}

function wholeNumber(name: string, value: string): number {
  if (!/^\d+$/.test(value)) {
    throw new Error(`--${name} must be a whole number`);
  }

  return Number(value);
}

export function parseRecoverArgs(args: string[]): RecoverOptions {
  const { values } = parseArgs({
    args,
    strict: true,
    allowPositionals: false,
    options: {
      sensor: { type: "string" },
      metric: { type: "string" },
      unit: { type: "string", multiple: true },
      range: { type: "string" },
      miner: { type: "string", multiple: true },
      "max-age": { type: "string", default: "120" },
      cap: { type: "string" },
      local: { type: "string" },
      escalate: { type: "boolean", default: false },
      revoked: { type: "boolean", default: false },
      out: { type: "string" },
      pay: { type: "boolean", default: false },
    },
  });

  const { sensor, metric, unit, range, miner: miners } = values;

  if (!sensor || !metric || !unit?.length || !range || !miners?.length) {
    throw new Error("--sensor, --metric, --unit, --range and --miner are required");
  }

  const bounds = /^(-?\d+(?:\.\d+)?):(-?\d+(?:\.\d+)?)$/.exec(range);

  if (!bounds) {
    throw new Error("--range must look like -5:40");
  }

  if (miners.some((id) => !/^\d+$/.test(id))) {
    throw new Error("--miner must be a numeric Telegraph Provider ID");
  }

  if (new Set(miners).size !== miners.length) {
    throw new Error("--miner lists the same Provider twice");
  }

  return {
    request: TelemetryRequestSchema.parse({
      sensor,
      metric,
      acceptedUnits: unit,
      maxAgeSeconds: wholeNumber("max-age", values["max-age"]),
      plausibleRange: { min: Number(bounds[1]), max: Number(bounds[2]) },
      requireIntegrity: false,
    }),
    miners,
    capUusdc:
      values.cap === undefined
        ? miners.length * 10_000
        : wholeNumber("cap", values.cap),
    localPath: values.local,
    escalate: values.escalate,
    revoked: values.revoked,
    outPath: values.out,
    pay: values.pay,
  };
}
