import {
  evaluateTelemetry,
  type EvidenceDecision,
  type TelemetryRequest,
} from "../../../packages/core/src/index.js";

const PROVIDER = "https://latch-telemetry-provider.onrender.com";
// A sleeping free-tier Provider can take most of a minute to wake.
const TIMEOUT_MS = 75_000;
const MAX_CONCURRENT = 8;

export interface LiveCheckResult {
  reading: Record<string, unknown> | null;
  providerStatus: number | null;
  providerMessage: string | null;
  latencyMs: number;
  decision: EvidenceDecision;
  purchased: false;
}

/**
 * Reads a real sensor straight from the Latch Provider and judges it with the
 * Evidence Gate. Nothing is bought, so this is not a Telegraph purchase.
 */
export function createLiveCheck(
  fetchImpl: typeof fetch = fetch,
  now: () => Date = () => new Date(),
): (request: TelemetryRequest) => Promise<LiveCheckResult> {
  let running = 0;

  return async (request) => {
    if (running >= MAX_CONCURRENT) {
      throw new Error("Too many live checks are running. Try again shortly.");
    }

    running += 1;
    const startedAt = Date.now();
    let reading: Record<string, unknown> | null = null;
    let providerStatus: number | null = null;
    let providerMessage: string | null = null;

    try {
      const query = new URLSearchParams({
        sensor: request.sensor,
        metric: request.metric,
      });
      const response = await fetchImpl(`${PROVIDER}/telemetry?${query}`, {
        signal: AbortSignal.timeout(TIMEOUT_MS),
      });
      const body = (await response.json()) as any;
      providerStatus = response.status;

      if (response.ok && typeof body === "object" && body !== null) {
        reading = {
          sensor: body.sensor,
          metric: body.metric,
          value: body.value,
          unit: body.unit,
          observedAt: body.observed_at,
          source: body.source,
        };
      } else {
        providerMessage = String(body?.error?.message ?? "Provider refused").slice(0, 200);
      }
    } catch {
      providerMessage = "The Provider could not be reached.";
    } finally {
      running -= 1;
    }

    return {
      reading,
      providerStatus,
      providerMessage,
      latencyMs: Date.now() - startedAt,
      decision: evaluateTelemetry(request, reading, {
        now: now(),
        canRetry: false,
      }),
      purchased: false,
    };
  };
}
