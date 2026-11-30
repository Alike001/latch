import "../packages/core/src/network.js";

import { writeFileSync } from "node:fs";
import { parseArgs } from "node:util";
import { isAddress } from "viem";

import {
  ACP_TESTNET_CHAIN_ID,
  ACP_TESTNET_CONTRACT,
  connectAcp,
  loadTestnetAccount,
} from "../integrations/virtuals-acp/src/testnet-chain.js";
import { buyJob } from "../integrations/virtuals-acp/src/testnet-buyer.js";
import { LATCH_ACP_OFFERING_NAME } from "../integrations/virtuals-acp/src/contract.js";

const NODE = "https://devnode.telegraphprotocol.com";
const { values } = parseArgs({
  options: {
    address: { type: "boolean", default: false },
    offering: { type: "string", default: "http://127.0.0.1:4180" },
    "max-price": { type: "string", default: "50000" },
    sensor: { type: "string", default: "NOAA CO-OPS station 8454000" },
    metric: { type: "string", default: "water temperature" },
    unit: { type: "string", default: "°C" },
    min: { type: "string", default: "0" },
    max: { type: "string", default: "40" },
    "max-age": { type: "string", default: "3600" },
    out: { type: "string" },
  },
});

async function get(url: string): Promise<Response> {
  for (let attempt = 0; ; attempt += 1) {
    try {
      const response = await fetch(url, { signal: AbortSignal.timeout(30_000) });

      if (response.ok || attempt === 5) {
        return response;
      }
    } catch (error) {
      if (attempt === 5) {
        throw error;
      }
    }

    await new Promise((resolve) => setTimeout(resolve, 1_500));
  }
}

async function main(): Promise<void> {
  const account = loadTestnetAccount("buyer");

  if (values.address) {
    console.log(account.address);
    return;
  }

  const offering = (await (await get(`${values.offering}/offering`)).json()) as any;

  if (
    offering.name !== LATCH_ACP_OFFERING_NAME ||
    offering.chainId !== ACP_TESTNET_CHAIN_ID ||
    offering.contract !== ACP_TESTNET_CONTRACT ||
    !isAddress(offering.seller) ||
    BigInt(offering.priceUusdc) > BigInt(values["max-price"])
  ) {
    throw new Error("Offering is not an acceptable Base Sepolia ACP job");
  }

  if (values.out) {
    writeFileSync(values.out, "", { flag: "wx" });
  }

  let deliverable = "";
  const result = await buyJob({
    acp: await connectAcp(account),
    seller: offering.seller,
    priceUusdc: BigInt(offering.priceUusdc),
    requirement: {
      sensor: values.sensor,
      metric: values.metric,
      accepted_units: [values.unit],
      max_age_seconds: Number(values["max-age"]),
      plausible_min: Number(values.min),
      plausible_max: Number(values.max),
      require_integrity: false,
    },
    fetchDeliverable: async (id) =>
      (deliverable = await (
        await get(`${values.offering}/deliverables/${id}`)
      ).text()),
    fetchSignal: async (id) =>
      (await get(`${NODE}/engine/v1/signal/${encodeURIComponent(id)}`)).json(),
    log: console.log,
  });

  if (values.out) {
    writeFileSync(values.out, `${JSON.stringify(result, null, 2)}\n`);
    // Exact bytes, so anyone can recompute the on-chain hash.
    writeFileSync(values.out.replace(/\.json$/, ".deliverable.json"), deliverable, {
      flag: "wx",
    });
  }

  console.log(`Job ${result.jobId} ${result.finalState}: ${result.assessment.reason}`);
}

main().catch((error) => {
  console.error(error instanceof Error ? error.message : String(error));
  process.exit(1);
});
