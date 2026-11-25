import { describe, expect, it, vi } from "vitest";

import {
  clientCreateJobArguments,
  offeringCreateArguments,
  providerSubmitArguments,
  readAcpPreflight,
} from "../src/acp-cli.js";

describe("Virtuals ACP CLI adapter", () => {
  it("builds a public, fixed-price verified telemetry offering", () => {
    const args = offeringCreateArguments();

    expect(args).toContain("Verified Telegraph Telemetry");
    expect(args).toContain("0.03");
    expect(args).toContain("--no-hidden");
    expect(args).toContain("--requirements");
    expect(args).toContain("--deliverable");
  });

  it("builds a testnet job for the selected offering", () => {
    const args = clientCreateJobArguments({
      providerAddress: "0x2222222222222222222222222222222222222222",
      requirement: { sensor: "cold-zone-b-temp" },
    });

    expect(args).toEqual(expect.arrayContaining([
      "client",
      "create-job",
      "--offering-name",
      "Verified Telegraph Telemetry",
      "--chain-id",
      "84532",
    ]));
  });

  it("only submits deliverables from HTTPS URLs", () => {
    expect(() => providerSubmitArguments({
      jobId: 42,
      deliverableUrl: "http://example.com/result.json",
    })).toThrow("must use an HTTPS URL");

    expect(providerSubmitArguments({
      jobId: 42,
      deliverableUrl: "https://example.com/result.json",
    })).toEqual(expect.arrayContaining([
      "provider",
      "submit",
      "--job-id",
      "42",
      "--chain-id",
      "84532",
    ]));
  });

  it("reads the non-mutating ACP preflight surfaces", async () => {
    const execute = vi.fn(async (args: string[]) => ({ command: args.join(" ") }));
    const result = await readAcpPreflight(execute);

    expect(execute).toHaveBeenCalledTimes(4);
    expect(result.environment).toBe("virtuals_testnet");
    expect(result.agent).toEqual({ command: "agent whoami" });
    expect(result.offerings).toEqual({ command: "offering list" });
  });
});
