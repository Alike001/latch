import { describe, expect, it } from "vitest";

import { evaluateTelemetry } from "../../../packages/core/src/index.js";
import { priceParams, priceReading, priceRequest } from "../grid-price.js";

const now = new Date("2026-12-02T06:20:00Z");
const request = priceRequest({
  node: "TH_NP15_GEN-APND",
  intervalStart: "2026-12-02T06:00:00Z",
});

function answer(result: Record<string, unknown> | null) {
  return { miner_id: "6129", result };
}

function judge(result: Record<string, unknown> | null) {
  return evaluateTelemetry(request, priceReading(answer(result)), {
    now,
    canRetry: true,
  });
}

const good = {
  node_or_zone: "TH_NP15_GEN-APND",
  interval_start: "2026-12-02T06:00:00Z",
  lmp_usd_per_mwh: 53.97,
  market: "CAISO DAM",
  currency: "USD",
};

function failed(result: Record<string, unknown> | null) {
  return judge(result)
    .checks.filter((check) => !check.ok)
    .map((check) => check.reason);
}

describe("grid price adapter", () => {
  it("sends the Intent's own parameters", () => {
    expect(priceParams(request)).toEqual({
      node_or_zone: "TH_NP15_GEN-APND",
      interval_start: "2026-12-02T06:00:00.000Z",
    });
  });

  it("accepts the right node, hour, unit and a plausible price", () => {
    expect(judge(good)).toMatchObject({ accepted: true, action: "CONTINUE" });
  });

  it("accepts an unstated currency, since the Intent defines USD", () => {
    const { currency, ...rest } = good;
    expect(judge(rest).accepted).toBe(true);
  });

  it("rejects a price for another hour", () => {
    expect(failed({ ...good, interval_start: "2026-12-02T05:00:00Z" })).toContain(
      "sensor_mismatch",
    );
  });

  it("rejects a price for another node", () => {
    expect(failed({ ...good, node_or_zone: "TH_SP15_GEN-APND" })).toContain(
      "sensor_mismatch",
    );
  });

  it("rejects a missing hour instead of assuming the one asked for", () => {
    const { interval_start, ...rest } = good;
    expect(failed(rest)).toEqual(
      expect.arrayContaining(["sensor_missing", "observed_at_missing"]),
    );
  });

  it("does not convert another currency", () => {
    expect(failed({ ...good, currency: "EUR" })).toContain("unit_not_accepted");
  });

  it("rejects a price given as text", () => {
    expect(failed({ ...good, lmp_usd_per_mwh: "53.97" })).toContain(
      "value_not_finite_number",
    );
  });

  it("rejects an implausible price", () => {
    expect(failed({ ...good, lmp_usd_per_mwh: 99999 })).toContain(
      "value_outside_plausible_range",
    );
  });

  it("rejects a future hour and an empty answer", () => {
    expect(failed({ ...good, interval_start: "2026-12-02T07:00:00Z" })).toContain(
      "observed_at_in_future",
    );
    expect(judge(null)).toMatchObject({ accepted: false, action: "REBUY" });
  });
});
