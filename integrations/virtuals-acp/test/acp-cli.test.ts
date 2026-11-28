import { describe, expect, it, vi } from "vitest";

import {
  browseArguments,
  clientCompleteArguments,
  clientCreateJobArguments,
  clientFundArguments,
  jobHistoryArguments,
  offeringCreateArguments,
  providerSetBudgetArguments,
  providerSubmitArguments,
  readAcpPreflight,
} from "../src/acp-cli.js";

describe("Virtuals ACP CLI adapter", () => {
  it("builds a public, fixed-price verified telemetry offering", () => {
    const args = offeringCreateArguments();

    expect(args).toContain("verifiedTelemetry");
    expect(args).toContain("0.01");
    expect(args).toContain("--no-hidden");
    expect(args).toContain("--requirements");
    expect(args).toContain("--deliverable");
  });

  it("builds a job only for an explicitly selected chain", () => {
    const args = clientCreateJobArguments({
      providerAddress: "0x2222222222222222222222222222222222222222",
      requirement: { sensor: "cold-zone-b-temp" },
      chainId: 8453,
    });

    expect(args).toEqual(expect.arrayContaining([
      "client",
      "create-job",
      "--offering-name",
      "verifiedTelemetry",
      "--chain-id",
      "8453",
    ]));
  });

  it("builds a discoverability query for verified specialist intelligence", () => {
    expect(browseArguments({
      query: "verified telemetry intelligence",
      chainIds: [84_532],
      topK: 5,
    })).toEqual([
      "browse",
      "verified telemetry intelligence",
      "--chain-ids",
      "84532",
      "--top-k",
      "5",
    ]);
  });

  it("builds the matching Provider budget and client escrow funding steps", () => {
    expect(providerSetBudgetArguments({
      jobId: 42,
      amountUsdc: 0.03,
      chainId: 8453,
    })).toEqual(
      expect.arrayContaining(["provider", "set-budget", "--amount", "0.03"]),
    );
    expect(clientFundArguments({
      jobId: 42,
      amountUsdc: 0.03,
      chainId: 8453,
    })).toEqual(
      expect.arrayContaining(["client", "fund", "--amount", "0.03"]),
    );
  });

  it("refuses to invent a chain for a pre-graduated agent", () => {
    expect(() => clientCreateJobArguments({
      providerAddress: "0x2222222222222222222222222222222222222222",
      requirement: { sensor: "cold-zone-b-temp" },
      chainId: 0,
    })).toThrow("chain ID must be a positive integer");
  });

  it("only submits deliverables from HTTPS URLs", () => {
    expect(() => providerSubmitArguments({
      jobId: 42,
      deliverableUrl: "http://example.com/result.json",
      chainId: 8453,
    })).toThrow("must use an HTTPS URL");

    expect(providerSubmitArguments({
      jobId: 42,
      deliverableUrl: "https://example.com/result.json",
      chainId: 8453,
    })).toEqual(expect.arrayContaining([
      "provider",
      "submit",
      "--job-id",
      "42",
      "--chain-id",
      "8453",
    ]));
  });

  it("builds completion and auditable job-history commands", () => {
    expect(clientCompleteArguments({
      jobId: 42,
      reason: "Verified telemetry and receipt accepted",
      chainId: 8453,
    })).toEqual(expect.arrayContaining([
      "client",
      "complete",
      "--job-id",
      "42",
      "--reason",
      "Verified telemetry and receipt accepted",
    ]));

    expect(jobHistoryArguments({ jobId: 42, chainId: 8453 })).toEqual([
      "job",
      "history",
      "--job-id",
      "42",
      "--chain-id",
      "8453",
    ]);
  });

  it("reads the non-mutating ACP preflight surfaces", async () => {
    const execute = vi.fn(async (args: string[]) => ({ command: args.join(" ") }));
    const result = await readAcpPreflight(execute);

    expect(execute).toHaveBeenCalledTimes(1);
    expect(execute).toHaveBeenCalledWith([
      "agent",
      "list",
      "--page",
      "1",
      "--page-size",
      "10",
    ]);
    expect(result.environment).toBe("virtuals_pregraduated");
    expect(result.agents).toEqual({
      command: "agent list --page 1 --page-size 10",
    });
    expect(result.safeToFund).toBe(false);
  });
});
