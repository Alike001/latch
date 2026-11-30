import { keccak256, toHex } from "viem";
import { describe, expect, it } from "vitest";

import { buildAcpTelemetryDeliverable } from "../src/contract.js";
import { assessDeliverable } from "../src/testnet-assessment.js";

const seller = "0x1111111111111111111111111111111111111111";
const fundingTxHash = `0x${"ab".repeat(32)}`;
const requirement = {
  sensor: "NOAA CO-OPS station 8454000",
  metric: "water temperature",
  accepted_units: ["°C"],
  max_age_seconds: 3_600,
  plausible_min: 0,
  plausible_max: 40,
  require_integrity: false,
};
const reading = {
  sensor: requirement.sensor,
  metric: requirement.metric,
  value: 9.5,
  unit: "°C",
  observedAt: "2026-11-30T10:00:00.000Z",
};
const deliverable = buildAcpTelemetryDeliverable({
  requirement,
  job: {
    jobId: "490",
    chainId: 84532,
    providerAddress: seller,
    budgetUsdc: 0.05,
    status: "funded",
    fundingTxHash,
    environment: "virtuals_base_sepolia",
  },
  evidence: {
    request: {
      sensor: requirement.sensor,
      metric: requirement.metric,
      acceptedUnits: ["°C"],
      maxAgeSeconds: 3_600,
      plausibleRange: { min: 0, max: 40 },
      requireIntegrity: false,
    },
    reading,
    decision: { accepted: true, checks: [], action: "CONTINUE" },
    purchase: {
      intent: "SENSOR_TELEMETRY_VERIFY_GENERAL",
      providerId: "7317615",
      priceUusdc: 10_000,
      latencyMs: 1,
      signalId: "0xsignal",
      paymentRail: "escrow",
      paymentReceipt: { receipt_hash: "0xreceipt" },
      purchasedAt: "2026-11-30T10:06:00.000Z",
    },
  },
});

function signal(changes: Record<string, unknown> = {}) {
  return {
    signal_hash: "0xsignal",
    verification: { verified: true },
    result: { status: "success" },
    payload: {
      intent_id: "SENSOR_TELEMETRY_VERIFY_GENERAL",
      subnet_id: "7317615",
      request: JSON.stringify({ sensor: reading.sensor, metric: reading.metric }),
      response: { value: 9.5, unit: "°C", observed_at: reading.observedAt },
      timestamp: "2026-11-30T10:06:00.000Z",
      ...changes,
    },
  };
}

function assess(
  body: unknown = deliverable,
  telegraph: unknown = signal(),
  overrides: Record<string, unknown> = {},
) {
  const text = JSON.stringify(body);
  return assessDeliverable({
    text,
    onchainHash: keccak256(toHex(text)),
    requirement,
    jobId: "490",
    chainId: 84532,
    seller,
    fundingTxHash,
    fundedAt: new Date("2026-11-30T10:05:00.000Z"),
    now: new Date("2026-11-30T10:07:00.000Z"),
    fetchSignal: async () => telegraph,
    ...overrides,
  }).then(({ verdict }) => verdict);
}

describe("ACP testnet buyer assessment", () => {
  it("accepts a verified delivery", async () => {
    expect(await assess()).toBe("correct");
  });

  it.each([
    ["no structured evidence", { answer: "about ten" }, signal()],
    ["no receipt", { ...deliverable, telegraph: { ...deliverable.telegraph, receiptHash: "" } }, signal()],
    ["no Telegraph record", deliverable, { error: "not found" }],
  ])("calls %s incomplete", async (_name, body, telegraph) => {
    expect(await assess(body, telegraph)).toBe("incomplete");
  });

  it.each([
    ["an earlier job's delivery", { ...deliverable, acp: { ...deliverable.acp, jobId: "489" } }, signal()],
    ["an altered value", { ...deliverable, result: { ...deliverable.result, reading: { ...reading, value: 12 } } }, signal()],
    ["an answer to another question", deliverable, signal({ request: '{"sensor":"x"}' })],
    ["another Provider", deliverable, signal({ subnet_id: "302" })],
    ["intelligence bought before funding", deliverable, signal({ timestamp: "2026-11-30T09:00:00.000Z" })],
  ])("calls %s incorrect", async (_name, body, telegraph) => {
    expect(await assess(body, telegraph)).toBe("incorrect");
  });

  it("rejects a file that differs from the on-chain hash", async () => {
    expect(await assess(deliverable, signal(), { onchainHash: `0x${"00".repeat(32)}` })).toBe("incorrect");
  });

  it("rejects a reading that has gone stale", async () => {
    expect(
      await assess(deliverable, signal(), { now: new Date("2026-11-30T12:00:00.000Z") }),
    ).toBe("incorrect");
  });
});
