import { evaluateTelemetry } from "../../../packages/core/src/index.js";
import {
  AcpTelemetryDeliverableSchema,
  AcpTelemetryRequirementSchema,
  toTelemetryRequest,
  type AcpTelemetryDeliverable,
} from "./contract.js";

/** Buyer-side assessment of the delivered evidence, independent of seller code. */
export function verifyAcpTelemetryDeliverable(input: {
  deliverable: unknown;
  requirement: unknown;
  jobId: string;
  sellerAddress: string;
  fundingTxHash: string;
  assessedAt?: Date;
}): AcpTelemetryDeliverable {
  const delivered = AcpTelemetryDeliverableSchema.parse(input.deliverable);
  const requirement = AcpTelemetryRequirementSchema.parse(input.requirement);

  if (JSON.stringify(delivered.requirement) !== JSON.stringify(requirement)) {
    throw new Error("ACP deliverable requirement does not match the purchased job");
  }
  if (delivered.acp.jobId !== input.jobId || delivered.acp.chainId !== 8453) {
    throw new Error("ACP deliverable refers to another job or chain");
  }
  if (delivered.acp.providerAddress.toLowerCase() !== input.sellerAddress.toLowerCase()) {
    throw new Error("ACP deliverable names another seller");
  }
  if (delivered.acp.fundingTxHash.toLowerCase() !== input.fundingTxHash.toLowerCase()) {
    throw new Error("ACP deliverable funding transaction does not match Base");
  }
  if (delivered.telegraph.priceUusdc !== 10_000 ||
      delivered.telegraph.providerId !== "7317701" ||
      delivered.telegraph.paymentRail !== "escrow") {
    throw new Error("ACP deliverable did not use the pinned paid Telegraph Provider");
  }

  const request = toTelemetryRequest(requirement);
  const replay = evaluateTelemetry(request, delivered.result.reading, {
    now: delivered.generatedAt,
    canRetry: false,
  });
  if (!replay.accepted || replay.action !== "CONTINUE") {
    throw new Error("ACP delivered reading fails the buyer Evidence Gate");
  }
  const current = evaluateTelemetry(request, delivered.result.reading, {
    now: input.assessedAt ?? new Date(),
    canRetry: false,
  });
  if (!current.accepted || current.action !== "CONTINUE") {
    throw new Error("ACP delivered reading is no longer usable at buyer assessment");
  }

  return delivered;
}
