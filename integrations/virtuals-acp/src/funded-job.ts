import {
  evaluateTelemetry,
  TelegraphPurchaseRecordSchema,
  TelemetryReadingSchema,
  type TelegraphPurchaseRecord,
  type TelemetryReading,
  type TelemetryRequest,
} from "../../../packages/core/src/index.js";

import {
  AcpJobContextSchema,
  AcpTelemetryRequirementSchema,
  buildAcpTelemetryDeliverable,
  toTelemetryRequest,
  type AcpTelemetryDeliverable,
} from "./contract.js";
import type { JobJournal } from "./job-journal.js";

export interface FundedTelemetryJobDependencies {
  journal: JobJournal;
  acquire(request: TelemetryRequest): Promise<{
    reading: unknown;
    purchase?: TelegraphPurchaseRecord;
  }>;
  publish(deliverable: AcpTelemetryDeliverable): Promise<string>;
  now?: () => Date;
}

/**
 * Execute one already-funded ACP telemetry job. The caller owns ACP event
 * handling and must not replay a job after an uncertain paid acquisition.
 */
export async function executeFundedTelemetryJob(
  input: { requirement: unknown; job: unknown },
  dependencies: FundedTelemetryJobDependencies,
): Promise<{ deliverable: AcpTelemetryDeliverable; url: string }> {
  const job = AcpJobContextSchema.parse(input.job);
  const requirement = AcpTelemetryRequirementSchema.parse(input.requirement);

  if (
    requirement.sensor !== "cold-zone-b-temp" ||
    requirement.metric !== "temperature"
  ) {
    throw new Error("ACP telemetry request is outside the seller capability");
  }

  // The canonical Telegraph result omits the Provider's private signature.
  // Refuse impossible integrity promises before any paid request.
  if (requirement.require_integrity) {
    throw new Error("ACP requested integrity evidence unavailable in Telegraph result");
  }

  if (job.budgetUsdc < 0.01) {
    throw new Error("ACP funded budget is below the Telegraph purchase ceiling");
  }

  const request = toTelemetryRequest(requirement);
  await dependencies.journal.claim(job.chainId, String(job.jobId));
  const acquired = await dependencies.acquire(request);
  await dependencies.journal.record(job.chainId, String(job.jobId), "paid", acquired);
  const purchase = TelegraphPurchaseRecordSchema.parse(acquired.purchase);
  const reading: TelemetryReading = TelemetryReadingSchema.parse(acquired.reading);
  const decision = evaluateTelemetry(request, reading, {
    now: dependencies.now?.() ?? new Date(),
    canRetry: false,
  });

  if (!decision.accepted || decision.action !== "CONTINUE") {
    throw new Error("Paid telemetry did not pass the Evidence Gate");
  }

  const deliverable = buildAcpTelemetryDeliverable({
    requirement,
    job,
    evidence: { request, reading, decision, purchase },
    generatedAt: (dependencies.now?.() ?? new Date()).toISOString(),
  });
  const url = new URL(await dependencies.publish(deliverable));

  if (url.protocol !== "https:") {
    throw new Error("ACP publisher must return an HTTPS deliverable URL");
  }

  await dependencies.journal.record(job.chainId, String(job.jobId), "published", {
    url: url.toString(),
    deliverable,
  });

  return { deliverable, url: url.toString() };
}
