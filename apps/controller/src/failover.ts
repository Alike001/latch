import type { TelemetryAcquirer } from "./index.js";

/**
 * Turns an ordered Provider list into one acquirer so that each REBUY goes to
 * the next Provider instead of asking the one that just failed again.
 *
 * Every Provider is tried at most once. The caller's attempt limit should not
 * exceed the number of Providers.
 */
export function createFailoverAcquirer(
  acquirers: readonly TelemetryAcquirer[],
): TelemetryAcquirer {
  if (acquirers.length === 0) {
    throw new Error("failover requires at least one Provider");
  }

  let next = 0;

  return async (request) => {
    const acquire = acquirers[next];

    if (!acquire) {
      throw new Error("all configured Providers were already tried");
    }

    next += 1;
    return acquire(request);
  };
}
