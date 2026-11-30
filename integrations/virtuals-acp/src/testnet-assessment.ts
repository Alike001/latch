import { keccak256, toHex } from "viem";

import { evaluateTelemetry } from "../../../packages/core/src/index.js";
import {
  AcpTelemetryDeliverableSchema,
  toTelemetryRequest,
  type AcpTelemetryRequirement,
} from "./contract.js";

export interface AssessmentInput {
  text: string;
  onchainHash: string;
  requirement: AcpTelemetryRequirement;
  jobId: string;
  chainId: number;
  seller: string;
  fundingTxHash: string;
  fundedAt: Date;
  now: Date;
  /** Reads a purchased signal from Telegraph's node, not from the seller. */
  fetchSignal: (signalId: string) => Promise<any>;
}

export interface Assessment {
  verdict: "correct" | "incorrect" | "incomplete";
  reason: string;
}

const BLOCK_TIME_TOLERANCE_MS = 5_000;

/**
 * Buyer-side evaluation. Trusts the chain and Telegraph's node, and nothing the
 * seller says. "incomplete" means evidence is missing; "incorrect" means the
 * evidence contradicts the job.
 */
export async function assessDeliverable(
  input: AssessmentInput,
): Promise<Assessment> {
  const incorrect = (reason: string): Assessment => ({ verdict: "incorrect", reason });

  if (keccak256(toHex(input.text)) !== input.onchainHash.toLowerCase()) {
    return incorrect("delivered file differs from the hash submitted on-chain");
  }

  let json: unknown;

  try {
    json = JSON.parse(input.text);
  } catch {
    return { verdict: "incomplete", reason: "deliverable is not JSON" };
  }

  const parsed = AcpTelemetryDeliverableSchema.safeParse(json);

  if (!parsed.success) {
    const issue = parsed.error.issues[0];
    return {
      verdict: "incomplete",
      reason: `missing or invalid ${issue?.path.join(".") || "deliverable"}`,
    };
  }

  const { acp, requirement, result, telegraph } = parsed.data;

  if (acp.jobId !== input.jobId || acp.chainId !== input.chainId) {
    return incorrect("deliverable belongs to another job");
  }

  if (
    acp.providerAddress.toLowerCase() !== input.seller.toLowerCase() ||
    acp.fundingTxHash.toLowerCase() !== input.fundingTxHash.toLowerCase()
  ) {
    return incorrect("deliverable names another seller or funding transaction");
  }

  if (JSON.stringify(requirement) !== JSON.stringify(input.requirement)) {
    return incorrect("deliverable answers a different requirement");
  }

  const gate = evaluateTelemetry(toTelemetryRequest(requirement), result.reading, {
    now: input.now,
    canRetry: false,
  });

  if (!gate.accepted) {
    return incorrect(
      `reading fails the buyer's Evidence Gate: ${gate.checks
        .filter((check) => !check.ok)
        .map((check) => check.reason)
        .join(", ")}`,
    );
  }

  const signal = await input.fetchSignal(telegraph.signalId);
  const stored = signal?.payload;
  const raw = stored?.response;

  if (signal?.signal_hash !== telegraph.signalId || signal?.verification?.verified !== true) {
    return { verdict: "incomplete", reason: "Telegraph has no verified record of the claimed signal" };
  }

  if (
    stored.intent_id !== telegraph.intent ||
    String(stored.subnet_id) !== telegraph.providerId ||
    signal.result?.status !== "success"
  ) {
    return incorrect("Telegraph's record names another Intent, Provider or outcome");
  }

  if (
    !String(stored.request).includes(JSON.stringify(requirement.sensor)) ||
    !String(stored.request).includes(JSON.stringify(requirement.metric))
  ) {
    return incorrect("the purchased signal answered a different question");
  }

  if (
    raw?.value !== result.reading.value ||
    raw?.unit !== result.reading.unit ||
    new Date(raw?.observed_at).getTime() !==
      new Date(result.reading.observedAt).getTime()
  ) {
    return incorrect("delivered reading differs from the answer Telegraph recorded");
  }

  if (
    new Date(stored.timestamp).getTime() <
    input.fundedAt.getTime() - BLOCK_TIME_TOLERANCE_MS
  ) {
    return incorrect("intelligence was bought before this job was funded");
  }

  return {
    verdict: "correct",
    reason: "reading, purchase, requirement and on-chain hash all verified",
  };
}
