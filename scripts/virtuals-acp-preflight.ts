import { readAcpPreflight } from "../integrations/virtuals-acp/src/acp-cli.js";

async function main(): Promise<void> {
  try {
    const result = await readAcpPreflight();
    process.stdout.write(`${JSON.stringify(result, null, 2)}\n`);
  } catch (error) {
    const message = error instanceof Error ? error.message : String(error);

    process.stderr.write(
      [
        "Virtuals ACP preflight failed.",
        "Install @virtuals-protocol/acp-cli@1.0.40 and complete standard app.virtuals.io authentication first.",
        "Do not set IS_TESTNET=true; that obsolete route targets app-dev.virtuals.io.",
        "No ACP job or payment was created.",
        `Cause: ${message}`,
      ].join("\n") + "\n",
    );
    process.exitCode = 1;
  }
}

void main();
