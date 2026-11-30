import "../packages/core/src/network.js";

import { createServer } from "node:http";
import { readFileSync } from "node:fs";
import { homedir } from "node:os";
import { join } from "node:path";
import { parseArgs } from "node:util";
import { isAddress } from "viem";

import {
  createFailoverAcquirer,
  SpendAuthoritySession,
} from "../apps/controller/src/index.js";
import {
  createPinnedTelegraphEscrowAcquirer,
  loadLocalTelegraphSigner,
} from "../apps/controller/src/telegraph-escrow.js";
import {
  ACP_REQUIREMENT_JSON_SCHEMA,
  LATCH_ACP_OFFERING_NAME,
} from "../integrations/virtuals-acp/src/contract.js";
import { createJobJournal } from "../integrations/virtuals-acp/src/job-journal.js";
import {
  ACP_TESTNET_CHAIN_ID,
  ACP_TESTNET_CONTRACT,
  connectAcp,
  loadTestnetAccount,
} from "../integrations/virtuals-acp/src/testnet-chain.js";
import {
  ACP_TESTNET_PRICE_UUSDC,
  serveJob,
  type SellerFault,
} from "../integrations/virtuals-acp/src/testnet-seller.js";

const { values } = parseArgs({
  options: {
    client: { type: "string" },
    miner: { type: "string", multiple: true, default: ["7317615"] },
    fault: { type: "string", default: "none" },
    replay: { type: "string" },
    "max-spend": { type: "string", default: "20000" },
    port: { type: "string", default: "4180" },
  },
});

async function main(): Promise<void> {
  const { client } = values;

  if (!client || !isAddress(client)) {
    throw new Error("--client=<buyer address> is required: only that client is served");
  }

  if (!["none", "replay", "incomplete"].includes(values.fault)) {
    throw new Error("--fault must be none, replay or incomplete");
  }

  if (process.env.LATCH_LIVE_PAID !== "1" && values.fault === "none") {
    throw new Error("Set LATCH_LIVE_PAID=1: this seller spends Telegraph test USDC");
  }

  const acp = await connectAcp(loadTestnetAccount("seller"));
  const journal = createJobJournal(
    join(homedir(), ".local", "share", "latch", "acp-testnet-jobs"),
  );
  const published = new Map<string, string>();
  const server = createServer((request, response) => {
    const id = /^\/deliverables\/(\d+)$/.exec(request.url ?? "")?.[1];
    const body =
      request.url === "/offering"
        ? JSON.stringify({
            name: LATCH_ACP_OFFERING_NAME,
            chainId: ACP_TESTNET_CHAIN_ID,
            contract: ACP_TESTNET_CONTRACT,
            seller: acp.address,
            priceUusdc: String(ACP_TESTNET_PRICE_UUSDC),
            requirementSchema: JSON.parse(ACP_REQUIREMENT_JSON_SCHEMA),
          })
        : id
          ? published.get(id)
          : undefined;
    response.writeHead(body === undefined ? 404 : 200, {
      "Content-Type": "application/json; charset=utf-8",
    });
    response.end(body ?? "{}");
  });
  await new Promise<void>((resolve, reject) => {
    server.once("error", reject);
    server.listen(Number(values.port), "127.0.0.1", resolve);
  });
  console.log(`ACP seller ${acp.address} serving ${client}`);

  const signer =
    values.fault === "none" ? loadLocalTelegraphSigner() : undefined;
  const maxSpendUusdc = Number(values["max-spend"]);

  if (!Number.isSafeInteger(maxSpendUusdc) || maxSpendUusdc < 0) {
    throw new Error("--max-spend must be a whole number of uUSDC");
  }

  // Spent across every job this process serves, not per job.
  let spentUusdc = 0;
  let next = (await acp.jobCounter()) + 1n;

  while (true) {
    const last = await acp.jobCounter().catch(() => next - 1n);

    for (; next <= last; next += 1n) {
      const job = await acp.job(next);

      if (
        job.provider.toLowerCase() !== acp.address.toLowerCase() ||
        job.client.toLowerCase() !== client.toLowerCase()
      ) {
        continue;
      }

      const authority = new SpendAuthoritySession({
        maxPerPurchaseUusdc: 10_000,
        maxAttemptsPerCapability: values.miner.length + 1,
        maxSessionSpendUusdc: Math.max(0, maxSpendUusdc - spentUusdc),
        authorized: true,
      });

      if (signer && maxSpendUusdc - spentUusdc < 10_000) {
        console.error(`job ${next} refused: seller spending cap reached`);
        continue;
      }

      try {
        const served = await serveJob({
          acp,
          jobId: next,
          client,
          authority,
          plannedPriceUusdc: 10_000,
          // Telegraph's own ranking first, then named Providers.
          acquire: signer
            ? createFailoverAcquirer([
                createPinnedTelegraphEscrowAcquirer({ signer, ranked: true }),
                ...values.miner.map((minerId) =>
                  createPinnedTelegraphEscrowAcquirer({ signer, minerId }),
                ),
              ])
            : async () => {
                throw new Error("faulty seller never buys");
              },
          publish: (id, text) => published.set(id, text),
          claim: (id) => journal.claim(ACP_TESTNET_CHAIN_ID, id),
          fault: values.fault as SellerFault,
          replayText: values.replay
            ? readFileSync(values.replay, "utf8")
            : undefined,
          log: (message) => console.log(`job ${next}: ${message}`),
        });
        console.log(`job ${next} asks: ${JSON.stringify(served.asks)}`);
      } catch (error) {
        console.error(
          `job ${next} halted: ${error instanceof Error ? error.message : String(error)}`,
        );
      } finally {
        spentUusdc += authority.snapshot().spentUusdc;
      }
    }

    await new Promise((resolve) => setTimeout(resolve, 2_000));
  }
}

main().catch((error) => {
  console.error(error instanceof Error ? error.message : String(error));
  process.exit(1);
});
