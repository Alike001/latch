/**
 * Season II Part 2 — Telegraph MCP usage evidence for the Latch Miners.
 *
 * Objective: a Latch controller is about to dispatch an outdoor delivery and settle a
 * payment on-chain. It does not own a weather feed, a chain node or a certificate
 * checker, so it buys each missing fact through Telegraph MCP, from the Latch Miner
 * that serves that intent (telegraph_ask_miner), and once from the open market
 * (telegraph_ask), where the network picks the Miner.
 *
 * The client is the official MCP SDK; the server is the official Telegraph MCP in
 * wallet mode (~/.telegraph/wallet.json, Sepolia escrow). Every call, its time, the
 * escrow before and after, and each answer are written to evidence/part2-mcp/.
 *
 *   npx tsx scripts/part2-mcp-miners.ts            # free tools only
 *   LATCH_MCP_PAID=1 npx tsx scripts/part2-mcp-miners.ts
 *   LATCH_MCP_PAID=1 LATCH_MCP_ONLY=latch-wallet-balance,latch-cve-priority npx tsx scripts/part2-mcp-miners.ts
 */
import { mkdirSync, writeFileSync } from "node:fs";
import { join } from "node:path";

import { Client } from "@modelcontextprotocol/sdk/client/index.js";
import { StdioClientTransport } from "@modelcontextprotocol/sdk/client/stdio.js";

const CLIENT = { name: "latch-part2-mcp-miners", version: "1.0.0" };
const ME = "0x95dC03c1F3937341aEa4943fC5376085fDffBEba";
const TEST_USDC = "0xcc194e1a843B658526D0D5C431f670028582Ae17";

interface Need {
  why: string;
  miner: string;
  intent: string;
  question: string;
  params: Record<string, unknown>;
}

const NEEDS: Need[] = [
  {
    why: "Hold the dispatch if a storm is coming",
    miner: "latch-storm-nws",
    intent: "STORM_ALERT_GENERAL",
    question: "What is the storm risk in Miami, FL over the next 24 hours?",
    params: { location: "Miami, FL", window_hours: 24 },
  },
  {
    why: "Plan the route and the cooling load",
    miner: "latch-met-forecast",
    intent: "WEATHER_FORECAST_GENERAL",
    question: "What is the weather forecast for Miami, FL over the next 24 hours?",
    params: { location: "Miami, FL", window_hours: 24 },
  },
  {
    why: "Know what the on-chain settlement will cost",
    miner: "latch-gas-rpc",
    intent: "GAS_PRICE_GENERAL",
    question: "What is the current gas price on Ethereum?",
    params: { chain: "ethereum" },
  },
  {
    why: "Check its own spending balance before buying more",
    miner: "latch-wallet-balance",
    intent: "WALLET_BALANCE_CHECK_GENERAL",
    question: `What is the test USDC balance of ${ME} on Sepolia?`,
    params: { address: ME, chain: "sepolia", token: TEST_USDC },
  },
  {
    why: "Confirm the telemetry endpoint it reports to resolves",
    miner: "latch-dns-authoritative",
    intent: "DNS_RECORD_LOOKUP_GENERAL",
    question: "What are the A records of devnode.telegraphprotocol.com?",
    params: { name: "devnode.telegraphprotocol.com", record_type: "A" },
  },
  {
    why: "Confirm that endpoint's TLS certificate is valid before sending data",
    miner: "latch-tls-verify",
    intent: "SSL_VERIFICATION_CERT",
    question: "Is the TLS certificate of devnode.telegraphprotocol.com valid?",
    params: { host: "devnode.telegraphprotocol.com" },
  },
  {
    why: "Check that the log library it deploys is not exploitable",
    miner: "latch-cve-priority",
    intent: "CVE_LOOKUP_CVSS",
    question: "What is the CVSS v3 base score of CVE-2021-44228?",
    params: {}, // the intent has no params: the CVE is named in the question
  },
  {
    why: "Decide how urgently to patch the compression library on its gateway",
    miner: "latch-cve-priority",
    intent: "VULNERABILITY_TRIAGE_GENERAL",
    question: "Triage CVE-2024-3094 with NVD CVSS v3.1, FIRST EPSS exploitation probability and CISA KEV status",
    params: { cve_id: "CVE-2024-3094" },
  },
  {
    why: "An unknown IP is probing the telemetry gateway: block it or not",
    miner: "latch-threat-intel",
    intent: "THREAT_INTELLIGENCE_INDICATOR",
    question: "Is 185.220.101.4 a known malicious indicator?",
    params: { indicator: "185.220.101.4" },
  },
  {
    why: "A carrier emailed a tracking link: is it safe for the operator to open",
    miner: "latch-url-safety",
    intent: "URL_SAFE_GENERAL",
    question: "Is http://malware.wicar.org/data/eicar.com safe to open?",
    params: { url: "http://malware.wicar.org/data/eicar.com" },
  },
  {
    why: "Before paying a new supplier, check that it is a registered, active company",
    miner: "latch-company-registry",
    intent: "CORPORATE_REGISTRY_LOOKUP_GENERAL",
    question: "Is Wirecard AG in Germany a registered, active company?",
    params: { company: "Wirecard AG", jurisdiction: "Germany" },
  },
  {
    why: "Check the stablecoin it settles in before accepting a large payment",
    miner: "latch-token-supply",
    intent: "TOKEN_TOTAL_SUPPLY_VERIFY_GENERAL",
    question: "What is the total supply of USDC on Base?",
    params: { token: "USDC on Base" },
  },
  {
    why: "Size next quarter's staffing plan for the Johannesburg depot",
    miner: "latch-macro-unemployment",
    intent: "MACRO_ECONOMIC_INDICATOR_GENERAL",
    question: "What was South Africa's unemployment rate in 2024?",
    params: { indicator: "unemployment rate", country: "South Africa", year: 2024 },
  },
];

