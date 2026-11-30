import { z } from "zod";
import { keccak256, toHex, type Hex } from "viem";

import {
  recoverTaskTelemetryWithSpendAuthority,
  type SpendAuthoritySession,
  type TelemetryAcquirer,
} from "../../../apps/controller/src/index.js";
import {
  AcpTelemetryRequirementSchema,
  buildAcpTelemetryDeliverable,
  LATCH_ACP_OFFERING_NAME,
  toTelemetryRequest,
} from "./contract.js";
import {
  ACP_TESTNET_CHAIN_ID,
  waitFor,
  type AcpConnection,
} from "./testnet-chain.js";

export const ACP_TESTNET_PRICE_UUSDC = 50_000n;

/** Carried in the on-chain job description, so the request itself is public. */
export const AcpJobDescriptionSchema = z.object({
  offering: z.literal(LATCH_ACP_OFFERING_NAME),
  requirement: AcpTelemetryRequirementSchema,
});

/** Deliberate seller faults, used only to show that the buyer rejects them. */
export type SellerFault = "none" | "replay" | "incomplete";

export async function serveJob(input: {
  acp: AcpConnection;
  jobId: bigint;
  /** Only this client is served: test USDC is free, Telegraph balance is not. */
  client: string;
  authority: SpendAuthoritySession;
  plannedPriceUusdc: number;
  acquire: TelemetryAcquirer;
  publish: (jobId: string, text: string) => void;
  claim: (jobId: string) => Promise<void>;
  fault?: SellerFault;
  replayText?: string;
  log?: (message: string) => void;
}): Promise<{ text: string; transactions: Record<string, Hex>; asks: unknown }> {
  const { acp, jobId } = input;
  const log = input.log ?? (() => {});
  const job = await acp.job(jobId);

  if (
    job.provider.toLowerCase() !== acp.address.toLowerCase() ||
    job.client.toLowerCase() !== input.client.toLowerCase() ||
    job.state !== "open"
  ) {
    throw new Error("Job is not an open request from the allowed client");
  }

  const { requirement } = AcpJobDescriptionSchema.parse(
    JSON.parse(job.description),
  );
  const fromBlock = await acp.reader.getBlockNumber();
  const transactions: Record<string, Hex> = {};

  transactions.setBudget = await acp.send(
    await acp.client.setBudget(ACP_TESTNET_CHAIN_ID, {
      jobId: String(jobId),
      amount: ACP_TESTNET_PRICE_UUSDC,
    } as any),
  );
  log(`budget set ${transactions.setBudget}`);

  await waitFor("escrow funding", async () => {
    const current = await acp.job(jobId);
    return current.state === "funded" &&
      current.budget === ACP_TESTNET_PRICE_UUSDC
      ? current
      : null;
  });

  const funded = await waitFor("funding event", () =>
    acp.event("JobFunded", jobId, fromBlock),
  );
  log(`funded ${funded.transactionHash}`);

  // One purchase round per job, even if this process is restarted.
  await input.claim(String(jobId));

  let text: string;
  let asks: unknown = [];

  if (input.fault === "replay") {
    if (!input.replayText) {
      throw new Error("Replay fault needs an earlier deliverable");
    }

    text = input.replayText;
  } else if (input.fault === "incomplete") {
    text = JSON.stringify({ answer: "The water is probably about ten degrees." });
  } else {
    const request = toTelemetryRequest(requirement);
    let reading: unknown;
    const recovery = await recoverTaskTelemetryWithSpendAuthority({
      task: {
        id: `acp-${jobId}`,
        machineId: "latch-acp-seller",
        name: LATCH_ACP_OFFERING_NAME,
        state: "RUNNING",
        requiredTelemetry: [{ sensor: request.sensor, metric: request.metric }],
      },
      request,
      localReading: null,
      authority: input.authority,
      plannedPriceUusdc: input.plannedPriceUusdc,
      context: { now: () => new Date() },
      acquire: async (wanted) => {
        const acquired = await input.acquire(wanted);
        reading = acquired.reading;
        return acquired;
      },
    });
    asks = {
      purchases: recovery.purchases,
      providerDecisions: recovery.providerDecisions,
      errors: recovery.acquisitionErrors,
      spent: recovery.spendState.spentUusdc,
    };

    if (!recovery.finalDecision.accepted) {
      // Nothing trustworthy to sell. The client reclaims escrow after expiry.
      throw new Error(
        `No acceptable intelligence: ${JSON.stringify(asks)}`,
      );
    }

    const purchase = recovery.purchases.at(-1)!;
    text = JSON.stringify(
      buildAcpTelemetryDeliverable({
        requirement,
        job: {
          jobId: String(jobId),
          chainId: ACP_TESTNET_CHAIN_ID,
          providerAddress: acp.address,
          budgetUsdc: Number(ACP_TESTNET_PRICE_UUSDC) / 1_000_000,
          status: "funded",
          fundingTxHash: funded.transactionHash,
          environment: "virtuals_base_sepolia",
        },
        evidence: {
          request,
          reading,
          decision: recovery.finalDecision,
          purchase,
        },
      }),
      null,
      2,
    );
  }

  input.publish(String(jobId), text);
  transactions.submit = await acp.send(
    await acp.client.submit(ACP_TESTNET_CHAIN_ID, {
      jobId: String(jobId),
      deliverable: text,
    } as any),
  );
  log(`submitted ${transactions.submit} hash ${keccak256(toHex(text))}`);
  return { text, transactions, asks };
}
