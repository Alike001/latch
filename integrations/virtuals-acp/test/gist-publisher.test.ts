import { describe, expect, it, vi } from "vitest";
import { createGistPublisher } from "../src/gist-publisher.js";
import { executeFundedTelemetryJob } from "../src/funded-job.js";

describe("ACP HTTPS publication", () => {
  it("requires an authenticated Gist response and returns its raw HTTPS URL", async () => {
    const fetchImpl = vi.fn(async (_url: string, init: RequestInit) => {
      const payload = JSON.parse(String(init.body));
      expect(payload.public).toBe(false);
      expect(payload.files["latch-acp-8453-7.json"].content).toContain("verified_telegraph_telemetry");
      return new Response(JSON.stringify({ files: {
        "latch-acp-8453-7.json": { raw_url: "https://gist.githubusercontent.com/example/raw/result.json" },
      } }), { status: 201 });
    });
    const publish = createGistPublisher({ token: "test-token", fetchImpl: fetchImpl as typeof fetch });
    const requirement = { sensor: "cold-zone-b-temp", metric: "temperature", accepted_units: ["C"], max_age_seconds: 120, plausible_min: -35, plausible_max: 10, require_integrity: false };
    const result = await executeFundedTelemetryJob({
      requirement,
      job: { jobId: 7, chainId: 8453, providerAddress: "0xb72c491988e3abd48537f8f80816f131a22441e3", budgetUsdc: 0.01, status: "funded", fundingTxHash: `0x${"a".repeat(64)}`, environment: "virtuals_pregraduated" },
    }, {
      journal: { claim: async () => {}, record: async () => {}, read: async () => null },
      acquire: async () => ({
        reading: { sensor: "cold-zone-b-temp", metric: "temperature", value: -18, unit: "C", observedAt: "2026-11-28T21:00:00Z" },
        purchase: { intent: "SENSOR_TELEMETRY_VERIFY_GENERAL", providerId: "7317701", signalId: "signal-7", paymentRail: "escrow", paymentReceipt: { receipt_hash: "0xreceipt" }, priceUusdc: 10_000, latencyMs: 1000, purchasedAt: "2026-11-28T21:00:05Z" },
      }),
      publish,
      now: () => new Date("2026-11-28T21:00:10Z"),
    });
    expect(result.url).toBe("https://gist.githubusercontent.com/example/raw/result.json");
    expect(fetchImpl).toHaveBeenCalledOnce();
  });
});
