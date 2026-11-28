import { randomBytes } from "node:crypto";
import { base } from "viem/chains";
import {
  ACP_BASE_CHAIN_ID,
  BUYER_ADDRESS,
  BUYER_WALLET_ID,
  SELLER_ADDRESS,
  SELLER_WALLET_ID,
  readPrivateFile,
  validatePrivyP256Key,
} from "../integrations/virtuals-acp/src/runtime-config.js";

async function main(): Promise<void> {
  const selectedRole = process.argv[2];
  if (selectedRole && selectedRole !== "seller" && selectedRole !== "buyer") {
    throw new Error("Optional role must be seller or buyer");
  }
  const { AcpAgent, PrivyAlchemyEvmProviderAdapter } = await import("@virtuals-protocol/acp-node-v2");
  const identities = [
    { name: "seller", address: SELLER_ADDRESS, walletId: SELLER_WALLET_ID, fileEnv: "LATCH_ACP_SELLER_SIGNER_FILE" },
    { name: "buyer", address: BUYER_ADDRESS, walletId: BUYER_WALLET_ID, fileEnv: "LATCH_ACP_BUYER_SIGNER_FILE" },
  ] as const;

  for (const identity of identities.filter((item) => !selectedRole || item.name === selectedRole)) {
    const signerPrivateKey = validatePrivyP256Key(await readPrivateFile(identity.fileEnv));
    const adapter = await PrivyAlchemyEvmProviderAdapter.create({
      walletAddress: identity.address,
      walletId: identity.walletId,
      signerPrivateKey,
      chains: [base],
    });
    // This calls Privy's sign-message endpoint with the dashboard authorization
    // key. A public registry lookup alone would not prove the signer works.
    const signature = await adapter.signMessage(
      ACP_BASE_CHAIN_ID,
      `Latch read-only signer check ${randomBytes(16).toString("hex")}`,
    );
    if (!/^0x[0-9a-fA-F]+$/.test(signature)) {
      throw new Error(`Virtuals ${identity.name} signer returned no valid signature`);
    }
    const agent = await AcpAgent.create({ evmProvider: adapter });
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
