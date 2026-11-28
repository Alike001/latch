import { base } from "viem/chains";
import {
  BUYER_ADDRESS,
  BUYER_WALLET_ID,
  SELLER_ADDRESS,
  SELLER_WALLET_ID,
  readPrivateFile,
} from "../integrations/virtuals-acp/src/runtime-config.js";

async function main(): Promise<void> {
  const { AcpAgent, PrivyAlchemyEvmProviderAdapter } = await import("@virtuals-protocol/acp-node-v2");
  const identities = [
    { name: "seller", address: SELLER_ADDRESS, walletId: SELLER_WALLET_ID, fileEnv: "LATCH_ACP_SELLER_SIGNER_FILE" },
    { name: "buyer", address: BUYER_ADDRESS, walletId: BUYER_WALLET_ID, fileEnv: "LATCH_ACP_BUYER_SIGNER_FILE" },
  ] as const;

  for (const identity of identities) {
    const signerPrivateKey = await readPrivateFile(identity.fileEnv);
    const agent = await AcpAgent.create({
      evmProvider: await PrivyAlchemyEvmProviderAdapter.create({
        walletAddress: identity.address,
        walletId: identity.walletId,
        signerPrivateKey,
        chains: [base],
      }),
    });
    const registered = await agent.getMe();
    if (registered.walletAddress.toLowerCase() !== identity.address) {
      throw new Error(`Virtuals ${identity.name} authentication returned another wallet`);
    }
    console.log(`Virtuals ${identity.name} authenticated read-only: ${registered.name}`);
  }
}

void main().catch((error: unknown) => {
  console.error(`Virtuals ACP read-only auth check failed: ${error instanceof Error ? error.message : "unknown error"}`);
  process.exitCode = 1;
});
