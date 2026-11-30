import type { BoundedRecoveryResult } from "./spend-authority.js";

export interface RecoveryOutcome {
  kind:
    | "local_accepted"
    | "evidence_accepted"
    | "evidence_rejected"
    | "provider_failed"
    | "spend_revoked"
    | "budget_exhausted";
  title: string;
  detail: string;
}

/**
 * Says why a recovery ended as it did. "The evidence was bad" and "the budget
 * ran out" both end at HOLD but mean different things to an operator.
 */
export function explainOutcome(result: BoundedRecoveryResult): RecoveryOutcome {
  if (result.localDecision.accepted) {
    return {
      kind: "local_accepted",
      title: "Local signal accepted",
      detail: "No purchase was needed.",
    };
  }

  if (result.finalDecision.accepted) {
    return {
      kind: "evidence_accepted",
      title: "Remote evidence accepted",
      detail: "Every required check passed.",
    };
  }

  if (!result.acquisitionAttempted) {
    return result.spendBlock?.reason === "spend_revoked"
      ? {
          kind: "spend_revoked",
          title: "Held: spending is revoked",
          detail: "Nothing was requested, so no remote evidence was judged.",
        }
      : {
          kind: "budget_exhausted",
          title: "Held: budget used up",
          detail: `${(result.spendBlock?.reason ?? "purchase_not_allowed").replaceAll("_", " ")}. No remote evidence was judged in this run.`,
        };
  }

  const exhausted = result.spendBlock
    ? " No further attempt is allowed."
    : "";

  if (result.acquisitionErrors.length === result.attemptsUsed) {
    return {
      kind: "provider_failed",
      title: "Held: no Provider answered",
      detail: `${result.attemptsUsed} failed ${result.attemptsUsed === 1 ? "ask" : "asks"}.${exhausted}`,
    };
  }

  return {
    kind: "evidence_rejected",
    title: "Held: evidence rejected",
    detail: `At least one answer failed the Evidence Gate and none passed.${exhausted}`,
  };
}
