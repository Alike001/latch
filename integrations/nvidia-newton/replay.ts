/**
 * Replays a recorded Telegraph run through the real Latch controller: same
 * request, policy, answers and clock. Nothing is bought or signed. The decision
 * is recomputed here, then compared with the one recorded at the time.
 */
import { readFileSync } from "node:fs";

import {
  createFailoverAcquirer,
  PaymentNotReleasedError,
  recoverTaskTelemetryWithSpendAuthority,
  SpendAuthoritySession,
  type TelemetryAcquirer,
} from "../../apps/controller/src/index.js";

async function replay(path: string) {
  const run = JSON.parse(readFileSync(path, "utf8"));
  let clock = Date.parse(run.startedAt);
  const purchases = [...run.result.purchases];

  const acquirers = run.asks.map((ask: any): TelemetryAcquirer => async () => {
    clock = Date.parse(ask.startedAt) + ask.wallClockMs;
    const at = purchases.findIndex((p: any) => p.providerId === ask.providerId);
    const purchase = at < 0 ? undefined : purchases.splice(at, 1)[0];

    if (ask.error) {
      if (purchase) {
        throw new PaymentNotReleasedError(ask.error, {
          chargedUusdc: purchase.priceUusdc,
          certainty: "charged",
          purchase,
        });
      }
      throw new Error(ask.error);
    }
    return { reading: ask.reading, purchase };
  });

  const result = await recoverTaskTelemetryWithSpendAuthority({
    task: { ...run.result.task, state: "RUNNING" },
    request: run.request,
    localReading: run.localReading,
    acquire: createFailoverAcquirer(
      acquirers.length > 0
        ? acquirers
        : [async () => Promise.reject(new Error("nothing was recorded"))],
    ),
    authority: new SpendAuthoritySession(run.spendPolicy),
    plannedPriceUusdc: 10_000,
    context: {
      now: () => new Date(clock),
      onProviderRejected:
        run.result.finalDecision.action === "ESCALATE" ? "ESCALATE" : "HOLD",
    },
  });

  return {
    path,
    request: run.request,
    startedAt: run.startedAt,
    decidedAt: new Date(clock).toISOString(),
    latencyMs: clock - Date.parse(run.startedAt),
    action: result.finalDecision.action,
    recordedAction: run.result.finalDecision.action,
    reading: result.finalDecision.accepted
      ? run.asks[result.attemptsUsed - 1]?.reading
      : null,
    spentUusdc: result.spendState.spentUusdc,
    asks: run.asks,
  };
}

Promise.all(process.argv.slice(2).map(replay))
  .then((results) => console.log(JSON.stringify(results)))
  .catch((error) => {
    console.error(error);
    process.exit(1);
  });
