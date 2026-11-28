import { createPublicClient, http, type Address, type Hex } from "viem";
import { base } from "viem/chains";

export interface AcpFundingProof {
  chainId: 8453;
  jobId: string;
  clientAddress: Address;
  amountUusdc: bigint;
  transactionHash: Hex;
  blockNumber: bigint;
}

type FundingLog = {
  args: { jobId?: bigint; client?: Address; amount?: bigint };
  transactionHash: Hex | null;
  blockNumber: bigint | null;
};

/** Match the onchain escrow event, never a chat event or a guessed tx hash. */
export function matchFundingLog(input: {
  jobId: string;
  clientAddress: Address;
  amountUusdc: bigint;
}, logs: FundingLog[]): AcpFundingProof {
  const matches = logs.filter((log) =>
    log.args.jobId === BigInt(input.jobId) &&
    log.args.client?.toLowerCase() === input.clientAddress.toLowerCase() &&
    log.args.amount === input.amountUusdc &&
    /^0x[0-9a-fA-F]{64}$/.test(log.transactionHash ?? "") &&
    log.blockNumber !== null
  );

  if (matches.length !== 1) {
    throw new Error(`Expected one onchain ACP funding event; found ${matches.length}`);
  }

  return {
    chainId: 8453,
    jobId: input.jobId,
    clientAddress: input.clientAddress,
    amountUusdc: input.amountUusdc,
    transactionHash: matches[0].transactionHash as Hex,
    blockNumber: matches[0].blockNumber as bigint,
  };
}

export async function findBaseFundingProof(input: {
  jobId: string;
  clientAddress: Address;
  amountUusdc: bigint;
  rpcUrl?: string;
  lookbackBlocks?: bigint;
}): Promise<AcpFundingProof> {
  if (!/^[0-9]+$/.test(input.jobId) || input.amountUusdc <= 0n) {
    throw new Error("Invalid ACP funding search parameters");
  }

  const lookback = input.lookbackBlocks ?? 1_800n;
  if (lookback < 1n || lookback > 100_000n) {
    throw new Error("ACP funding lookback is outside the permitted range");
  }

  const client = createPublicClient({
    chain: base,
    transport: http(input.rpcUrl ?? "https://mainnet.base.org"),
  });
  const latest = await client.getBlockNumber();
  const fromBlock = latest > lookback ? latest - lookback : 0n;
  const { ACP_ABI, ACP_CONTRACT_ADDRESSES } = await import("@virtuals-protocol/acp-node-v2");
  const event = ACP_ABI.find((item) => item.type === "event" && item.name === "JobFunded");
  if (!event) throw new Error("ACP SDK does not expose JobFunded ABI");

  const logs = await client.getLogs({
    address: ACP_CONTRACT_ADDRESSES[base.id] as Address,
    event,
    args: { jobId: BigInt(input.jobId), client: input.clientAddress },
    fromBlock,
    toBlock: "latest",
  });

  return matchFundingLog(input, logs);
}
