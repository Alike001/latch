import { z } from "zod";

import {
  EvidenceDecisionSchema,
  TelegraphPurchaseRecordSchema,
  TelemetryReadingSchema,
  TelemetryRequestSchema,
  evaluateTelemetry,
  type TelemetryRequest,
} from "../../../packages/core/src/index.js";

export const LATCH_ACP_OFFERING_NAME = "verifiedTelemetry";
export const LATCH_ACP_SCHEMA_VERSION = "latch.virtuals.telemetry.v1";

export const AcpTelemetryRequirementSchema = z.object({
  sensor: z.string().min(1),
  metric: z.string().min(1),
  accepted_units: z.array(z.string().min(1)).min(1),
  max_age_seconds: z.number().int().positive().max(86_400),
  plausible_min: z.number().finite(),
  plausible_max: z.number().finite(),
  require_integrity: z.boolean().default(false),
}).refine(
  (requirement) => requirement.plausible_min <= requirement.plausible_max,
  "plausible_min must be <= plausible_max",
);

export type AcpTelemetryRequirement = z.infer<
  typeof AcpTelemetryRequirementSchema
>;

export const AcpJobContextSchema = z.object({
  jobId: z.union([z.string().min(1), z.number().int().nonnegative()]),
  chainId: z.number().int().positive(),
  providerAddress: z.string().regex(/^0x[0-9a-fA-F]{40}$/),
  budgetUsdc: z.number().positive(),
  status: z.literal("funded"),
  fundingTxHash: z.string().regex(/^0x[0-9a-fA-F]{64}$/),
  environment: z.enum(["virtuals_pregraduated", "virtuals_base_sepolia"]),
});

export const TelegraphAcquisitionEvidenceSchema = z.object({
  request: TelemetryRequestSchema,
  reading: TelemetryReadingSchema,
  decision: EvidenceDecisionSchema,
  purchase: TelegraphPurchaseRecordSchema,
});

export const AcpTelemetryDeliverableSchema = z.object({
  schemaVersion: z.literal(LATCH_ACP_SCHEMA_VERSION),
  kind: z.literal("verified_telegraph_telemetry"),
  generatedAt: z.string().datetime({ offset: true }),
  acp: z.object({
    jobId: z.string().min(1),
    chainId: z.number().int().positive(),
    providerAddress: z.string().regex(/^0x[0-9a-fA-F]{40}$/),
    environment: z.enum(["virtuals_pregraduated", "virtuals_base_sepolia"]),
    budgetUsdc: z.number().positive(),
    fundingTxHash: z.string().regex(/^0x[0-9a-fA-F]{64}$/),
  }),
  requirement: AcpTelemetryRequirementSchema,
  result: z.object({
    reading: TelemetryReadingSchema,
    decision: EvidenceDecisionSchema,
  }),
  telegraph: z.object({
    network: z.literal("ethereum_sepolia"),
    intent: z.literal("SENSOR_TELEMETRY_VERIFY_GENERAL"),
    providerId: z.string().min(1),
    providerSlug: z.string().min(1).optional(),
    signalId: z.string().min(1),
    paymentRail: z.enum(["escrow", "x402"]),
    receiptHash: z.string().min(1),
    priceUusdc: z.number().int().positive(),
    latencyMs: z.number().int().nonnegative(),
    purchasedAt: z.string().datetime({ offset: true }),
  }),
  economics: z.object({
    acpJobValueUsdc: z.number(),
    telegraphCostUsdc: z.number(),
    projectedGrossMarginUsdc: z.number(),
  }),
});

export type AcpTelemetryDeliverable = z.infer<
  typeof AcpTelemetryDeliverableSchema
>;

export function toTelemetryRequest(
  requirementInput: unknown,
): TelemetryRequest {
  const requirement = AcpTelemetryRequirementSchema.parse(requirementInput);

  return TelemetryRequestSchema.parse({
    sensor: requirement.sensor,
    metric: requirement.metric,
    acceptedUnits: requirement.accepted_units,
    maxAgeSeconds: requirement.max_age_seconds,
    plausibleRange: {
      min: requirement.plausible_min,
      max: requirement.plausible_max,
    },
    requireIntegrity: requirement.require_integrity,
  });
}

function paymentReceiptHash(receiptInput: unknown): string | null {
  if (typeof receiptInput !== "object" || receiptInput === null) {
    return null;
  }

  const receipt = receiptInput as Record<string, unknown>;
  const value = receipt.receipt_hash ?? receipt.receiptHash ?? receipt.tx_hash;

  return typeof value === "string" && value.length > 0 ? value : null;
}

