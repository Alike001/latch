import "../packages/core/src/network.js";

const DEFAULT_WEB_ORIGIN = "https://latch-control-room.onrender.com";
const DEFAULT_PROVIDER_ORIGIN =
  "https://latch-telemetry-provider.onrender.com";
const REQUEST_TIMEOUT_MS = 90_000;
const MAX_READING_AGE_SECONDS = 120;

interface CheckResult {
  name: string;
  ok: boolean;
  status: number;
  latencyMs: number;
  detail: string;
}

function origin(value: string | undefined, fallback: string): string {
  const parsed = new URL(value?.trim() || fallback);

  if (parsed.protocol !== "https:") {
    throw new Error(`Public verification requires HTTPS: ${parsed.toString()}`);
  }

  return parsed.toString().replace(/\/$/, "");
}

async function request(
  name: string,
  url: string,
  validate: (response: Response, body: unknown) => string,
): Promise<CheckResult> {
  const startedAt = performance.now();
  const response = await fetch(url, {
    headers: { Accept: "application/json, text/html;q=0.9" },
    signal: AbortSignal.timeout(REQUEST_TIMEOUT_MS),
  });
  const contentType = response.headers.get("content-type") ?? "";
  const body = contentType.includes("application/json")
    ? await response.json()
    : await response.text();
  const detail = validate(response, body);

  return {
    name,
    ok: true,
    status: response.status,
    latencyMs: Math.round(performance.now() - startedAt),
    detail,
  };
}

function record(value: unknown): Record<string, unknown> {
  if (typeof value !== "object" || value === null || Array.isArray(value)) {
    throw new Error("Expected a JSON object");
  }

  return value as Record<string, unknown>;
}

async function main(): Promise<void> {
  const web = origin(process.env.LATCH_PUBLIC_WEB_URL, DEFAULT_WEB_ORIGIN);
  const provider = origin(
    process.env.LATCH_PUBLIC_PROVIDER_URL,
    DEFAULT_PROVIDER_ORIGIN,
  );

  const checks = await Promise.all([
    request("control-room health", `${web}/health`, (response, body) => {
      const value = record(body);

      if (
        response.status !== 200 ||
        value.ok !== true ||
        value.service !== "latch-control-room"
      ) {
        throw new Error("Control-room health contract failed");
      }

      return "healthy";
    }),
    request("control-room page", `${web}/control-room`, (response, body) => {
      if (
        response.status !== 200 ||
        typeof body !== "string" ||
        !body.includes("Trust the evidence")
      ) {
        throw new Error("Control-room reviewer page is unavailable");
      }

      return "reviewer UI available";
    }),
    request("provider health", `${provider}/health`, (response, body) => {
      const value = record(body);

      if (
        response.status !== 200 ||
        value.ok !== true ||
        value.intent !== "SENSOR_TELEMETRY_VERIFY_GENERAL"
      ) {
        throw new Error("Provider health contract failed");
      }

      return "canonical Intent available";
    }),
    request(
      "provider canonical telemetry",
      `${provider}/telemetry?sensor=cold-zone-b-temp&metric=temperature`,
      (response, body) => {
        const value = record(body);

        if (
          response.status !== 200 ||
          value.sensor !== "cold-zone-b-temp" ||
          value.metric !== "temperature" ||
          value.unit !== "C" ||
          typeof value.value !== "number" ||
          !Number.isFinite(value.value) ||
          value.integrity !== "verified" ||
          typeof value.observed_at !== "string"
        ) {
          throw new Error("Provider returned non-canonical telemetry");
        }

        const observedAt = new Date(value.observed_at);
        const ageSeconds = (Date.now() - observedAt.getTime()) / 1000;

        if (
          !Number.isFinite(observedAt.getTime()) ||
          ageSeconds < 0 ||
          ageSeconds > MAX_READING_AGE_SECONDS
        ) {
          throw new Error(`Provider telemetry is not fresh (${ageSeconds}s)`);
        }

        return `${value.value} C; age ${ageSeconds.toFixed(1)}s; integrity verified`;
      },
    ),
    request(
      "provider privacy refusal",
      `${provider}/telemetry?sensor=internal-motor-current&metric=current`,
      (response, body) => {
        const value = record(body);
        const error = record(value.error);

        if (
          response.status !== 404 ||
          error.code !== "sensor_not_shareable"
        ) {
          throw new Error("Provider did not preserve the sensor privacy boundary");
        }

        return "unknown/private sensor refused without telemetry disclosure";
      },
    ),
  ]);

  process.stdout.write(
    `${JSON.stringify({
      ok: true,
      verifiedAt: new Date().toISOString(),
      mode: "read_only_no_payment",
      web,
      provider,
      checks,
    }, null, 2)}\n`,
  );
}

void main().catch((error) => {
  process.stderr.write(
    `${JSON.stringify({
      ok: false,
      verifiedAt: new Date().toISOString(),
      mode: "read_only_no_payment",
      error: error instanceof Error ? error.message : String(error),
    }, null, 2)}\n`,
  );
  process.exitCode = 1;
});
