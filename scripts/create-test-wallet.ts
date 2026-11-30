import { mkdirSync, writeFileSync } from "node:fs";
import { homedir } from "node:os";
import { join } from "node:path";
import { generatePrivateKey, privateKeyToAccount } from "viem/accounts";

// Creates a throwaway testnet wallet. Never prints the key and never replaces
// an existing wallet.
const home = process.env.TELEGRAPH_WALLET_HOME ?? join(homedir(), ".telegraph");
const file = join(home, "wallet.json");
const privateKey = generatePrivateKey();

mkdirSync(home, { recursive: true, mode: 0o700 });

try {
  writeFileSync(file, JSON.stringify({ privateKey }), { flag: "wx", mode: 0o600 });
  console.log(`Created ${file}`);
  console.log(`Address: ${privateKeyToAccount(privateKey).address}`);
} catch (error) {
  console.error(
    (error as NodeJS.ErrnoException).code === "EEXIST"
      ? `${file} already exists and was left unchanged`
      : `Could not create ${file}`,
  );
  process.exitCode = 1;
}
