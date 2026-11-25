import { execFile } from "node:child_process";
import { promisify } from "node:util";

import {
  ACP_DELIVERABLE_JSON_SCHEMA,
  ACP_REQUIREMENT_JSON_SCHEMA,
  LATCH_ACP_OFFERING_NAME,
} from "./contract.js";

const execFileAsync = promisify(execFile);

export const VIRTUALS_TESTNET_CHAIN_ID = 84_532;
export const VIRTUALS_ACP_CLI_VERSION = "1.0.40";

export type AcpCommandExecutor = (
  args: string[],
) => Promise<unknown>;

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

  return async (args) => {
    const { stdout } = await execFileAsync(binary, [...args, "--json"], {
      env: {
        ...environment,
        IS_TESTNET: "true",
      },
      maxBuffer: 2 * 1024 * 1024,
    });

    return parseJsonOutput(stdout);
  };
}

export function offeringCreateArguments(input: {
  priceUsdc?: number;
  slaMinutes?: number;
} = {}): string[] {
  const priceUsdc = input.priceUsdc ?? 0.03;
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
  chainId?: number;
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
    String(input.chainId ?? VIRTUALS_TESTNET_CHAIN_ID),
  ];
}

export function providerSubmitArguments(input: {
  jobId: string | number;
  deliverableUrl: string;
  chainId?: number;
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
    String(input.chainId ?? VIRTUALS_TESTNET_CHAIN_ID),
  ];
}

export async function readAcpPreflight(
  execute: AcpCommandExecutor = createAcpCommandExecutor(),
) {
  const [agent, chains, balance, offerings] = await Promise.all([
    execute(["agent", "whoami"]),
    execute(["chain", "list"]),
    execute(["wallet", "balance"]),
    execute(["offering", "list"]),
  ]);

  return {
    environment: "virtuals_testnet" as const,
    cliVersion: VIRTUALS_ACP_CLI_VERSION,
    agent,
    chains,
    balance,
    offerings,
  };
}
