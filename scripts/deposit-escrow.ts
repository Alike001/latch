import "../packages/core/src/network.js";

import { readFileSync, statSync } from "node:fs";
import { homedir } from "node:os";
import { join } from "node:path";
import { parseArgs } from "node:util";
import { createPublicClient, createWalletClient, http, parseAbi } from "viem";
import { privateKeyToAccount } from "viem/accounts";
import { sepolia } from "viem/chains";

// Moves test USDC from the local Telegraph wallet into its Telegraph escrow.
const USDC = "0xcc194e1a843B658526D0D5C431f670028582Ae17";
const DIAMOND = "0x72a70e949362670Bf8bceAd24eFC5b8f950aa08b";
const MAX_UUSDC = 2_000_000n;
const ABI = parseAbi([
  "function approve(address spender, uint256 amount) returns (bool)",
  "function balanceOf(address) view returns (uint256)",
  "function depositUSDC(uint256 amount)",
]);

async function main(): Promise<void> {
  const { values } = parseArgs({ options: { amount: { type: "string" } } });

  if (!/^\d+(\.\d{1,6})?$/.test(values.amount ?? "")) {
    throw new Error("Usage: npm run wallet:deposit -- --amount=0.30");
  }

  const amount = BigInt(Math.round(Number(values.amount) * 1_000_000));

  if (amount <= 0n || amount > MAX_UUSDC) {
    throw new Error("Amount must be above 0 and at most 2 test USDC");
  }

  const file = join(
    process.env.TELEGRAPH_WALLET_HOME ?? join(homedir(), ".telegraph"),
    "wallet.json",
  );

  if (process.platform !== "win32" && (statSync(file).mode & 0o077) !== 0) {
    throw new Error("Wallet file must have mode 600");
  }

  const account = privateKeyToAccount(
    JSON.parse(readFileSync(file, "utf8")).privateKey,
  );
  const transport = http(
    process.env.SEPOLIA_RPC_URL ?? "https://ethereum-sepolia-rpc.publicnode.com",
    { retryCount: 6, timeout: 30_000 },
  );
  const reader = createPublicClient({ chain: sepolia, transport });
  const writer = createWalletClient({ account, chain: sepolia, transport });

  if ((await reader.getChainId()) !== sepolia.id) {
    throw new Error("Deposits run only on Ethereum Sepolia");
  }

  const balance = await reader.readContract({
    address: USDC,
    abi: ABI,
    functionName: "balanceOf",
    args: [account.address],
  });

  if (balance < amount) {
    throw new Error(`Wallet holds only ${Number(balance) / 1_000_000} test USDC`);
  }

  for (const call of [
    { address: USDC, functionName: "approve", args: [DIAMOND, amount] },
    { address: DIAMOND, functionName: "depositUSDC", args: [amount] },
  ] as const) {
    const { request } = await reader.simulateContract({
      account,
      abi: ABI,
      ...call,
    } as any);
    const hash = await writer.writeContract(request as any);
    const receipt = await reader.waitForTransactionReceipt({
      hash,
      confirmations: 2,
    });

    if (receipt.status !== "success") {
      throw new Error(`${call.functionName} reverted: ${hash}`);
    }

    console.log(`${call.functionName} ${hash}`);
  }
}

main().catch((error) => {
  console.error(error?.shortMessage ?? error?.message ?? String(error));
  process.exit(1);
});
