import { mkdir, open } from "node:fs/promises";
import {
  SIGNER_DIRECTORY,
  signerFilePath,
  validatePrivyP256Key,
} from "../integrations/virtuals-acp/src/runtime-config.js";

function readHiddenLine(prompt: string): Promise<string> {
  if (!process.stdin.isTTY || !process.stdin.setRawMode) {
    throw new Error("Run this command in your own interactive terminal");
  }
  return new Promise((resolve, reject) => {
    const input = process.stdin;
    const priorRaw = input.isRaw;
    let value = "";
    const finish = (result?: string, error?: Error) => {
      input.off("data", onData);
      input.setRawMode(priorRaw);
      input.pause();
      process.stderr.write("\n");
      if (error) reject(error);
      else resolve(result ?? "");
    };
    const onData = (chunk: Buffer) => {
      for (const character of chunk.toString("utf8")) {
        if (character === "\u0003") {
          finish(undefined, new Error("Cancelled"));
          return;
        }
        if (character === "\r" || character === "\n") {
          finish(value.replaceAll("\u001b[200~", "").replaceAll("\u001b[201~", ""));
          return;
        }
        if (character === "\u007f" || character === "\b") value = value.slice(0, -1);
        else value += character;
      }
    };
    process.stderr.write(`${prompt}\nInput is hidden. Paste the one-line key, then press Enter: `);
    input.setRawMode(true);
    input.on("data", onData);
    input.resume();
  });
}

async function main(): Promise<void> {
  const role = process.argv[2];
  if (role !== "seller" && role !== "buyer") {
    throw new Error("Choose the seller or buyer key command");
  }
  const path = signerFilePath(role);
  const input = await readHiddenLine(`Save the NEW Virtuals ${role} P-256 signer key.`);
  const key = validatePrivyP256Key(input);
  await mkdir(SIGNER_DIRECTORY, { recursive: true, mode: 0o700 });
  const file = await open(path, "wx", 0o600);
  try {
    await file.writeFile(`${key}\n`);
  } finally {
    await file.close();
  }
  console.log(`Saved ${role} signer key to ${path} with mode 600`);
}

void main().catch((error: unknown) => {
  console.error(`Signer setup failed: ${error instanceof Error ? error.message : "unknown error"}`);
  process.exitCode = 1;
});