export function buildAcpTelemetryDeliverable(input: {
  requirement: unknown;
  job: unknown;
  evidence: unknown;
  generatedAt?: string;
}): AcpTelemetryDeliverable {
  const requirement = AcpTelemetryRequirementSchema.parse(input.requirement);
  const job = AcpJobContextSchema.parse(input.job);
  const evidence = TelegraphAcquisitionEvidenceSchema.parse(input.evidence);
  const expectedRequest = toTelemetryRequest(requirement);

  if (evidence.purchase.intent !== "SENSOR_TELEMETRY_VERIFY_GENERAL") {
    throw new Error("ACP deliverable requires the canonical telemetry Intent");
  }

  if (!evidence.purchase.providerId || !evidence.purchase.signalId) {
    throw new Error("ACP deliverable requires Telegraph Provider and signal IDs");
  }

  if (!evidence.purchase.paymentRail) {
    throw new Error("ACP deliverable requires the Telegraph payment rail");
  }

  if (evidence.purchase.priceUusdc <= 0) {
    throw new Error("ACP deliverable requires a positive Telegraph payment");
  }

  const receiptHash = paymentReceiptHash(evidence.purchase.paymentReceipt);

  if (!receiptHash) {
    throw new Error("ACP deliverable requires a Telegraph payment receipt");
  }

  if (JSON.stringify(evidence.request) !== JSON.stringify(expectedRequest)) {
    throw new Error("ACP requirement does not match the Telegraph request");
  }

  if (!evidence.decision.accepted || evidence.decision.action !== "CONTINUE") {
    throw new Error("ACP success deliverable requires an accepted CONTINUE decision");
  }

  const replayed = evaluateTelemetry(expectedRequest, evidence.reading, {
    now: evidence.purchase.purchasedAt,
    canRetry: false,
  });

  if (!replayed.accepted) {
    throw new Error("ACP deliverable failed independent Evidence Gate replay");
  }

  const generatedAt = input.generatedAt ?? new Date().toISOString();
  const telegraphCostUsdc = evidence.purchase.priceUusdc / 1_000_000;
  const grossMarginUsdc = Number(
    (job.budgetUsdc - telegraphCostUsdc).toFixed(6),
  );

  return AcpTelemetryDeliverableSchema.parse({
    schemaVersion: LATCH_ACP_SCHEMA_VERSION,
    kind: "verified_telegraph_telemetry",
    generatedAt,
    acp: {
      jobId: String(job.jobId),
      chainId: job.chainId,
      providerAddress: job.providerAddress,
      environment: job.environment,
      budgetUsdc: job.budgetUsdc,
      fundingTxHash: job.fundingTxHash,
    },
    requirement,
    result: {
      reading: evidence.reading,
      decision: evidence.decision,
    },
    telegraph: {
      network: "ethereum_sepolia",
      intent: "SENSOR_TELEMETRY_VERIFY_GENERAL",
      providerId: evidence.purchase.providerId,
      providerSlug: evidence.purchase.providerSlug,
      signalId: evidence.purchase.signalId,
      paymentRail: evidence.purchase.paymentRail,
      receiptHash,
      priceUusdc: evidence.purchase.priceUusdc,
      latencyMs: evidence.purchase.latencyMs,
      purchasedAt: evidence.purchase.purchasedAt,
    },
    economics: {
      acpJobValueUsdc: job.budgetUsdc,
      telegraphCostUsdc,
      projectedGrossMarginUsdc: grossMarginUsdc,
    },
  });
}

export const ACP_REQUIREMENT_JSON_SCHEMA = JSON.stringify({
  type: "object",
  additionalProperties: false,
  properties: {
    sensor: { type: "string", minLength: 1 },
    metric: { type: "string", minLength: 1 },
    accepted_units: {
      type: "array",
      minItems: 1,
      items: { type: "string", minLength: 1 },
    },
    max_age_seconds: { type: "integer", minimum: 1, maximum: 86_400 },
    plausible_min: { type: "number" },
    plausible_max: { type: "number" },
    require_integrity: { type: "boolean" },
  },
  required: [
    "sensor",
    "metric",
    "accepted_units",
    "max_age_seconds",
    "plausible_min",
    "plausible_max",
  ],
});

export const ACP_DELIVERABLE_JSON_SCHEMA = JSON.stringify({
  type: "object",
  required: [
    "schemaVersion",
    "kind",
    "acp",
    "result",
    "telegraph",
    "economics",
  ],
  properties: {
    schemaVersion: { const: LATCH_ACP_SCHEMA_VERSION },
    kind: { const: "verified_telegraph_telemetry" },
    acp: { type: "object" },
    result: { type: "object" },
    telegraph: { type: "object" },
    economics: { type: "object" },
  },
});
