import { describe, expect, it } from "vitest";

import { PublisherSources } from "../src/index.js";

const NOW = new Date("2026-11-30T10:20:00.000Z");
const COOPS = "NOAA CO-OPS station 8454000";

function coops(t = "2026-11-30 10:12", f = "0,0,0", id = "8454000", v = "9.5") {
  return JSON.stringify({ metadata: { id }, data: [{ t, v, f }] });
}

function usgs(count = 1, value: string | null = "5.21", unit = "ft") {
  return JSON.stringify({
    features: Array.from({ length: count }, () => ({
      properties: {
        monitoring_location_id: "USGS-01646500",
        parameter_code: "00065",
        unit_of_measure: unit,
        value,
        time: "2026-11-30T10:00:00+00:00",
      },
    })),
  });
}

const BUOY = `#YY  MM DD hh mm WTMP PRES
#yr  mo dy hr mn degC hPa
2026 11 30 10 10   MM 1008.2
2026 11 30 10 00 10.7 1008.3
`;

function sources(text: string, status = 200) {
  const urls: string[] = [];
  const api = new PublisherSources(
    async (url) => {
      urls.push(url);
      return new Response(text, { status });
    },
    () => NOW,
  );
  return { api, urls };
}

describe("publisher sources", () => {
  it.each([
    [COOPS, "water temperature", coops(), 9.5, "°C", "2026-11-30T10:12:00.000Z"],
    ["USGS site 01646500", "gage height", usgs(), 5.21, "ft", "2026-11-30T10:00:00.000Z"],
    ["NOAA NDBC station 44013", "sea temperature", BUOY, 10.7, "°C", "2026-11-30T10:00:00.000Z"],
  ])("reads %s %s", async (sensor, metric, text, value, unit, observed_at) => {
    expect(await sources(text).api.query(sensor, metric)).toMatchObject({
      sensor,
      metric,
      value,
      unit,
      observed_at,
    });
  });

  it.each([
    ["a stale reading", COOPS, "water temperature", coops("2026-11-30 09:00"), 409],
    ["a future reading", COOPS, "water temperature", coops("2026-11-30 11:00"), 409],
    ["a flagged reading", COOPS, "water temperature", coops(undefined, "1,0,0"), 404],
    ["another station's data", COOPS, "water temperature", coops(undefined, undefined, "1234567"), 404],
    ["an empty value", COOPS, "water temperature", coops(undefined, undefined, undefined, ""), 404],
    ["a publisher error document", COOPS, "water temperature", '{"error":{"message":"x"}}', 404],
    ["ambiguous instruments", "USGS 01646500", "gage height", usgs(2), 404],
    ["an empty USGS value", "USGS 01646500", "gage height", usgs(1, null), 404],
    ["an unknown USGS site", "USGS 01646500", "gage height", usgs(0), 404],
    ["an unexpected unit", "USGS 01646500", "gage height", usgs(1, "5.21", "m"), 404],
    ["a metric it does not serve", COOPS, "humidity", coops(), 422],
    ["an inherited property name", COOPS, "constructor", coops(), 422],
    ["an unknown sensor", "robot-7", "temperature", coops(), 404],
  ])("refuses %s", async (_name, sensor, metric, text, status) => {
    await expect(sources(text).api.query(sensor, metric)).rejects.toMatchObject({ status });
  });

  it("accepts common names for a station and refuses ambiguous ones", () => {
    const { api } = sources("");

    for (const name of [
      "USGS-01646500", "USGS 01646500", "USGS gauge 01646500", "USGS NWIS site 01646500",
      "NOAA buoy 44013", "NDBC 44013", "NDBC-44013",
      "CO-OPS 8454000", "NOAA COOPS station 8454000", "NOAA tide gauge 8454000",
    ]) {
      expect(api.handles(name), name).toBe(true);
    }

    for (const name of ["01646500", "44013", "8454000", "buoy 44013", "USGS", "USGS01646500x"]) {
      expect(api.handles(name), name).toBe(false);
    }
  });

  it("separates a publisher outage from a missing reading", async () => {
    await expect(
      sources("", 500).api.query(COOPS, "water temperature"),
    ).rejects.toMatchObject({ status: 503 });
    await expect(
      sources("", 404).api.query("NDBC 00000", "sea temperature"),
    ).rejects.toMatchObject({ status: 404 });
  });

  it("does not let a sensor name change the requested URL", () => {
    const { api } = sources(coops());

    expect(api.handles("CO-OPS 8454000&x=1")).toBe(false);
    expect(api.handles("NDBC ../..")).toBe(false);
    expect(api.handles("cold-zone-b-temp")).toBe(false);
  });

  it("shares one download between requests but retries after a failure", async () => {
    const ok = sources(BUOY);
    await Promise.all([
      ok.api.query("NDBC 44013", "sea temperature"),
      ok.api.query("NDBC 44013", "barometric pressure"),
    ]);
    expect(ok.urls).toHaveLength(1);

    const down = sources("", 500);
    await expect(down.api.query(COOPS, "water temperature")).rejects.toThrow();
    await expect(down.api.query(COOPS, "water temperature")).rejects.toThrow();
    expect(down.urls).toHaveLength(2);
  });
});
