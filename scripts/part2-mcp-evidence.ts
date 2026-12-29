/**
 * Season II Part 2 — Telegraph MCP usage evidence (Mission 11, Autonomous Systems).
 *
 * Objective: an autonomous river-pump controller needs the current water level
 * of an Australian river gauge it does not own. It buys the reading through
 * Telegraph MCP, then checks the answer against the operating agency directly
 * before it would act on it (the Latch Evidence Gate idea).
 *
 * The script is an MCP client (official SDK) that starts the official Telegraph
 * MCP server in wallet mode (~/.telegraph/wallet.json). It records the client
 * and server versions, every tool call and result, the escrow before and after,
 * and the independent agency reading, to evidence/part2-mcp/.
 *
 *   npx tsx scripts/part2-mcp-evidence.ts                       # free tools only
 *   LATCH_MCP_PAID=1 npx tsx scripts/part2-mcp-evidence.ts      # + one paid ask (≤ $0.05 testnet)
 *   LATCH_MCP_PAID=1 LATCH_MCP_MINER=latch-au-water npx tsx scripts/part2-mcp-evidence.ts
 */
import { mkdirSync, writeFileSync } from "node:fs";
import { join } from "node:path";

import { Client } from "@modelcontextprotocol/sdk/client/index.js";
import { StdioClientTransport } from "@modelcontextprotocol/sdk/client/stdio.js";

const INTENT = "SENSOR_TELEMETRY_VERIFY_GENERAL";
const SITE = process.env.LATCH_MCP_SITE ?? "143001C";
const PARAMS = { sensor: `QLD ${SITE}`, metric: "water level" };
const QUESTION =
  `An autonomous river-pump controller needs the current water level (stream water level, metres) of ` +
  `Queensland gauge ${SITE} (Brisbane River at Savages Crossing), with the observation time and unit.`;
const MAX_BUDGET_USD = 0.05;
const CLIENT = { name: "latch-part2-mcp-evidence", version: "1.0.0" };

type Step = { at: string; tool: string; args: unknown; ms: number; result: unknown; error?: string };

function text(result: unknown): unknown {
  const content = (result as { content?: { type: string; text?: string }[] }).content ?? [];
  const joined = content.filter((c) => c.type === "text").map((c) => c.text).join("\n");
  try {
    return JSON.parse(joined);
  } catch {
    return joined;
  }
}

/** The agency's own latest reading, fetched directly: the independent truth. */
async function agencyReading(site: string) {
  const now = Date.now();
  const local = (ms: number) => new Date(ms + 10 * 3_600_000).toISOString().replace(/[-:T]/g, "").slice(0, 14);
  const request = {
    function: "get_ts_traces",
    version: "2",
    params: {
      site_list: site, datasource: "TE", varfrom: "100.00", varto: "100.00",
      start_time: local(now - 26 * 3_600_000), end_time: local(now + 3_600_000),
      data_type: "point", interval: "hour", multiplier: "1",
    },
  };
  const url = `https://water-monitoring.information.qld.gov.au/cgi/webservice.exe?${encodeURIComponent(JSON.stringify(request))}`;
  const body = await (await fetch(url, { signal: AbortSignal.timeout(60_000) })).json();
  const trace = body?.return?.traces?.[0];
  const last = trace?.trace?.at(-1);
  if (!last) return { url, error: "no reading" };
  const t = String(last.t);
  const observed = new Date(Date.UTC(+t.slice(0, 4), +t.slice(4, 6) - 1, +t.slice(6, 8), +t.slice(8, 10), +t.slice(10, 12)) - 10 * 3_600_000);
  return { url, licence: body.licence, site: trace.site_details?.name, value: Number(last.v), unit: trace.varto_details?.units, observed_at: observed.toISOString(), quality: last.q };
}

async function main() {
  const env = { ...process.env } as Record<string, string>;
  delete env.TELEGRAPH_API_KEY; // wallet mode: pay from ~/.telegraph escrow
  const transport = new StdioClientTransport({
    command: "npx",
    args: ["-y", "@telegraphprotocol/telegraph-protocol-mcp@latest"],
    env,
    stderr: "ignore",
  });
  const client = new Client(CLIENT);
  await client.connect(transport);

  const steps: Step[] = [];
  const call = async (tool: string, args: Record<string, unknown>) => {
    const began = Date.now();
    try {
      const result = text(await client.callTool({ name: tool, arguments: args }, undefined, { timeout: 180_000 }));
      steps.push({ at: new Date(began).toISOString(), tool, args, ms: Date.now() - began, result });
      return result;
    } catch (error) {
      steps.push({ at: new Date(began).toISOString(), tool, args, ms: Date.now() - began, result: null, error: String(error) });
      return null;
    }
  };

  const strip = (r: unknown) => {
    // Never write anything key-like into evidence.
    const s = JSON.stringify(r ?? null).replace(/"(private_?key|secret|api_?key)"\s*:\s*"[^"]*"/gi, '"$1":"[redacted]"');
    return JSON.parse(s);
  };

  await call("telegraph_intent", { intent: INTENT });
  await call("telegraph_account", {});

  let answer: unknown = null;
  if (process.env.LATCH_MCP_PAID === "1") {
    answer = process.env.LATCH_MCP_MINER
      ? await call("telegraph_ask_miner", { miner: process.env.LATCH_MCP_MINER, question: QUESTION, intent: INTENT, params: PARAMS })
      : await call("telegraph_ask", { question: QUESTION, intent: INTENT, params: PARAMS, max_budget_usd: MAX_BUDGET_USD });
    await call("telegraph_account", {});
  }

  const truth = await agencyReading(SITE).catch((e) => ({ error: String(e) }));
  await client.close();

  const record = {
    objective: QUESTION,
    mission: "Season II Part 2 · Mission 11 Autonomous Systems",
    client: { ...CLIENT, sdk: "@modelcontextprotocol/sdk", node: process.version },
    server: client.getServerVersion(),
    network: "Ethereum Sepolia testnet (eip155:11155111), escrow payment, wallet mode",
    limits: { max_budget_usd: MAX_BUDGET_USD },
    intent: INTENT,
    params: PARAMS,
    paid: process.env.LATCH_MCP_PAID === "1",
    miner: process.env.LATCH_MCP_MINER ?? null,
    steps: strip(steps),
    independent_truth: truth,
    finished_at: new Date().toISOString(),
  };

  const dir = join(process.cwd(), "evidence", "part2-mcp");
  mkdirSync(dir, { recursive: true });
  const file = join(dir, `${record.finished_at.replace(/[:.]/g, "-")}${record.paid ? "-paid" : ""}${record.miner ? `-${record.miner}` : ""}.json`);
  writeFileSync(file, JSON.stringify(record, null, 2) + "\n");

  console.log(JSON.stringify({ file, server: record.server, answer: strip(answer), truth }, null, 2));
}

main().catch((error) => {
  console.error(error);
  process.exit(1);
});
