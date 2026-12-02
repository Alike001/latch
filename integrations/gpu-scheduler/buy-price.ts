import "../../packages/core/src/network.js";

import { writeFileSync } from "node:fs";
import { parseArgs } from "node:util";

import {
  createFailoverAcquirer,
  recoverTaskTelemetryWithSpendAuthority,
  SpendAuthoritySession,
  type TelemetryAcquirer,
} from "../../apps/controller/src/index.js";
import {
  createPinnedTelegraphEscrowAcquirer,
  loadLocalTelegraphSigner,
} from "../../apps/controller/src/telegraph-escrow.js";
import {
  GRID_INTENT,
  hourStart,
  priceParams,
  priceReading,
  priceRequest,
} from "./grid-price.js";

const NODE = "https://devnode.telegraphprotocol.com";
const PRICE_UUSDC = 10_000;

const USAGE = `Usage:
  npx tsx integrations/gpu-scheduler/buy-price.ts --node=TH_NP15_GEN-APND \\
    --miner=6129 --miner=6096 [--hour=2026-12-02T06:00:00Z] [options]

Buys one wholesale electricity price through Telegraph and lets the Latch
Evidence Gate judge it. Without --pay it only asks each Provider for a quote.

  --node      pricing node or zone, for example TH_NP15_GEN-APND
  --hour      settlement hour (UTC). Default: the current hour
  --miner     Telegraph Provider ID, in REBUY order (repeatable)
  --max-age   oldest acceptable price in seconds from its hour start (default 7200)
  --cap       session spending cap in uUSDC (default 10000 per Provider)
  --revoked   run with spending revoked, to see it fail closed
  --out       write the evidence record to this new JSON file
  --pay       spend test USDC`;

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
  const { values } = parseArgs({
    args: process.argv.slice(2),
    strict: true,
    options: {
      node: { type: "string" },
      hour: { type: "string" },
      miner: { type: "string", multiple: true },
      "max-age": { type: "string", default: "7200" },
      cap: { type: "string" },
      revoked: { type: "boolean", default: false },
      out: { type: "string" },
      pay: { type: "boolean", default: false },
      help: { type: "boolean", default: false },
    },
  });
  const miners = values.miner ?? [];

  if (values.help || !values.node || miners.length === 0) {
    console.log(USAGE);
    return;
  }

  if (miners.some((id) => !/^\d+$/.test(id)) || new Set(miners).size !== miners.length) {
    throw new Error("--miner must be distinct numeric Telegraph Provider IDs");
  }

  for (const name of ["max-age", "cap"] as const) {
    if (values[name] !== undefined && !/^\d+$/.test(values[name]!)) {
      throw new Error(`--${name} must be a whole number`);
    }
  }

  const request = priceRequest({
    node: values.node,
    intervalStart: values.hour ?? hourStart(new Date()),
    maxAgeSeconds: Number(values["max-age"]),
  });
  const params = priceParams(request);

  if (!values.pay) {
    for (const miner of miners) {
      const quote = await getJson(`/engine/v1/ask/${miner}`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ intent: GRID_INTENT, params }),
      }).catch(() => ({ status: 0, body: { error: "could not reach Telegraph" } as any }));
      const price = quote.body?.accepts?.find((entry: any) => entry.scheme === "escrow")?.price;

      console.log(
        quote.status === 402
          ? `Provider ${miner}: can be bought for ${price ?? "unknown"} (test USDC)`
          : `Provider ${miner}: no quote, HTTP ${quote.status || "none"}: ${quote.body?.error ?? quote.body?.reason ?? ""}`,
      );
    }

    console.log(`Asked for ${JSON.stringify(params)}. Nothing was signed or paid.`);
    return;
  }

  if (values.out) {
    // Existing evidence is never overwritten, and a bad path fails before paying.
    writeFileSync(values.out, "", { flag: "wx" });
  }

  const signer = loadLocalTelegraphSigner({ home: process.env.TELEGRAPH_WALLET_HOME });
  const account = async () =>
    (await getJson(`/v1/ledger/account/${signer.address}`).catch(() => null))?.body ?? null;
  const ledgerBefore = await account();
  const asks: Record<string, unknown>[] = [];

  const traced = (providerId: string): TelemetryAcquirer => {
    const acquire = createPinnedTelegraphEscrowAcquirer({
      signer,
      minerId: providerId,
      maxPriceUusdc: PRICE_UUSDC,
      intent: GRID_INTENT,
      params: priceParams,
      toReading: priceReading,
    });

    return async (asked) => {
      const startedAt = Date.now();
      const ask: Record<string, unknown> = {
        providerId,
        startedAt: new Date(startedAt).toISOString(),
      };
      asks.push(ask);

      try {
        const acquired = await acquire(asked);
        ask.reading = acquired.reading;
        ask.purchase = acquired.purchase;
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
    maxAttemptsPerCapability: miners.length,
    maxSessionSpendUusdc:
      values.cap === undefined ? miners.length * PRICE_UUSDC : Number(values.cap),
    authorized: !values.revoked,
  };
  const startedAt = new Date();
  const result = await recoverTaskTelemetryWithSpendAuthority({
    task: {
      id: `gpu-${startedAt.getTime()}`,
      machineId: "gpu-scheduler",
      name: "Start deferrable GPU jobs only at a trusted price",
      state: "RUNNING",
      requiredTelemetry: [{ sensor: request.sensor, metric: request.metric }],
    },
    request,
    localReading: null,
    acquire: createFailoverAcquirer(miners.map(traced)),
    authority: new SpendAuthoritySession(policy),
    plannedPriceUusdc: PRICE_UUSDC,
    context: { now: () => new Date(), onProviderRejected: "HOLD" },
  });

  const record = JSON.stringify(
    {
      event: "latch_gpu_price_recovery",
      network: "ethereum-sepolia-telegraph-testnet",
      simulated: { machine: true, telegraphPurchase: false },
      startedAt: startedAt.toISOString(),
      finishedAt: new Date().toISOString(),
      payer: signer.address,
      intent: GRID_INTENT,
      params,
      providersInOrder: miners,
      request,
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

  if (values.out) {
    writeFileSync(values.out, `${record}\n`);
  }

  console.error(
    `\nDecision: ${result.finalDecision.action}  asks: ${result.attemptsUsed}  spent: ${result.spendState.spentUusdc} uUSDC`,
  );
}

main().catch((error) => {
  console.error(error instanceof Error ? error.message : String(error));
  process.exit(1);
});
