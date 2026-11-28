import { describe, expect, it } from "vitest";

import {
  buildAcpTelemetryDeliverable,
  toTelemetryRequest,
} from "../src/contract.js";

const requirement = {
  sensor: "cold-zone-b-temp",
  metric: "temperature",
  accepted_units: ["C"],
  max_age_seconds: 120,
  plausible_min: -35,
  plausible_max: 10,
  require_integrity: false,
};

const reading = {
  sensor: "cold-zone-b-temp",
  metric: "temperature",
  value: -18.4,
  unit: "C",
  observedAt: "2026-11-25T19:00:00.000Z",
  source: "provider:remote-operator:cold-zone-b",
};

const request = toTelemetryRequest(requirement);

const acceptedDecision = {
  accepted: true,
  action: "CONTINUE" as const,
  checks: [
    "availability",
    "sensor",
    "metric",
    "unit",
    "value",
    "freshness",
    "future_timestamp",
    "plausibility",
    "integrity",
  ].map((key) => ({ key, ok: true })),
};

function validInput() {
  return {
    requirement,
    job: {
      jobId: 42,
      chainId: 84_532,
      providerAddress: "0x1111111111111111111111111111111111111111",
      budgetUsdc: 0.03,
      status: "funded",
      fundingTxHash: `0x${"a".repeat(64)}`,
      environment: "virtuals_pregraduated",
    },
    evidence: {
      request,
      reading,
      decision: acceptedDecision,
      purchase: {
        intent: "SENSOR_TELEMETRY_VERIFY_GENERAL",
        providerId: "7317701",
        providerSlug: "latch-telemetry",
        priceUusdc: 10_000,
        latencyMs: 42_608,
        signalId: "signal-1",
        paymentRail: "escrow",
        paymentReceipt: { receipt_hash: "0xreceipt" },
        purchasedAt: "2026-11-25T19:00:20.000Z",
      },
    },
    generatedAt: "2026-11-25T19:00:30.000Z",
  };
}

describe("Virtuals ACP telemetry contract", () => {
  it("normalizes an ACP requirement into a Telegraph telemetry request", () => {
    expect(request).toEqual({
      sensor: "cold-zone-b-temp",
      metric: "temperature",
      acceptedUnits: ["C"],
      maxAgeSeconds: 120,
      plausibleRange: { min: -35, max: 10 },
      requireIntegrity: false,
    });
  });

  it("builds an auditable deliverable with both payment layers and margin", () => {
    const deliverable = buildAcpTelemetryDeliverable(validInput());

    expect(deliverable.acp.jobId).toBe("42");
    expect(deliverable.acp.fundingTxHash).toBe(`0x${"a".repeat(64)}`);
    expect(deliverable.telegraph.providerId).toBe("7317701");
    expect(deliverable.telegraph.receiptHash).toBe("0xreceipt");
    expect(deliverable.result.decision.action).toBe("CONTINUE");
    expect(deliverable.economics).toEqual({
      acpJobValueUsdc: 0.03,
      telegraphCostUsdc: 0.01,
      projectedGrossMarginUsdc: 0.02,
    });
  });

  it("refuses a success deliverable without a real Telegraph receipt", () => {
    const input: any = validInput();
    input.evidence.purchase.paymentReceipt = {};

    expect(() => buildAcpTelemetryDeliverable(input)).toThrow(
      "requires a Telegraph payment receipt",
    );
  });

  it("refuses a deliverable without ACP funding evidence", () => {
    const input: any = validInput();
    delete input.job.fundingTxHash;

    expect(() => buildAcpTelemetryDeliverable(input)).toThrow();
  });

  it("replays the Evidence Gate instead of trusting a claimed decision", () => {
    const input: any = validInput();
    input.evidence.reading = { ...reading, sensor: "wrong-sensor" };

    expect(() => buildAcpTelemetryDeliverable(input)).toThrow(
      "failed independent Evidence Gate replay",
    );
  });

  it("refuses rejected telemetry as an ACP success", () => {
    const input: any = validInput();
    input.evidence.decision = {
      ...acceptedDecision,
      accepted: false,
      action: "HOLD",
    };

    expect(() => buildAcpTelemetryDeliverable(input)).toThrow(
      "requires an accepted CONTINUE decision",
    );
  });
});
