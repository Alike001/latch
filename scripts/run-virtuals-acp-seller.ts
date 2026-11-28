import type { JobRoomEntry, JobSession } from "@virtuals-protocol/acp-node-v2";
import { base } from "viem/chains";

import { createPinnedTelegraphEscrowAcquirer, loadLocalTelegraphSigner } from "../apps/controller/src/telegraph-escrow.js";
import { AcpTelemetryRequirementSchema, LATCH_ACP_OFFERING_NAME } from "../integrations/virtuals-acp/src/contract.js";
import { executeFundedTelemetryJob } from "../integrations/virtuals-acp/src/funded-job.js";
import { findBaseFundingProof } from "../integrations/virtuals-acp/src/funding-proof.js";
import { createGistPublisher, loadGitHubGistToken } from "../integrations/virtuals-acp/src/gist-publisher.js";
import { createJobJournal } from "../integrations/virtuals-acp/src/job-journal.js";
import { ACP_BASE_CHAIN_ID, BUYER_ADDRESS, SELLER_ADDRESS, SELLER_WALLET_ID, readPrivateFile, requireLiveJobAuthority, validatePrivyP256Key } from "../integrations/virtuals-acp/src/runtime-config.js";

async function main(): Promise<void> {
requireLiveJobAuthority();

const signerPrivateKey = validatePrivyP256Key(await readPrivateFile("LATCH_ACP_SELLER_SIGNER_FILE"));
const gistToken = process.env.LATCH_ACP_GIST_TOKEN_FILE
  ? await readPrivateFile("LATCH_ACP_GIST_TOKEN_FILE")
  : await loadGitHubGistToken();
const { AcpAgent, AssetToken, PrivyAlchemyEvmProviderAdapter } = await import("@virtuals-protocol/acp-node-v2");
const seller = await AcpAgent.create({
  evmProvider: await PrivyAlchemyEvmProviderAdapter.create({
    walletAddress: SELLER_ADDRESS,
    walletId: SELLER_WALLET_ID,
    signerPrivateKey,
    chains: [base],
  }),
});
const journal = createJobJournal();
const acquire = createPinnedTelegraphEscrowAcquirer({
  signer: loadLocalTelegraphSigner(),
  maxPriceUusdc: 10_000,
});
const publish = createGistPublisher({ token: gistToken });

function requirementFor(session: JobSession): unknown {
  const message = [...session.entries].reverse().find((entry) =>
    entry.kind === "message" && entry.contentType === "requirement"
  );
  if (!message || message.kind !== "message") {
    throw new Error("Funded ACP job has no requirement message");
  }
  return AcpTelemetryRequirementSchema.parse(JSON.parse(message.content));
}

function assertCapability(input: unknown): void {
  const requirement = AcpTelemetryRequirementSchema.parse(input);
  if (requirement.sensor !== "cold-zone-b-temp" ||
      requirement.metric !== "temperature" || requirement.require_integrity) {
    throw new Error("ACP request exceeds seller telemetry capability");
  }
}

async function verifiedFunding(session: JobSession) {
  if (session.chainId !== ACP_BASE_CHAIN_ID || !/^[0-9]+$/.test(session.jobId)) {
    throw new Error("ACP seller only supports Base numeric jobs");
  }
  const job = await session.fetchJob();
  if (session.status !== "funded" ||
      job.providerAddress.toLowerCase() !== SELLER_ADDRESS ||
      job.clientAddress.toLowerCase() !== BUYER_ADDRESS ||
      job.evaluatorAddress.toLowerCase() !== BUYER_ADDRESS ||
      job.description !== LATCH_ACP_OFFERING_NAME ||
      job.budget.rawAmount !== 10_000n) {
    throw new Error("ACP job funding, provider, offering or amount does not match");
  }

  // The SDK's chat event omits txHash. Search the Base contract for the
  // authenticated JobFunded event before spending Telegraph test USDC.
  for (let attempt = 0; attempt < 4; attempt++) {
    try {
      const proof = await findBaseFundingProof({
        jobId: session.jobId,
        clientAddress: job.clientAddress as `0x${string}`,
        amountUusdc: 10_000n,
        rpcUrl: process.env.LATCH_ACP_BASE_RPC_URL,
      });
      return { job, proof };
    } catch (error) {
      if (attempt === 3) throw error;
      await new Promise((resolve) => setTimeout(resolve, 2_000));
    }
  }
  throw new Error("ACP funding event was not found");
}

async function fulfill(session: JobSession): Promise<void> {
  const submitted = await journal.read(session.chainId, session.jobId, "submitted");
  if (submitted) return;

  const { job, proof } = await verifiedFunding(session);
  const requirement = requirementFor(session);
  assertCapability(requirement);
  const published = await journal.read(session.chainId, session.jobId, "published") as { url?: string } | null;
  let url: string;

  if (published?.url) {
    url = published.url;
  } else {
    if (await journal.read(session.chainId, session.jobId, "claimed")) {
      throw new Error("ACP acquisition outcome is uncertain; inspect journal before resuming");
    }
    const result = await executeFundedTelemetryJob({
      requirement,
      job: {
        jobId: session.jobId,
        chainId: session.chainId,
        providerAddress: job.providerAddress,
        budgetUsdc: job.budget.amount,
        status: "funded",
        fundingTxHash: proof.transactionHash,
        environment: "virtuals_pregraduated",
      },
    }, { acquire, publish, journal });
    url = result.url;
  }

  await session.submit(url);
  await journal.record(session.chainId, session.jobId, "submitted", {
    url,
    submittedAt: new Date().toISOString(),
  });
  console.log(`ACP seller submitted funded job ${session.jobId}`);
}

seller.on("entry", async (session: JobSession, entry: JobRoomEntry) => {
  try {
    if (entry.kind === "message" && entry.contentType === "requirement" &&
        session.status === "open") {
      const job = await session.fetchJob();
      if (job.description !== LATCH_ACP_OFFERING_NAME ||
          job.providerAddress.toLowerCase() !== SELLER_ADDRESS ||
          job.clientAddress.toLowerCase() !== BUYER_ADDRESS) return;
      assertCapability(JSON.parse(entry.content));
      await session.setBudget(AssetToken.usdc(0.01, ACP_BASE_CHAIN_ID));
    }
    if (entry.kind === "system" && entry.event.type === "job.funded") {
      await fulfill(session);
    }
  } catch (error) {
    console.error(`ACP seller halted job ${session.jobId}: ${error instanceof Error ? error.message : "unknown error"}`);
  }
});

await seller.start();
for (const session of seller.sessions) {
  if (session.roles.includes("provider") && session.status === "funded") {
    void fulfill(session).catch((error: unknown) => {
      console.error(`ACP seller resume halted job ${session.jobId}: ${error instanceof Error ? error.message : "unknown error"}`);
    });
  }
}
console.log("Latch ACP seller listening on Base 8453 for funded verifiedTelemetry jobs");
}

void main().catch((error: unknown) => {
  console.error(`ACP seller startup failed: ${error instanceof Error ? error.message : "unknown error"}`);
  process.exitCode = 1;
});
