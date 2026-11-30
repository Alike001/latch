import { describe, expect, it } from "vitest";

import { parseRecoverArgs } from "../src/recover-args.js";

const base = ["--sensor=s", "--metric=m", "--unit=C", "--range=-5:40", "--miner=1"];

describe("recover command arguments", () => {
  it("defaults to a dry run with one attempt of budget per Provider", () => {
    const options = parseRecoverArgs([...base, "--miner=2", "--unit=°C"]);

    expect(options.pay).toBe(false);
    expect(options.miners).toEqual(["1", "2"]);
    expect(options.capUusdc).toBe(20_000);
    expect(options.request.acceptedUnits).toEqual(["C", "°C"]);
    expect(options.request.plausibleRange).toEqual({ min: -5, max: 40 });
  });

  it.each([
    ["missing required input", ["--sensor=s"]],
    ["a path in place of a Provider ID", [...base, "--miner=../x"]],
    ["a repeated Provider", [...base, "--miner=1"]],
    ["a malformed range", [...base, "--range=low:high"]],
    ["an inverted range", [...base, "--range=9:1"]],
    ["a negative cap", [...base, "--cap=-1"]],
    ["a zero freshness limit", [...base, "--max-age=0"]],
    ["an unknown option", [...base, "--yolo"]],
  ])("refuses %s", (_name, args) => {
    expect(() => parseRecoverArgs(args)).toThrow();
  });
});
