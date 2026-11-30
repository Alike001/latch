import { describe, expect, it } from "vitest";

import { createLiveCheck } from "../src/live-check.js";

const NOW = new Date("2026-11-30T12:00:00.000Z");
const request = {
  sensor: "NOAA CO-OPS station 8454000",
  metric: "water temperature",
  acceptedUnits: ["°C"],
  maxAgeSeconds: 3_600,
  plausibleRange: { min: -5, max: 40 },
  requireIntegrity: false,
};
const body = {
  sensor: request.sensor,
  metric: request.metric,
  value: 9.3,
  unit: "°C",
  observed_at: "2026-11-30T11:50:00.000Z",
  source: "NOAA CO-OPS",
};

function check(response: () => Response) {
  const urls: string[] = [];
  const run = createLiveCheck(
    (async (url: string) => {
      urls.push(url);
      return response();
    }) as unknown as typeof fetch,
    () => NOW,
  );
  return { run, urls };
}

describe("live sensor check", () => {
  it("accepts a real dated reading and buys nothing", async () => {
    const result = await check(() => Response.json(body)).run(request);

    expect(result.decision.action).toBe("CONTINUE");
    expect(result.purchased).toBe(false);
  });

  it("holds when the Provider refuses, is unreachable, or is stale", async () => {
    const refused = await check(() =>
      Response.json({ error: { message: "no" } }, { status: 404 }),
    ).run(request);
    const down = await check(() => {
      throw new Error("down");
    }).run(request);
    const stale = await check(() =>
      Response.json({ ...body, observed_at: "2026-11-30T09:00:00.000Z" }),
    ).run(request);

    expect(refused).toMatchObject({ providerStatus: 404, providerMessage: "no" });
    expect([refused, down, stale].map((r) => r.decision.action)).toEqual([
      "HOLD",
      "HOLD",
      "HOLD",
    ]);
  });

  it("keeps caller text inside the query and on the fixed host", async () => {
    const { run, urls } = check(() => Response.json(body));
    await run({ ...request, sensor: "x&metric=y#/../", metric: "@evil.example/" });
    const url = new URL(urls[0]!);

    expect(url.host).toBe("latch-telemetry-provider.onrender.com");
    expect(url.pathname).toBe("/telemetry");
    expect(url.searchParams.get("sensor")).toBe("x&metric=y#/../");
  });
});
