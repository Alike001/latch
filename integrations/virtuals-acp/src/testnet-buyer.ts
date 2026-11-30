import type { Address, Hex } from "viem";

import {
  AcpTelemetryRequirementSchema,
  LATCH_ACP_OFFERING_NAME,
  type AcpTelemetryRequirement,
} from "./contract.js";
import { assessDeliverable, type Assessment } from "./testnet-assessment.js";
import {
  ACP_TESTNET_CHAIN_ID,
  ACP_TESTNET_CONTRACT,
  ACP_TESTNET_USDC,
  waitFor,
  type AcpConnection,
} from "./testnet-chain.js";

export async function buyJob(input: {
  acp: AcpConnection;
  seller: Address;
  priceUusdc: bigint;
  requirement: unknown;
  fetchDeliverable: (jobId: string) => Promise<string>;
  fetchSignal: (signalId: string) => Promise<unknown>;
  log?: (message: string) => void;
}) {
  const { acp, seller, priceUusdc } = input;
  const log = input.log ?? (() => {});
  const requirement: AcpTelemetryRequirement =
    AcpTelemetryRequirementSchema.parse(input.requirement);
  const fromBlock = await acp.reader.getBlockNumber();
  const transactions: Record<string, Hex> = {};

  if ((await acp.usdc(acp.address)) < priceUusdc) {
    transactions.mintTestUsdc = await acp.mintTestUsdc(1_000_000n);
  }

  const balances = async () => ({
    buyer: String(await acp.usdc(acp.address)),
    seller: String(await acp.usdc(seller)),
  });
  const before = await balances();

  transactions.createJob = await acp.send(
    await acp.client.createJob(ACP_TESTNET_CHAIN_ID, {
      providerAddress: seller,
      evaluatorAddress: acp.address,
      expiredAt: Math.floor(Date.now() / 1000) + 3_600,
      description: JSON.stringify({
        offering: LATCH_ACP_OFFERING_NAME,
        requirement,
      }),
    } as any),
  );
  const found = await acp.client.getJobIdFromTxHash(
    ACP_TESTNET_CHAIN_ID,
    transactions.createJob,
    {} as any,
  );

  if (found === null || found === undefined) {
    throw new Error("ACP job ID was not found in the creation receipt");
  }

  const jobId = BigInt(found);
  log(`created ACP job ${jobId} ${transactions.createJob}`);

  // Never pay more than the advertised price, whatever the seller asks.
  await waitFor("seller budget", async () => {
    const job = await acp.job(jobId);

    if (job.budget === 0n) {
      return null;
    }

    return job;
  }).then((job) => {
    if (job.budget !== priceUusdc) {
      throw new Error("Seller asked for a different price than advertised");
    }
  });

  transactions.approve = await acp.send(
    await acp.client.approveAllowance(ACP_TESTNET_CHAIN_ID, {
      tokenAddress: ACP_TESTNET_USDC,
      spenderAddress: ACP_TESTNET_CONTRACT,
      amount: priceUusdc,
    } as any),
  );
  transactions.fund = await acp.send(
    await acp.client.fund(ACP_TESTNET_CHAIN_ID, {
      jobId: String(jobId),
      expectedBudget: priceUusdc,
    } as any),
  );
  log(`funded escrow ${transactions.fund}`);

  await waitFor("seller delivery", async () =>
    (await acp.job(jobId)).state === "submitted" ? true : null,
  );

  const submitted = await waitFor("submission event", () =>
    acp.event("JobSubmitted", jobId, fromBlock),
  );
  const fundedReceipt = await acp.reader.getTransactionReceipt({
    hash: transactions.fund,
  });
  const fundedBlock = await acp.reader.getBlock({
    blockNumber: fundedReceipt.blockNumber,
  });
  const text = await input.fetchDeliverable(String(jobId));
  let signal: unknown = null;
  const assessment: Assessment = await assessDeliverable({
    text,
    onchainHash: submitted.args.deliverable,
    requirement,
    jobId: String(jobId),
    chainId: ACP_TESTNET_CHAIN_ID,
    seller,
    fundingTxHash: transactions.fund,
    fundedAt: new Date(Number(fundedBlock.timestamp) * 1000),
    now: new Date(),
    fetchSignal: async (id) => (signal = await input.fetchSignal(id)),
  });
  log(`assessed ${assessment.verdict}: ${assessment.reason}`);

  const action = assessment.verdict === "correct" ? "complete" : "reject";
  transactions[action] = await acp.send(
    await acp.client[action](ACP_TESTNET_CHAIN_ID, {
      jobId: String(jobId),
      reason: assessment.reason.slice(0, 31),
    } as any),
  );

  return {
    jobId: String(jobId),
    chainId: ACP_TESTNET_CHAIN_ID,
    contract: ACP_TESTNET_CONTRACT,
    buyer: acp.address,
    seller,
    priceUusdc: String(priceUusdc),
    requirement,
    assessment,
    finalState: await waitFor("final job state", async () => {
      const { state } = await acp.job(jobId);
      return state === "completed" || state === "rejected" ? state : null;
    }),
    onchainDeliverableHash: submitted.args.deliverable as Hex,
    transactions: { ...transactions, submit: submitted.transactionHash as Hex },
    balancesUusdc: { before, after: await balances() },
    telegraphSignal: signal,
  };
}
