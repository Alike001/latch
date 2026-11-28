import { execFile } from "node:child_process";
import { promisify } from "node:util";

import { AcpTelemetryDeliverableSchema, type AcpTelemetryDeliverable } from "./contract.js";

const execFileAsync = promisify(execFile);

/** Uses the locally authenticated GitHub CLI without printing its token. */
export async function loadGitHubGistToken(): Promise<string> {
  const { stdout } = await execFileAsync("gh", ["auth", "token"], {
    maxBuffer: 16 * 1024,
  });
  const token = stdout.trim();
  if (!token) throw new Error("GitHub CLI did not return an authenticated token");
  return token;
}

/** Publish an unlisted, publicly readable result without touching repo main. */
export function createGistPublisher(options: {
  token: string;
  fetchImpl?: typeof fetch;
}) {
  const token = options.token.trim();
  if (!token) throw new Error("Gist publishing requires a GitHub token");
  const fetchImpl = options.fetchImpl ?? fetch;

  return async (input: AcpTelemetryDeliverable): Promise<string> => {
    const deliverable = AcpTelemetryDeliverableSchema.parse(input);
    const filename = `latch-acp-${deliverable.acp.chainId}-${deliverable.acp.jobId}.json`;
    const response = await fetchImpl("https://api.github.com/gists", {
      method: "POST",
      headers: {
        Accept: "application/vnd.github+json",
        Authorization: `Bearer ${token}`,
        "Content-Type": "application/json",
        "X-GitHub-Api-Version": "2022-11-28",
      },
      body: JSON.stringify({
        description: `Latch ACP verified telemetry job ${deliverable.acp.jobId}`,
        public: false,
        files: { [filename]: { content: JSON.stringify(deliverable, null, 2) } },
      }),
      signal: AbortSignal.timeout(20_000),
    });

    if (response.status !== 201) {
      throw new Error(`GitHub Gist publication failed: HTTP ${response.status}`);
    }

    const result = await response.json() as {
      files?: Record<string, { raw_url?: string }>;
    };
    const url = new URL(result.files?.[filename]?.raw_url ?? "");
    if (url.protocol !== "https:" || url.hostname !== "gist.githubusercontent.com") {
      throw new Error("Gist publication did not return a GitHub raw HTTPS URL");
    }

    return url.toString();
  };
}
