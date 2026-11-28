import type { JobRoomEntry, JobSession } from "@virtuals-protocol/acp-node-v2";
import { homedir } from "node:os";
import { join } from "node:path";
import { base } from "viem/chains";

import { AcpTelemetryRequirementSchema, LATCH_ACP_OFFERING_NAME } from "../integrations/virtuals-acp/src/contract.js";
import { verifyAcpTelemetryDeliverable } from "../integrations/virtuals-acp/src/deliverable-verifier.js";
import { findBaseFundingProof } from "../integrations/virtuals-acp/src/funding-proof.js";
import { createJobJournal } from "../integrations/virtuals-acp/src/job-journal.js";
import { ACP_BASE_CHAIN_ID, BUYER_ADDRESS, BUYER_WALLET_ID, SELLER_ADDRESS, readPrivateFile, requireLiveJobAuthority, validatePrivyP256Key } from "../integrations/virtuals-acp/src/runtime-config.js";

async function main(): Promise<void> {
requireLiveJobAuthority();

const signerPrivateKey = validatePrivyP256Key(await readPrivateFile("LATCH_ACP_BUYER_SIGNER_FILE"));
const { AcpAgent, PrivyAlchemyEvmProviderAdapter } = await import("@virtuals-protocol/acp-node-v2");
const buyer = await AcpAgent.create({
  evmProvider: await PrivyAlchemyEvmProviderAdapter.create({
    walletAddress: BUYER_ADDRESS,
    walletId: BUYER_WALLET_ID,
    signerPrivateKey,
    chains: [base],
  }),
});
const fundingJournal = createJobJournal(join(homedir(), ".local", "share", "latch", "acp-buyer-jobs"));

const requirement = AcpTelemetryRequirementSchema.parse({
  sensor: "cold-zone-b-temp",
  metric: "temperature",
  accepted_units: ["C"],
  max_age_seconds: 120,
  plausible_min: -35,
  plausible_max: 10,
  require_integrity: false,
});

async function assess(session: JobSession, url: string): Promise<void> {
  if (session.chainId !== ACP_BASE_CHAIN_ID || session.status !== "submitted") {
    throw new Error("ACP buyer received submission on wrong chain or job state");
  }
  const job = await session.fetchJob();
  if (job.providerAddress.toLowerCase() !== SELLER_ADDRESS ||
      job.clientAddress.toLowerCase() !== BUYER_ADDRESS ||
      job.evaluatorAddress.toLowerCase() !== BUYER_ADDRESS ||
      job.description !== LATCH_ACP_OFFERING_NAME ||
      job.budget.rawAmount !== 10_000n) {
    throw new Error("ACP submitted job does not match the buyer agreement");
  }

  const parsedUrl = new URL(url);
  if (parsedUrl.protocol !== "https:" || parsedUrl.hostname !== "gist.githubusercontent.com") {
    throw new Error("ACP deliverable URL is outside the approved HTTPS publisher");
  }
  const response = await fetch(parsedUrl, { signal: AbortSignal.timeout(20_000) });
  if (!response.ok) throw new Error(`ACP deliverable download failed: HTTP ${response.status}`);
  const result: unknown = await response.json();
  const proof = await findBaseFundingProof({
    jobId: session.jobId,
    clientAddress: BUYER_ADDRESS,
    amountUusdc: 10_000n,
    rpcUrl: process.env.LATCH_ACP_BASE_RPC_URL,
  });
  verifyAcpTelemetryDeliverable({
    deliverable: result,
    requirement,
    jobId: session.jobId,
    sellerAddress: SELLER_ADDRESS,
    fundingTxHash: proof.transactionHash,
  });
  await session.complete("Buyer independently verified Base funding, Telegraph receipt fields, and telemetry Evidence Gate");
  console.log(`ACP buyer completed verified job ${session.jobId}`);
}

buyer.on("entry", async (session: JobSession, entry: JobRoomEntry) => {
  try {
    if (entry.kind === "system" && entry.event.type === "budget.set" &&
        session.status === "budget_set") {
      const job = await session.fetchJob();
      const requestEntry = session.entries.find((candidate) =>
        candidate.kind === "message" && candidate.contentType === "requirement"
      );
      if (!requestEntry || requestEntry.kind !== "message" ||
          JSON.stringify(AcpTelemetryRequirementSchema.parse(JSON.parse(requestEntry.content))) !== JSON.stringify(requirement)) {
        throw new Error("ACP requirement differs from the approved telemetry request");
      }
      if (session.chainId !== ACP_BASE_CHAIN_ID ||
          job.providerAddress.toLowerCase() !== SELLER_ADDRESS ||
          job.clientAddress.toLowerCase() !== BUYER_ADDRESS ||
          job.evaluatorAddress.toLowerCase() !== BUYER_ADDRESS ||
          job.description !== LATCH_ACP_OFFERING_NAME ||
          job.budget.rawAmount !== 10_000n ||
          entry.event.amount !== 0.01) {
        throw new Error("ACP seller budget differs from the approved $0.01 job");
      }
      // Stop repeated budget events from authorizing a second Base transfer.
      await fundingJournal.claim(session.chainId, session.jobId);
      await session.fund();
      console.log(`ACP buyer funded job ${session.jobId} for $0.01 on Base`);
    }
    if (entry.kind === "system" && entry.event.type === "job.submitted") {
      await assess(session, entry.event.deliverable);
    }
  } catch (error) {
    console.error(`ACP buyer halted job ${session.jobId}: ${error instanceof Error ? error.message : "unknown error"}`);
  }
});

await buyer.start();
for (const session of buyer.sessions) {
  if (session.roles.includes("evaluator") && session.status === "submitted") {
    const submitted = [...session.entries].reverse().find((entry) =>
      entry.kind === "system" && entry.event.type === "job.submitted"
    );
    if (submitted?.kind === "system" && submitted.event.type === "job.submitted") {
      void assess(session, submitted.event.deliverable).catch((error: unknown) => {
        console.error(`ACP buyer resume halted job ${session.jobId}: ${error instanceof Error ? error.message : "unknown error"}`);
      });
    }
  }
}
if (process.argv.includes("--create")) {
  if (buyer.sessions.some((session) => session.roles.includes("client") &&
      !["completed", "rejected", "expired"].includes(session.status))) {
    throw new Error("An ACP buyer job is already in flight; inspect it before creating another");
  }
  const seller = await buyer.getAgentByWalletAddress(SELLER_ADDRESS);
  const offering = seller?.offerings.find((candidate) => candidate.name === LATCH_ACP_OFFERING_NAME);
  if (!offering || offering.priceType !== "fixed" || offering.priceValue !== 0.01 ||
      offering.requiredFunds || offering.isHidden) {
    throw new Error("The registered seller offering differs from the approved $0.01 terms");
  }
  const jobId = await buyer.createJobFromOffering(
    ACP_BASE_CHAIN_ID, offering, SELLER_ADDRESS, requirement,
    { evaluatorAddress: BUYER_ADDRESS },
  );
  console.log(`ACP buyer created self-evaluated job ${String(jobId)} on Base`);
}
console.log("Latch ACP buyer listening on Base 8453");
}

void main().catch((error: unknown) => {
  console.error(`ACP buyer startup failed: ${error instanceof Error ? error.message : "unknown error"}`);
  process.exitCode = 1;
});
