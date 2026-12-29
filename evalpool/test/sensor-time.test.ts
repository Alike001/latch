import { describe, expect, it } from "vitest";

import { cfsToCumecs, fmtOffset, localClock, offsetMinutes, shift, zoneLabel } from "../sensor-telemetry/time.js";

// The traps the sensor rows set depend on these offsets being exactly right.
describe("local-time arithmetic for sensor questions", () => {
  it("knows US daylight saving, including both 2026 clock-change days", () => {
    expect(offsetMinutes("America/New_York", "2026-01-14T12:00:00Z")).toBe(-300);
    expect(offsetMinutes("America/New_York", "2026-06-03T12:00:00Z")).toBe(-240);
    // 8 March 2026: clocks go forward at 02:00 EST (07:00 UTC).
    expect(offsetMinutes("America/New_York", "2026-03-08T06:59:00Z")).toBe(-300);
    expect(offsetMinutes("America/New_York", "2026-03-08T07:00:00Z")).toBe(-240);
    // 1 November 2026: clocks go back at 02:00 EDT (06:00 UTC).
    expect(offsetMinutes("America/New_York", "2026-11-01T05:59:00Z")).toBe(-240);
    expect(offsetMinutes("America/New_York", "2026-11-01T06:00:00Z")).toBe(-300);
  });

  it("keeps Arizona and Hawaii on standard time all year", () => {
    for (const day of ["2026-01-14", "2026-07-01"]) {
      expect(offsetMinutes("America/Phoenix", `${day}T12:00:00Z`)).toBe(-420);
      expect(offsetMinutes("Pacific/Honolulu", `${day}T12:00:00Z`)).toBe(-600);
    }
    expect(offsetMinutes("America/Denver", "2026-07-01T12:00:00Z")).toBe(-360);
    expect(offsetMinutes("America/Anchorage", "2026-07-01T12:00:00Z")).toBe(-480);
  });

  it("formats the local clock, its abbreviation and offset", () => {
    expect(localClock("America/Los_Angeles", "2026-08-10T17:45:00Z")).toEqual({ date: "2026-08-10", time: "10:45" });
    expect(localClock("Pacific/Honolulu", "2026-01-14T23:30:00Z")).toEqual({ date: "2026-01-14", time: "13:30" });
    expect(zoneLabel("America/New_York", "2026-06-03T12:00:00Z")).toBe("EDT");
    expect(zoneLabel("America/Phoenix", "2026-06-03T12:00:00Z")).toBe("MST");
    expect(fmtOffset(-240)).toBe("-04:00");
    expect(fmtOffset(-570)).toBe("-09:30");
    expect(fmtOffset(600)).toBe("+10:00");
  });

  it("shifts instants without drifting off the sample grid", () => {
    expect(shift("2026-06-03T15:15:00Z", -180)).toBe("2026-06-03T12:15:00Z");
    expect(shift("2026-06-03T23:54:00Z", 6)).toBe("2026-06-04T00:00:00Z");
  });
});

describe("unit conversion", () => {
  it("converts discharge to m³/s at USGS's three significant figures", () => {
    expect(cfsToCumecs(404000)).toBe(11400);
    expect(cfsToCumecs(8330)).toBe(236);
    expect(cfsToCumecs(3.5)).toBe(0.0991);
    expect(cfsToCumecs(0)).toBe(0);
  });
});
