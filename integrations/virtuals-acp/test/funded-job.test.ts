import { describe, expect, it, vi } from "vitest";

import { executeFundedTelemetryJob } from "../src/funded-job.js";
import { verifyAcpTelemetryDeliverable } from "../src/deliverable-verifier.js";

const requirement = {
  sensor: "cold-zone-b-temp",
  metric: "temperature",
  accepted_units: ["C"],
  max_age_seconds: 120,
  plausible_min: -35,
  plausible_max: 10,
  require_integrity: false,
};

const fundedJob = {
  jobId: 1,
  chainId: 8453,
  providerAddress: "0xb72c491988e3abd48537f8f80816f131a22441e3",
  budgetUsdc: 0.01,
  status: "funded",
  fundingTxHash: `0x${"a".repeat(64)}`,
  environment: "virtuals_pregraduated",
};

function dependencies() {
  const journal = {
    claim: vi.fn(async () => {}),
    record: vi.fn(async () => {}),
    read: vi.fn(async () => null),
  };
  const acquire = vi.fn(async () => ({
    reading: {
      sensor: "cold-zone-b-temp",
      metric: "temperature",
      value: -18.4,
      unit: "C",
      observedAt: "2026-11-28T21:00:00.000Z",
    },
    purchase: {
      intent: "SENSOR_TELEMETRY_VERIFY_GENERAL",
      providerId: "7317701",
      signalId: "0xsignal",
      paymentRail: "escrow" as const,
      paymentReceipt: { receipt_hash: "0xreceipt" },
      priceUusdc: 10_000,
      latencyMs: 25_000,
      purchasedAt: "2026-11-28T21:00:10.000Z",
    },
  }));
  const publish = vi.fn(async () => "https://example.com/job-1.json");

  return {
    journal,
    acquire,
    publish,
    now: () => new Date("2026-11-28T21:00:20.000Z"),
  };
}

describe("funded ACP telemetry job boundary", () => {
  it("refuses an unfunded job before calling the paid acquirer", async () => {
    const deps = dependencies();

    await expect(executeFundedTelemetryJob({
      requirement,
      job: { ...fundedJob, status: "open" },
    }, deps)).rejects.toThrow();
    expect(deps.acquire).not.toHaveBeenCalled();
    expect(deps.journal.claim).not.toHaveBeenCalled();
  });

  it("refuses unsupported sensor or unavailable integrity evidence before payment", async () => {
    const deps = dependencies();

    await expect(executeFundedTelemetryJob({
      requirement: { ...requirement, sensor: "other-sensor" },
      job: fundedJob,
    }, deps)).rejects.toThrow("outside the seller capability");

    await expect(executeFundedTelemetryJob({
      requirement: { ...requirement, require_integrity: true },
      job: fundedJob,
    }, deps)).rejects.toThrow("integrity evidence unavailable");
    expect(deps.acquire).not.toHaveBeenCalled();
    expect(deps.journal.claim).not.toHaveBeenCalled();
  });

  it("publishes only after paid telemetry passes independent validation", async () => {
    const deps = dependencies();
    const result = await executeFundedTelemetryJob({
      requirement,
      job: fundedJob,
    }, deps);

    expect(deps.acquire).toHaveBeenCalledOnce();
    expect(deps.journal.claim).toHaveBeenCalledOnce();
    expect(deps.journal.record).toHaveBeenCalledTimes(2);
    expect(deps.publish).toHaveBeenCalledOnce();
    expect(result.url).toBe("https://example.com/job-1.json");
    expect(result.deliverable.result.decision.action).toBe("CONTINUE");
    expect(result.deliverable.economics.projectedGrossMarginUsdc).toBe(0);
    expect(verifyAcpTelemetryDeliverable({
      deliverable: result.deliverable,
      requirement,
      jobId: "1",
      sellerAddress: fundedJob.providerAddress,
      fundingTxHash: fundedJob.fundingTxHash,
      assessedAt: new Date("2026-11-28T21:00:20.000Z"),
    })).toEqual(result.deliverable);
    expect(() => verifyAcpTelemetryDeliverable({
      deliverable: result.deliverable,
      requirement,
      jobId: "1",
      sellerAddress: fundedJob.providerAddress,
      fundingTxHash: fundedJob.fundingTxHash,
      assessedAt: new Date("2026-11-28T21:04:00.000Z"),
    })).toThrow("no longer usable");
    expect(() => verifyAcpTelemetryDeliverable({
      deliverable: { ...result.deliverable, result: {
        ...result.deliverable.result,
        reading: { ...result.deliverable.result.reading, sensor: "wrong-sensor" },
      } },
      requirement,
      jobId: "1",
      sellerAddress: fundedJob.providerAddress,
      fundingTxHash: fundedJob.fundingTxHash,
      assessedAt: new Date("2026-11-28T21:00:20.000Z"),
    })).toThrow("fails the buyer Evidence Gate");
  });
});
