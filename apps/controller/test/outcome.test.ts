import { describe, expect, it } from "vitest";

import {
  explainOutcome,
  recoverTaskTelemetryWithSpendAuthority,
  SpendAuthoritySession,
} from "../src/index.js";

const NOW = "2026-11-30T09:00:00.000Z";
const good = { sensor: "s", metric: "m", value: 1, unit: "C", observedAt: NOW };

async function outcome(
  acquire: () => Promise<{ reading: unknown }>,
  options: { local?: unknown; authorized?: boolean; attempts?: number } = {},
) {
  const authority = new SpendAuthoritySession({
    maxPerPurchaseUusdc: 10_000,
    maxAttemptsPerCapability: options.attempts ?? 1,
    maxSessionSpendUusdc: 100_000,
    authorized: options.authorized ?? true,
  });
  const run = () =>
    recoverTaskTelemetryWithSpendAuthority({
      task: {
        id: "t",
        machineId: "m",
        name: "n",
        state: "RUNNING",
        requiredTelemetry: [{ sensor: "s", metric: "m" }],
      },
      request: {
        sensor: "s",
        metric: "m",
        acceptedUnits: ["C"],
        maxAgeSeconds: 60,
        plausibleRange: { min: 0, max: 10 },
        requireIntegrity: false,
      },
      localReading: options.local ?? null,
      acquire,
      authority,
      plannedPriceUusdc: 0,
      context: { now: NOW },
    });

  return { first: explainOutcome(await run()).kind, second: explainOutcome(await run()).kind };
}

describe("recovery outcome", () => {
  it("separates the reasons a machine continued or was held", async () => {
    const ok = async () => ({ reading: good });
    const bad = async () => ({ reading: { ...good, unit: "F" } });
    const down = async () => {
      throw new Error("down");
    };

    expect((await outcome(ok, { local: good })).first).toBe("local_accepted");
    expect((await outcome(ok)).first).toBe("evidence_accepted");
    expect((await outcome(bad)).first).toBe("evidence_rejected");
    expect((await outcome(down)).first).toBe("provider_failed");
    expect((await outcome(ok, { authorized: false })).first).toBe("spend_revoked");
    expect((await outcome(bad)).second).toBe("budget_exhausted");
  });
});
