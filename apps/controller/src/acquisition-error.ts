import type { TelegraphPurchaseRecord } from "../../../packages/core/src/index.js";

/**
 * Thrown when an acquisition fails after a payment authorization left this
 * process and the failure does not prove that nothing was billed.
 *
 * Spend authority counts `chargedUusdc` against the session cap. Ordinary
 * errors mean "not billed" and release the reservation.
 */
export class PaymentNotReleasedError extends Error {
  readonly chargedUusdc: number;
  readonly certainty: "charged" | "uncertain";
  readonly purchase?: TelegraphPurchaseRecord;

  constructor(
    message: string,
    details: {
      chargedUusdc: number;
      certainty: "charged" | "uncertain";
      purchase?: TelegraphPurchaseRecord;
    },
  ) {
    super(message);
    this.name = "PaymentNotReleasedError";
    this.chargedUusdc = details.chargedUusdc;
    this.certainty = details.certainty;
    this.purchase = details.purchase;
  }
}
