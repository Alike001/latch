import {
  TelemetryRequestSchema,
  type TelemetryRequest,
} from "../../packages/core/src/index.js";
import type { TelemetryAcquisitionResult } from "../../apps/controller/src/index.js";

/**
 * Adapter between Telegraph's GRID_POWER_PRICE_GENERAL Intent and the Latch
 * Evidence Gate.
 *
 * The settlement hour is part of the identity: an answer for the right node
 * but another hour is a different fact, so the Gate's sensor check rejects it.
 */
export const GRID_INTENT = "GRID_POWER_PRICE_GENERAL";
export const LMP_METRIC = "lmp";
export const LMP_UNIT = "USD/MWh";

export function hourStart(value: string | Date): string {
  const date = new Date(value);

  if (Number.isNaN(date.getTime())) {
    throw new Error(`not a valid time: ${String(value)}`);
  }

  date.setUTCMinutes(0, 0, 0);
  return date.toISOString();
}

function identity(node: string, interval: string): string {
  return `${node.trim().toUpperCase()} @ ${interval}`;
}

export interface PriceRequestOptions {
  node: string;
  intervalStart: string | Date;
  /** Oldest acceptable price, measured from the start of its hour. */
  maxAgeSeconds?: number;
  range?: { min: number; max: number };
}

export function priceRequest(options: PriceRequestOptions): TelemetryRequest {
  const interval = hourStart(options.intervalStart);

  return TelemetryRequestSchema.parse({
    sensor: identity(options.node, interval),
    metric: LMP_METRIC,
    acceptedUnits: [LMP_UNIT],
    maxAgeSeconds: options.maxAgeSeconds ?? 2 * 3600,
    // CAISO prices may be negative; its bid cap is 2000 USD/MWh.
    plausibleRange: options.range ?? { min: -150, max: 2000 },
    requireIntegrity: false,
  });
}

/** The Telegraph request parameters for a price request built above. */
export function priceParams(request: TelemetryRequest): Record<string, string> {
  const match = /^(.+) @ (\S+)$/.exec(request.sensor);

  if (!match) {
    throw new Error("not a grid price request");
  }

  return { node_or_zone: match[1]!, interval_start: match[2]! };
}

/**
 * Reads a paid Telegraph answer into a reading the Gate can judge. Nothing is
 * repaired: a missing node, hour or price stays missing and fails the Gate.
 */
export function priceReading(body: any): TelemetryAcquisitionResult["reading"] {
  const result = body?.result;

  if (typeof result !== "object" || result === null) {
    return null;
  }

  const node = typeof result.node_or_zone === "string" ? result.node_or_zone : "";
  let interval: string | undefined;

  try {
    interval = result.interval_start ? hourStart(result.interval_start) : undefined;
  } catch {
    interval = undefined;
  }

  // The Intent defines the price in USD per MWh. A stated other currency is
  // not converted.
  const currency =
    typeof result.currency === "string" && result.currency.trim()
      ? result.currency.trim().toUpperCase()
      : "USD";

  return {
    sensor: node && interval ? identity(node, interval) : undefined,
    metric: LMP_METRIC,
    value: result.lmp_usd_per_mwh,
    unit: `${currency}/MWh`,
    observedAt: interval,
    source: `telegraph:${body?.miner_id ?? "unknown"}`,
  };
}
