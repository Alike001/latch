import { describe, expect, it } from "vitest";

import {
  createFailoverAcquirer,
  recoverTaskTelemetryWithSpendAuthority,
  SpendAuthoritySession,
} from "../src/index.js";
import { createPinnedTelegraphEscrowAcquirer } from "../src/telegraph-escrow.js";

const NOW = new Date("2026-11-30T09:00:00.000Z");
const request = {
  sensor: "buoy",
  metric: "sea temperature",
  acceptedUnits: ["C"],
  maxAgeSeconds: 3600,
  plausibleRange: { min: -5, max: 40 },
  requireIntegrity: false,
};
const good = {
  sensor: "buoy",
  metric: "sea temperature",
  value: 10.7,
  unit: "C",
  observed_at: "2026-11-30T08:50:00.000Z",
};

function challenge(price = "$0.01", amount = "10000") {
  return new Response(
    JSON.stringify({
      accepts: [
        {
          scheme: "escrow",
          network: "eip155:11155111",
          price,
          payTo: "0x1",
          extra: {
            message: `Amount: ${amount} uUSDC {from}{nonce}{validAfter}{validBefore}`,
          },
        },
      ],
    }),
    { status: 402 },
  );
}

function paid(minerId: string, body: object, receipt: object = { amount_uusdc: "10000" }) {
  return new Response(
    JSON.stringify({ miner_id: minerId, cost_usd: 0.01, ...body }),
    {
      status: 200,
      headers: {
        "x-payment-response": Buffer.from(JSON.stringify(receipt)).toString("base64"),
      },
    },
  );
}

function harness(
  answer: (minerId: string) => Response,
  options: { cap?: number; providers?: string[]; quote?: () => Response } = {},
) {
  const signed: string[] = [];
  const providers = options.providers ?? ["1", "2"];
  const fetchImpl = (async (url: string, init: RequestInit) => {
    const minerId = String(url).split("/").at(-1)!;

    if (!(init.headers as Record<string, string>)["X-PAYMENT"]) {
      return (options.quote ?? challenge)();
    }

    signed.push(minerId);
    return answer(minerId);
  }) as unknown as typeof fetch;
  const authority = new SpendAuthoritySession({
    maxPerPurchaseUusdc: 10_000,
    maxAttemptsPerCapability: providers.length,
    maxSessionSpendUusdc: options.cap ?? 20_000,
    authorized: true,
  });
  const run = () =>
    recoverTaskTelemetryWithSpendAuthority({
      task: {
        id: "t",
        machineId: "m",
        name: "n",
        state: "RUNNING",
        requiredTelemetry: [{ sensor: request.sensor, metric: request.metric }],
      },
      request,
      localReading: null,
      authority,
      plannedPriceUusdc: 10_000,
      context: { now: NOW },
      acquire: createFailoverAcquirer(
        providers.map((minerId) =>
          createPinnedTelegraphEscrowAcquirer({
            signer: { address: "0x1", signMessage: async () => "0x2" },
            minerId,
            fetchImpl,
          }),
        ),
      ),
    });

  return { run, signed, authority };
}

describe("payment accounting", () => {
  it("counts a paid answer with no usable result and stops at the session cap", async () => {
    const h = harness((id) => paid(id, { result: null }), { cap: 10_000 });
    const result = await h.run();

    expect(h.signed).toEqual(["1"]);
    expect(result.spendState.spentUusdc).toBe(10_000);
    expect(result.purchases).toHaveLength(1);
    expect(result.finalDecision.action).toBe("HOLD");
  });

  it("counts a dropped connection after signing as spent", async () => {
    const h = harness(
      () => {
        throw new Error("ECONNRESET");
      },
      { cap: 10_000 },
    );
    const result = await h.run();

    expect(h.signed).toEqual(["1"]);
    expect(result.spendState.spentUusdc).toBe(10_000);
    expect(result.spendState.reservedUusdc).toBe(0);
    expect(result.finalDecision.action).toBe("HOLD");
  });

  it("counts a non-JSON gateway 5xx as spent", async () => {
    const h = harness(() => new Response("bad gateway", { status: 502 }), {
      cap: 10_000,
    });

    expect((await h.run()).spendState.spentUusdc).toBe(10_000);
    expect(h.signed).toHaveLength(1);
  });

  it("counts a proxy error as spent even when it is JSON", async () => {
    const h = harness(
      () => new Response(JSON.stringify({ error: "origin", status: 520 }), { status: 520 }),
      { cap: 10_000 },
    );

    expect((await h.run()).spendState.spentUusdc).toBe(10_000);
    expect(h.signed).toHaveLength(1);
  });

  it("releases money when Telegraph itself refuses the ask without a receipt", async () => {
    const h = harness((id) =>
      id === "1"
        ? new Response(JSON.stringify({ error: "upstream failed" }), { status: 500 })
        : paid(id, { result: good }),
    );
    const result = await h.run();

    expect(result.spendState.spentUusdc).toBe(10_000);
    expect(result.finalDecision.action).toBe("CONTINUE");
  });

  it("retries a dropped quote but signs only once", async () => {
    let drops = 2;
    const h = harness((id) => paid(id, { result: good }), {
      providers: ["1"],
      quote: () => {
        if (drops-- > 0) {
          throw new Error("fetch failed");
        }

        return challenge();
      },
    });

    expect((await h.run()).finalDecision.action).toBe("CONTINUE");
    expect(h.signed).toEqual(["1"]);
  });

  it("does not treat a null cost as free", async () => {
    const h = harness((id) => paid(id, { result: good, cost_usd: null }, {}));

    expect((await h.run()).spendState.spentUusdc).toBe(10_000);
  });

  it("rejects an answer from a Provider that was not asked, and still counts it", async () => {
    const h = harness(() => paid("99", { result: good }), { providers: ["1"] });
    const result = await h.run();

    expect(result.finalDecision.action).toBe("HOLD");
    expect(result.spendState.spentUusdc).toBe(10_000);
    expect(result.purchases[0]?.providerId).toBe("99");
  });

  it("refuses to sign a template whose amount differs from the quote", async () => {
    const h = harness((id) => paid(id, { result: good }), {
      quote: () => challenge("$0.01", "900000"),
    });
    const result = await h.run();

    expect(h.signed).toEqual([]);
    expect(result.spendState.spentUusdc).toBe(0);
    expect(result.finalDecision.action).toBe("HOLD");
  });
});

describe("cross-Provider REBUY", () => {
  it("buys from a different Provider after rejecting paid evidence", async () => {
    const h = harness((id) =>
      paid(id, { result: id === "1" ? { ...good, unit: null } : good }),
    );
    const result = await h.run();

    expect(h.signed).toEqual(["1", "2"]);
    expect(result.providerDecisions.map((d) => d.action)).toEqual([
      "REBUY",
      "CONTINUE",
    ]);
    expect(result.spendState.spentUusdc).toBe(20_000);
  });

  it("never asks the same Provider twice", async () => {
    const h = harness((id) => paid(id, { result: { ...good, value: 999 } }), {
      providers: ["1", "2", "3"],
      cap: 100_000,
    });

    expect((await h.run()).finalDecision.action).toBe("HOLD");
    expect(h.signed).toEqual(["1", "2", "3"]);
  });

  it("requires at least one Provider", () => {
    expect(() => createFailoverAcquirer([])).toThrow("at least one Provider");
  });
});
