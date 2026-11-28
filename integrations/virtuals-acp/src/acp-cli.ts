import { execFile } from "node:child_process";
import { promisify } from "node:util";

import {
  ACP_DELIVERABLE_JSON_SCHEMA,
  ACP_REQUIREMENT_JSON_SCHEMA,
  LATCH_ACP_OFFERING_NAME,
} from "./contract.js";

const execFileAsync = promisify(execFile);

export const VIRTUALS_ACP_CLI_VERSION = "1.0.40";
export const VIRTUALS_ACP_ENVIRONMENT = "virtuals_pregraduated" as const;

export type AcpCommandExecutor = (
  args: string[],
) => Promise<unknown>;

function positiveAmount(value: number, label: string): string {
  if (!Number.isFinite(value) || value <= 0) {
    throw new Error(`${label} must be positive`);
  }

  return value.toFixed(2);
}

function jobId(value: string | number): string {
  const normalized = String(value).trim();

  if (!normalized) {
    throw new Error("ACP job ID is required");
  }

  return normalized;
}

function chainId(value: number): string {
  if (!Number.isInteger(value) || value <= 0) {
    throw new Error("ACP chain ID must be a positive integer");
  }

  return String(value);
}

function parseJsonOutput(stdout: string): unknown {
  const trimmed = stdout.trim();

  try {
    return JSON.parse(trimmed);
  } catch {
    const lines = trimmed.split(/\r?\n/).reverse();

    for (const line of lines) {
      try {
        return JSON.parse(line);
      } catch {
        // Continue until a machine-readable result is found.
      }
    }
  }

  throw new Error("Virtuals ACP CLI did not return JSON");
}

export function createAcpCommandExecutor(options: {
  binary?: string;
  environment?: NodeJS.ProcessEnv;
} = {}): AcpCommandExecutor {
  const binary = options.binary ?? process.env.ACP_CLI_BIN ?? "acp";
  const environment = options.environment ?? process.env;
  const { IS_TESTNET: _obsoleteTestnetFlag, ...standardEnvironment } =
    environment;

  return async (args) => {
    const { stdout } = await execFileAsync(binary, [...args, "--json"], {
      // ACP pre-graduated agents live in the standard EconomyOS environment.
      // Explicitly discard the obsolete app-dev/testnet flag so a stale shell
      // variable cannot silently route authentication to the wrong service.
      env: standardEnvironment,
      maxBuffer: 2 * 1024 * 1024,
    });

    return parseJsonOutput(stdout);
  };
}

export function offeringCreateArguments(input: {
  priceUsdc?: number;
  slaMinutes?: number;
} = {}): string[] {
  const priceUsdc = input.priceUsdc ?? 0.01;
  const slaMinutes = input.slaMinutes ?? 10;

  if (!Number.isFinite(priceUsdc) || priceUsdc <= 0) {
    throw new Error("ACP offering price must be positive");
  }

  if (!Number.isInteger(slaMinutes) || slaMinutes <= 0) {
    throw new Error("ACP offering SLA must be a positive integer");
  }

  return [
    "offering",
    "create",
    "--name",
    LATCH_ACP_OFFERING_NAME,
    "--description",
    "Buy operational telemetry through Telegraph and receive an Evidence-Gate decision with payment and receipt proof.",
    "--price-type",
    "fixed",
    "--price-value",
    priceUsdc.toFixed(2),
    "--sla-minutes",
    String(slaMinutes),
    "--requirements",
    ACP_REQUIREMENT_JSON_SCHEMA,
    "--deliverable",
    ACP_DELIVERABLE_JSON_SCHEMA,
    "--no-required-funds",
    "--no-hidden",
  ];
}

export function clientCreateJobArguments(input: {
  providerAddress: string;
  requirement: unknown;
  chainId: number;
}): string[] {
  if (!/^0x[0-9a-fA-F]{40}$/.test(input.providerAddress)) {
    throw new Error("ACP Provider address must be a valid EVM address");
  }

  return [
    "client",
    "create-job",
    "--provider",
    input.providerAddress,
    "--offering-name",
    LATCH_ACP_OFFERING_NAME,
    "--requirements",
    JSON.stringify(input.requirement),
    "--chain-id",
    chainId(input.chainId),
  ];
}

export function browseArguments(input: {
  query: string;
  chainIds?: number[];
  topK?: number;
}): string[] {
  const query = input.query.trim();

  if (!query) {
    throw new Error("ACP discovery query is required");
  }

  const args = ["browse", query];

  if (input.chainIds?.length) {
    args.push("--chain-ids", input.chainIds.join(","));
  }

  if (input.topK !== undefined) {
    if (!Number.isInteger(input.topK) || input.topK <= 0) {
      throw new Error("ACP discovery topK must be a positive integer");
    }
    args.push("--top-k", String(input.topK));
  }

  return args;
}

export function providerSetBudgetArguments(input: {
  jobId: string | number;
  amountUsdc: number;
  chainId: number;
}): string[] {
  return [
    "provider",
    "set-budget",
    "--job-id",
    jobId(input.jobId),
    "--amount",
    positiveAmount(input.amountUsdc, "ACP Provider budget"),
    "--chain-id",
    chainId(input.chainId),
  ];
}

export function clientFundArguments(input: {
  jobId: string | number;
  amountUsdc: number;
  chainId: number;
}): string[] {
  return [
    "client",
    "fund",
    "--job-id",
    jobId(input.jobId),
    "--amount",
    positiveAmount(input.amountUsdc, "ACP funding amount"),
    "--chain-id",
    chainId(input.chainId),
  ];
}

export function providerSubmitArguments(input: {
  jobId: string | number;
  deliverableUrl: string;
  chainId: number;
}): string[] {
  const url = new URL(input.deliverableUrl);

  if (url.protocol !== "https:") {
    throw new Error("ACP deliverable must use an HTTPS URL");
  }

  return [
    "provider",
    "submit",
    "--job-id",
    String(input.jobId),
    "--deliverable",
    url.toString(),
    "--chain-id",
    chainId(input.chainId),
  ];
}

export function clientCompleteArguments(input: {
  jobId: string | number;
  reason: string;
  chainId: number;
}): string[] {
  const reason = input.reason.trim();

  if (!reason) {
    throw new Error("ACP completion reason is required");
  }

  return [
    "client",
    "complete",
    "--job-id",
    jobId(input.jobId),
    "--chain-id",
    chainId(input.chainId),
    "--reason",
    reason,
  ];
}

export function jobHistoryArguments(input: {
  jobId: string | number;
  chainId: number;
}): string[] {
  return [
    "job",
    "history",
    "--job-id",
    jobId(input.jobId),
    "--chain-id",
    chainId(input.chainId),
  ];
}

export async function readAcpPreflight(
  execute: AcpCommandExecutor = createAcpCommandExecutor(),
) {
  // `agent list` is account-scoped and read-only. The other CLI surfaces are
  // active-agent scoped and may fail before a signer is safely configured.
  const agents = await execute([
    "agent",
    "list",
    "--page",
    "1",
    "--page-size",
    "10",
  ]);

  return {
    environment: VIRTUALS_ACP_ENVIRONMENT,
    cliVersion: VIRTUALS_ACP_CLI_VERSION,
    agents,
    safeToFund: false,
    nextGate: "confirm_current_pregraduated_signer_flow" as const,
  };
}
