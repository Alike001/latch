import { readFile, realpath, stat } from "node:fs/promises";
import { relative } from "node:path";

export const ACP_BASE_CHAIN_ID = 8453;
export const SELLER_ADDRESS = "0xb72c491988e3abd48537f8f80816f131a22441e3" as const;
export const SELLER_WALLET_ID = "iic1x8byet2tgnwylhocqbhk";
export const BUYER_ADDRESS = "0x7788f8bbb016cf1872723fee5ae20fb6478cf186" as const;
export const BUYER_WALLET_ID = "p73rdp2rni443ykhxjppcvu9";

export function requireLiveJobAuthority(): void {
  if (process.env.LATCH_ACP_LIVE_JOB !== "1" || process.env.LATCH_LIVE_PAID !== "1") {
    throw new Error("A live ACP job requires LATCH_ACP_LIVE_JOB=1 and LATCH_LIVE_PAID=1");
  }
}

/** Read dashboard signer/token material from a user-owned file outside the repo. */
export async function readPrivateFile(envName: string): Promise<string> {
  const path = process.env[envName];
  if (!path) throw new Error(`${envName} must name a private local file`);
  const resolved = await realpath(path);
  const repoRelative = relative(process.cwd(), resolved);
  if (repoRelative === "" || (!repoRelative.startsWith("..") && !repoRelative.startsWith("/"))) {
    throw new Error(`${envName} must point outside the repository`);
  }
  const metadata = await stat(resolved);
  if (!metadata.isFile() || (metadata.mode & 0o077) !== 0 ||
      (process.getuid && metadata.uid !== process.getuid())) {
    throw new Error(`${envName} must be a user-owned file with mode 600`);
  }
  const value = (await readFile(resolved, "utf8")).trim();
  if (!value) throw new Error(`${envName} is empty`);
  return value;
}
