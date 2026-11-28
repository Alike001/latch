import { describe, expect, it } from "vitest";
import { ACP_ABI, ACP_CONTRACT_ADDRESSES } from "@virtuals-protocol/acp-node-v2";
import { matchFundingLog } from "../src/funding-proof.js";

const clientAddress = "0x7788f8bbb016cf1872723fee5ae20fb6478cf186" as const;
const transactionHash = `0x${"a".repeat(64)}` as const;

describe("ACP Base funding proof", () => {
  it("uses the installed SDK's Base contract and indexed JobFunded event", () => {
    const event = ACP_ABI.find((item) => item.type === "event" && item.name === "JobFunded");
    expect(ACP_CONTRACT_ADDRESSES[8453]).toMatch(/^0x[0-9a-fA-F]{40}$/);
    expect(event?.inputs.map((input) => [input.name, input.type, input.indexed])).toEqual([
      ["jobId", "uint256", true],
      ["client", "address", true],
      ["amount", "uint256", false],
    ]);
  });

  it("extracts a real hash only from the matching funded job, client and amount", () => {
    const proof = matchFundingLog({ jobId: "42", clientAddress, amountUusdc: 10_000n }, [
      { args: { jobId: 42n, client: clientAddress, amount: 10_000n }, transactionHash, blockNumber: 123n },
    ]);
    expect(proof.transactionHash).toBe(transactionHash);
    expect(proof.chainId).toBe(8453);
    expect(proof.blockNumber).toBe(123n);
  });

  it("rejects a different amount or missing transaction hash", () => {
    expect(() => matchFundingLog({ jobId: "42", clientAddress, amountUusdc: 10_000n }, [
      { args: { jobId: 42n, client: clientAddress, amount: 20_000n }, transactionHash, blockNumber: 123n },
    ])).toThrow("found 0");
    expect(() => matchFundingLog({ jobId: "42", clientAddress, amountUusdc: 10_000n }, [
      { args: { jobId: 42n, client: clientAddress, amount: 10_000n }, transactionHash: null, blockNumber: 123n },
    ])).toThrow("found 0");
  });
});
