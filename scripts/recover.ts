import "../packages/core/src/network.js";

import { readFileSync, writeFileSync } from "node:fs";

import {
  createFailoverAcquirer,
  recoverTaskTelemetryWithSpendAuthority,
  SpendAuthoritySession,
  type TelemetryAcquirer,
} from "../apps/controller/src/index.js";
import {
  parseRecoverArgs,
  RECOVER_USAGE,
} from "../apps/controller/src/recover-args.js";
import {
  createPinnedTelegraphEscrowAcquirer,
  loadLocalTelegraphSigner,
} from "../apps/controller/src/telegraph-escrow.js";

const NODE = "https://devnode.telegraphprotocol.com";
const INTENT = "SENSOR_TELEMETRY_VERIFY_GENERAL";
const PRICE_UUSDC = 10_000;

async function getJson(path: string, init?: RequestInit) {
  const response = await fetch(`${NODE}${path}`, {
    ...init,
    signal: AbortSignal.timeout(60_000),
  });

  return {
    status: response.status,
    body: (await response.json().catch(() => null)) as any,
  };
}

async function main(): Promise<void> {
  const args = process.argv.slice(2);

  if (args.length === 0 || args.includes("--help")) {
    console.log(RECOVER_USAGE);
    return;
  }

  const options = parseRecoverArgs(args);

  if (!options.pay) {
    // Free check: ask each Provider for a quote without signing anything.
    for (const miner of options.miners) {
      const quote = await getJson(`/engine/v1/ask/${miner}`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          intent: INTENT,
          params: {
            sensor: options.request.sensor,
            metric: options.request.metric,
          },
        }),
      }).catch(() => ({
        status: 0,
        body: { error: "could not reach Telegraph, try again" } as any,
      }));
      const price = quote.body?.accepts?.find(
        (entry: any) => entry.scheme === "escrow",
      )?.price;

      console.log(
        quote.status === 402
          ? `Provider ${miner}: can be bought for ${price ?? "unknown"} (test USDC)`
          : `Provider ${miner}: no quote, HTTP ${quote.status || "none"}: ${quote.body?.error ?? ""}`,
      );
    }

    console.log("Dry run: nothing was signed or paid. Add --pay to buy.");
    return;
  }

  const localReading: unknown = options.localPath
    ? JSON.parse(readFileSync(options.localPath, "utf8"))
    : null;

  if (options.outPath) {
    // Claim the file first. Existing evidence is never overwritten, and a bad
    // path is found before money is spent.
    writeFileSync(options.outPath, "", { flag: "wx" });
  }

  const signer = loadLocalTelegraphSigner({
    home: process.env.TELEGRAPH_WALLET_HOME,
  });
  const account = async () =>
    (await getJson(`/v1/ledger/account/${signer.address}`).catch(() => null))
      ?.body ?? null;
  const ledgerBefore = await account();
  const asks: Record<string, unknown>[] = [];

  const traced = (providerId: string): TelemetryAcquirer => {
    const acquire = createPinnedTelegraphEscrowAcquirer({
      signer,
      minerId: providerId,
      maxPriceUusdc: PRICE_UUSDC,
    });

    return async (request) => {
      const startedAt = Date.now();
      const ask: Record<string, unknown> = {
        providerId,
        startedAt: new Date(startedAt).toISOString(),
      };
      asks.push(ask);

      try {
        const acquired = await acquire(request);
        ask.reading = acquired.reading;
        ask.signalUrl = acquired.purchase?.signalId
          ? `${NODE}/engine/v1/signal/${acquired.purchase.signalId}`
          : null;
        return acquired;
      } catch (error) {
        ask.error = error instanceof Error ? error.message : String(error);
        throw error;
      } finally {
        ask.wallClockMs = Date.now() - startedAt;
      }
    };
  };

  const policy = {
    maxPerPurchaseUusdc: PRICE_UUSDC,
    maxAttemptsPerCapability: options.miners.length,
    maxSessionSpendUusdc: options.capUusdc,
    authorized: !options.revoked,
  };
  const startedAt = new Date();
  const result = await recoverTaskTelemetryWithSpendAuthority({
    task: {
      id: `task-${startedAt.getTime()}`,
      machineId: "controller-cli",
      name: `Continue only with trusted ${options.request.metric}`,
      state: "RUNNING",
      requiredTelemetry: [
        { sensor: options.request.sensor, metric: options.request.metric },
      ],
    },
    request: options.request,
    localReading,
    acquire: createFailoverAcquirer(options.miners.map(traced)),
    authority: new SpendAuthoritySession(policy),
    plannedPriceUusdc: PRICE_UUSDC,
    context: {
      now: () => new Date(),
      onProviderRejected: options.escalate ? "ESCALATE" : "HOLD",
    },
  });

  const record = JSON.stringify(
    {
      event: "latch_paid_recovery",
      network: "ethereum-sepolia-telegraph-testnet",
      simulated: { machine: true, telegraphPurchase: false },
      startedAt: startedAt.toISOString(),
      finishedAt: new Date().toISOString(),
      payer: signer.address,
      intent: INTENT,
      providersInOrder: options.miners,
      request: options.request,
      localReading,
      spendPolicy: policy,
      asks,
      result,
      ledgerBefore,
      ledgerAfter: await account(),
    },
    null,
    2,
  );

  console.log(record);

  if (options.outPath) {
    writeFileSync(options.outPath, `${record}\n`);
  }

  console.error(
    `\nDecision: ${result.finalDecision.action}  asks: ${result.attemptsUsed}  spent: ${result.spendState.spentUusdc} uUSDC`,
  );
}

main().catch((error) => {
  console.error(error instanceof Error ? error.message : String(error));
  process.exit(1);
});
