import { mkdirSync, readFileSync, statSync, writeFileSync } from "node:fs";
import { homedir } from "node:os";
import { join } from "node:path";
import {
  ACP_ABI,
  ACP_CONTRACT_ADDRESSES,
  EvmAcpClient,
  USDC_ADDRESSES,
  ViemProviderAdapter,
} from "@virtuals-protocol/acp-node-v2";
import {
  createPublicClient,
  createWalletClient,
  http,
  parseAbi,
  type Address,
  type Call,
  type Hex,
} from "viem";
import { generatePrivateKey, privateKeyToAccount } from "viem/accounts";
import { baseSepolia } from "viem/chains";

export const ACP_TESTNET_CHAIN_ID = baseSepolia.id;
export const ACP_TESTNET_CONTRACT = ACP_CONTRACT_ADDRESSES[
  baseSepolia.id
] as Address;
export const ACP_TESTNET_USDC = USDC_ADDRESSES[baseSepolia.id] as Address;
export const JOB_STATUS = [
  "open",
  "funded",
  "submitted",
  "completed",
  "rejected",
  "expired",
] as const;

const USDC_ABI = parseAbi([
  "function mint(address to, uint256 amount)",
  "function balanceOf(address) view returns (uint256)",
]);

/** A throwaway Base Sepolia key per role, kept outside the repository. */
export function loadTestnetAccount(role: "buyer" | "seller") {
  const directory = join(homedir(), ".config", "latch", "acp-testnet");
  const file = join(directory, `${role}.json`);
  mkdirSync(directory, { recursive: true, mode: 0o700 });

  try {
    writeFileSync(file, JSON.stringify({ privateKey: generatePrivateKey() }), {
      flag: "wx",
      mode: 0o600,
    });
  } catch (error) {
    if ((error as NodeJS.ErrnoException).code !== "EEXIST") {
      throw error;
    }
  }

  if ((statSync(file).mode & 0o077) !== 0) {
    throw new Error(`${role} key file must have mode 600`);
  }

  return privateKeyToAccount(JSON.parse(readFileSync(file, "utf8")).privateKey);
}

export type TestnetAccount = ReturnType<typeof privateKeyToAccount>;

/** Official ACP SDK client over an ordinary wallet, limited to Base Sepolia. */
export async function connectAcp(
  account: TestnetAccount,
  rpcUrl = process.env.BASE_SEPOLIA_RPC_URL ?? "https://sepolia.base.org",
) {
  const transport = http(rpcUrl, { retryCount: 6, timeout: 30_000 });
  const reader = createPublicClient({ chain: baseSepolia, transport });
  const writer = createWalletClient({ account, chain: baseSepolia, transport });

  if ((await reader.getChainId()) !== baseSepolia.id) {
    throw new Error("ACP testnet jobs run only on Base Sepolia");
  }

  async function confirmed(hash: Hex): Promise<Hex> {
    const receipt = await reader.waitForTransactionReceipt({
      hash,
      timeout: 120_000,
    });

    if (receipt.status !== "success") {
      throw new Error(`Transaction reverted: ${hash}`);
    }

    return hash;
  }

  class LocalProvider extends ViemProviderAdapter {
    constructor() {
      super("latch-local-wallet");
    }
    override async getAddress() {
      return account.address;
    }
    override async getSupportedChainIds() {
      return [baseSepolia.id];
    }
    override async sendCalls(_chainId: number, calls: Call[]) {
      const hashes: Hex[] = [];

      for (const call of calls) {
        hashes.push(
          await confirmed(
            await writer.sendTransaction({
              to: call.to as Address,
              data: call.data as Hex,
            }),
          ),
        );
      }

      return hashes.length === 1 ? hashes[0]! : hashes;
    }
    override async getTransactionReceipt(_chainId: number, hash: Address) {
      return reader.getTransactionReceipt({ hash });
    }
    override async readContract(_chainId: number, params: any) {
      return reader.readContract(params);
    }
  }

  const client = await EvmAcpClient.create({
    contractAddresses: { [baseSepolia.id]: ACP_TESTNET_CONTRACT },
    provider: new LocalProvider(),
  });

  async function send(
    prepared: Awaited<ReturnType<typeof client.createJob>>,
  ): Promise<Hex> {
    const hash = await client.submitPrepared(baseSepolia.id, [prepared] as any);
    return (Array.isArray(hash) ? hash[0] : hash) as Hex;
  }

  return {
    address: account.address,
    client,
    reader,
    send,
    jobCounter: () =>
      reader.readContract({
        address: ACP_TESTNET_CONTRACT,
        abi: ACP_ABI,
        functionName: "jobCounter",
      }) as Promise<bigint>,
    async job(id: bigint) {
      const job = await client.getJob(baseSepolia.id, String(id));

      if (!job) {
        throw new Error(`ACP job ${id} does not exist`);
      }

      return { ...job, state: JOB_STATUS[Number(job.status)] ?? "unknown" };
    },
    usdc: (owner: Address) =>
      reader.readContract({
        address: ACP_TESTNET_USDC,
        abi: USDC_ABI,
        functionName: "balanceOf",
        args: [owner],
      }),
    /** The ACP test USDC can be minted by anyone. It has no value. */
    async mintTestUsdc(amount: bigint) {
      return confirmed(
        await writer.writeContract({
          address: ACP_TESTNET_USDC,
          abi: USDC_ABI,
          functionName: "mint",
          args: [account.address, amount],
        }),
      );
    },
    /** The single event of a kind for one job since a block. */
    async event(
      eventName: "JobFunded" | "JobSubmitted" | "PaymentReleased" | "Refunded",
      jobId: bigint,
      fromBlock: bigint,
    ) {
      const logs = (await reader.getContractEvents({
        address: ACP_TESTNET_CONTRACT,
        abi: ACP_ABI,
        eventName,
        args: { jobId } as any,
        fromBlock,
        toBlock: "latest",
      })) as any[];

      if (logs.length !== 1) {
        throw new Error(`Expected one ${eventName} event, found ${logs.length}`);
      }

      return logs[0]!;
    },
  };
}

export type AcpConnection = Awaited<ReturnType<typeof connectAcp>>;

export async function waitFor<T>(
  label: string,
  read: () => Promise<T | null>,
  timeoutMs = 300_000,
): Promise<T> {
  const deadline = Date.now() + timeoutMs;

  while (Date.now() < deadline) {
    const value = await read().catch(() => null);

    if (value !== null) {
      return value;
    }

    await new Promise((resolve) => setTimeout(resolve, 2_000));
  }

  throw new Error(`Timed out waiting for ${label}`);
}