/** The same gas question to the open market: the network chooses who answers. */
const MARKET = { question: "What is the current gas price on Ethereum?", intent: "GAS_PRICE_GENERAL", params: { chain: "ethereum" }, max_budget_usd: 0.02 };

type Step = { at: string; why?: string; tool: string; args: unknown; ms: number; result: unknown; error?: string };

function text(result: unknown): unknown {
  const content = (result as { content?: { type: string; text?: string }[] }).content ?? [];
  const joined = content.filter((c) => c.type === "text").map((c) => c.text).join("\n");
  try {
    return JSON.parse(joined);
  } catch {
    return joined;
  }
}

const strip = (r: unknown) =>
  JSON.parse(JSON.stringify(r ?? null).replace(/"(private_?key|secret|api_?key)"\s*:\s*"[^"]*"/gi, '"$1":"[redacted]"'));

async function main() {
  const env = { ...process.env } as Record<string, string>;
  delete env.TELEGRAPH_API_KEY; // wallet mode: pay from the ~/.telegraph escrow
  const client = new Client(CLIENT);
  await client.connect(new StdioClientTransport({ command: "npx", args: ["-y", "@telegraphprotocol/telegraph-protocol-mcp@latest"], env, stderr: "ignore" }));

  const steps: Step[] = [];
  const call = async (tool: string, args: Record<string, unknown>, why?: string) => {
    const began = Date.now();
    try {
      const result = text(await client.callTool({ name: tool, arguments: args }, undefined, { timeout: 180_000 }));
      steps.push({ at: new Date(began).toISOString(), why, tool, args, ms: Date.now() - began, result });
      return result;
    } catch (error) {
      steps.push({ at: new Date(began).toISOString(), why, tool, args, ms: Date.now() - began, result: null, error: String(error) });
      return null;
    }
  };

  const paid = process.env.LATCH_MCP_PAID === "1";
  // LATCH_MCP_ONLY=slug,slug repeats only those Miners' asks (and skips the market ask).
  const only = process.env.LATCH_MCP_ONLY?.split(",");
  const needs = only ? NEEDS.filter((n) => only.includes(n.miner)) : NEEDS;
  await call("telegraph_account", {});
  for (const need of needs) await call("telegraph_find_miners", { search: need.miner, limit: 3 }, need.why);
  if (paid) {
    for (const need of needs) {
      const params = Object.keys(need.params).length ? { params: need.params } : {};
      await call("telegraph_ask_miner", { miner: need.miner, question: need.question, intent: need.intent, ...params }, need.why);
    }
    if (!only) await call("telegraph_ask", MARKET, "Same gas question, open market");
    await call("telegraph_account", {});
  }
  await client.close();

  const record = {
    objective: "A Latch controller buys the facts it lacks before dispatching a delivery and settling on-chain",
    mission: "Season II Part 2 · Miners track · Mission 11 Autonomous Systems",
    client: { ...CLIENT, sdk: "@modelcontextprotocol/sdk", node: process.version },
    server: client.getServerVersion(),
    network: "Ethereum Sepolia testnet (eip155:11155111), escrow payment, wallet mode",
    paid,
    steps: strip(steps),
    finished_at: new Date().toISOString(),
  };
  const dir = join(process.cwd(), "evidence", "part2-mcp");
  mkdirSync(dir, { recursive: true });
  const file = join(dir, `${record.finished_at.replace(/[:.]/g, "-")}-miners${paid ? "-paid" : ""}.json`);
  writeFileSync(file, JSON.stringify(record, null, 2) + "\n");
  console.log(file);
}

main().catch((error) => {
  console.error(error);
  process.exit(1);
});
