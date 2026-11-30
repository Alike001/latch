import "../../../packages/core/src/network.js";

import { createServer, type IncomingMessage, type ServerResponse } from "node:http";
import { randomUUID } from "node:crypto";
import { readFileSync } from "node:fs";
import { join } from "node:path";

import {
  TelemetryRequestSchema,
  evaluateTelemetry,
} from "../../../packages/core/src/index.js";
import { createLiveCheck } from "./live-check.js";
import {
  ControlRoomRuntime,
  type ControlRoomFault,
  type RecoveryMode,
} from "./runtime.js";

const PUBLIC_DIR = join(process.cwd(), "apps", "web", "public");

function asset(name: string): string {
  return readFileSync(join(PUBLIC_DIR, name), "utf8");
}

const LANDING_HTML = asset("index.html");
const CONTROL_ROOM_HTML = asset("control-room.html");
const APP_JS = asset("app.js");
const STYLES = asset("styles.css");

const PAID_RUN = JSON.parse(
  readFileSync(
    join(
      process.cwd(),
      "evidence",
      "paid-runs",
      "06-noaa-tide-reject-rebuy-continue.json",
    ),
    "utf8",
  ),
);
const RAW_SIGNALS = JSON.parse(
  readFileSync(
    join(process.cwd(), "evidence", "paid-runs", "raw-signals.json"),
    "utf8",
  ),
);

/** The recorded run as evidence files hold it, nothing recomputed. */
const PAID_RUN_VIEW = {
  startedAt: PAID_RUN.startedAt,
  sensor: PAID_RUN.request.sensor,
  metric: PAID_RUN.request.metric,
  spentUusdc: PAID_RUN.result.spendState.spentUusdc,
  finalAction: PAID_RUN.result.finalDecision.action,
  asks: PAID_RUN.asks.map((ask: any, index: number) => {
    const purchase = PAID_RUN.result.purchases[index];
    const raw = RAW_SIGNALS[purchase.signalId].raw_response;
    const decision = PAID_RUN.result.providerDecisions[index];
    return {
      providerId: ask.providerId,
      wallClockMs: ask.wallClockMs,
      priceUusdc: purchase.priceUusdc,
      answer: raw.answer ?? String(raw.summary).split(" Calibration")[0],
      action: decision.action,
      reasons: decision.checks
        .filter((check: any) => !check.ok)
        .map((check: any) => check.reason),
      signalUrl: ask.signalUrl,
    };
  }),
};

function json(response: ServerResponse, status: number, body: unknown): void {
  const payload = JSON.stringify(body, null, 2);
  response.writeHead(status, {
    "Content-Type": "application/json; charset=utf-8",
    "Content-Length": Buffer.byteLength(payload),
    "Cache-Control": "no-store",
  });
  response.end(payload);
}

function text(
  response: ServerResponse,
  status: number,
  body: string,
  contentType: string,
): void {
  response.writeHead(status, {
    "Content-Type": contentType,
    "Content-Length": Buffer.byteLength(body),
    "Cache-Control": "no-store",
  });
  response.end(body);
}

const MAX_BODY_BYTES = 16 * 1024;

class BadRequestError extends Error {}

async function readJson(request: IncomingMessage): Promise<any> {
  const chunks: Buffer[] = [];
  let size = 0;

  for await (const chunk of request) {
    const part = Buffer.isBuffer(chunk) ? chunk : Buffer.from(chunk);
    size += part.length;

    if (size > MAX_BODY_BYTES) {
      throw new BadRequestError("Request body is too large");
    }

    chunks.push(part);
  }

  if (chunks.length === 0) {
    return {};
  }

  let body: unknown;

  try {
    body = JSON.parse(Buffer.concat(chunks).toString("utf8"));
  } catch {
    throw new BadRequestError("Request body is not valid JSON");
  }

  if (typeof body !== "object" || body === null || Array.isArray(body)) {
    throw new BadRequestError("Request body must be a JSON object");
  }

  return body;
}

export interface ControlRoomServerOptions {
  host?: string;
  port?: number;
  liveTelegraphEnabled?: boolean;
  runtime?: ControlRoomRuntime;
  runtimeFactory?: () => ControlRoomRuntime;
  maxSessions?: number;
  sessionTtlMs?: number;
  fetchImpl?: typeof fetch;
}

const SESSION_COOKIE = "latch_session";
const DEFAULT_MAX_SESSIONS = 256;
const DEFAULT_SESSION_TTL_MS = 24 * 60 * 60 * 1000;

interface RuntimeSession {
  runtime: ControlRoomRuntime;
  lastSeenAt: number;
}

function cookieValue(request: IncomingMessage, name: string): string | null {
  const header = request.headers.cookie;

  if (!header) {
    return null;
  }

  for (const item of header.split(";")) {
    const separator = item.indexOf("=");

    if (separator === -1) {
      continue;
    }

    const key = item.slice(0, separator).trim();

    if (key === name) {
      return item.slice(separator + 1).trim();
    }
  }

  return null;
}

class ControlRoomSessions {
  private readonly sessions = new Map<string, RuntimeSession>();

  constructor(
    private readonly createRuntime: () => ControlRoomRuntime,
    private readonly fixedRuntime: ControlRoomRuntime | undefined,
    private readonly maxSessions: number,
    private readonly sessionTtlMs: number,
  ) {}

  forRequest(
    request: IncomingMessage,
    response: ServerResponse,
  ): ControlRoomRuntime {
    if (this.fixedRuntime) {
      return this.fixedRuntime;
    }

    const now = Date.now();
    this.prune(now);

    const existingId = cookieValue(request, SESSION_COOKIE);
    const existing = existingId ? this.sessions.get(existingId) : undefined;

    if (existing) {
      existing.lastSeenAt = now;
      return existing.runtime;
    }

    if (this.sessions.size >= this.maxSessions) {
      const oldest = [...this.sessions.entries()].sort(
        ([, left], [, right]) => left.lastSeenAt - right.lastSeenAt,
      )[0];

      if (oldest) {
        this.sessions.delete(oldest[0]);
      }
    }

    const id = randomUUID();
    const runtime = this.createRuntime();
    this.sessions.set(id, { runtime, lastSeenAt: now });

    const forwardedProtocol = request.headers["x-forwarded-proto"];
    const secure = Array.isArray(forwardedProtocol)
      ? forwardedProtocol.includes("https")
      : forwardedProtocol === "https";
    const maxAgeSeconds = Math.max(1, Math.floor(this.sessionTtlMs / 1000));
    response.setHeader(
      "Set-Cookie",
      `${SESSION_COOKIE}=${id}; Path=/; HttpOnly; SameSite=Lax; Max-Age=${maxAgeSeconds}${secure ? "; Secure" : ""}`,
    );

    return runtime;
  }

  private prune(now: number): void {
    for (const [id, session] of this.sessions) {
      if (now - session.lastSeenAt >= this.sessionTtlMs) {
        this.sessions.delete(id);
      }
    }
  }
}

export async function startControlRoomServer(
  options: ControlRoomServerOptions = {},
) {
  const host = options.host ?? "127.0.0.1";

  // Live mode has no login and gives every new session its own budget, so it
  // must never be reachable from another machine.
  if (
    options.liveTelegraphEnabled &&
    !["127.0.0.1", "::1", "localhost"].includes(host)
  ) {
    throw new Error("Live Telegraph mode may only listen on localhost");
  }

  const sessions = new ControlRoomSessions(
    options.runtimeFactory ??
      (() =>
        new ControlRoomRuntime({
          liveTelegraphEnabled: options.liveTelegraphEnabled ?? false,
        })),
    options.runtime,
    options.maxSessions ?? DEFAULT_MAX_SESSIONS,
    options.sessionTtlMs ?? DEFAULT_SESSION_TTL_MS,
  );

  const liveCheck = createLiveCheck(options.fetchImpl);

  const server = createServer(async (request, response) => {
    const url = new URL(
      request.url ?? "/",
      `http://${request.headers.host ?? "localhost"}`,
    );
    let requestRuntime: ControlRoomRuntime | undefined;
    const runtime = () =>
      (requestRuntime ??= sessions.forRequest(request, response));

    try {
      if (request.method === "GET" && url.pathname === "/") {
        return text(response, 200, LANDING_HTML, "text/html; charset=utf-8");
      }

      if (
        request.method === "GET" &&
        (url.pathname === "/control-room" ||
          url.pathname === "/control-room/")
      ) {
        return text(
          response,
          200,
          CONTROL_ROOM_HTML,
          "text/html; charset=utf-8",
        );
      }

      if (request.method === "GET" && url.pathname === "/app.js") {
        return text(response, 200, APP_JS, "text/javascript; charset=utf-8");
      }

      if (request.method === "GET" && url.pathname === "/styles.css") {
        return text(response, 200, STYLES, "text/css; charset=utf-8");
      }

      if (request.method === "GET" && url.pathname === "/health") {
        return json(response, 200, {
          ok: true,
          service: "latch-control-room",
          commit: process.env.RENDER_GIT_COMMIT?.slice(0, 7) ?? null,
        });
      }

      if (request.method === "GET" && url.pathname === "/api/state") {
        return json(response, 200, runtime().state());
      }

      if (request.method === "POST" && url.pathname === "/api/fault") {
        const body = await readJson(request);
        const fault = body.fault as ControlRoomFault;

        if (
          ![
            "disconnect",
            "stale",
            "wrong_unit",
            "corrupt_integrity",
            "provider_unavailable",
            "restore",
          ].includes(fault)
        ) {
          return json(response, 400, { error: "unknown_fault" });
        }

        return json(response, 200, runtime().injectFault(fault));
      }

      if (request.method === "POST" && url.pathname === "/api/spend") {
        const body = await readJson(request);

        if (typeof body.authorized !== "boolean") {
          return json(response, 400, { error: "authorized_must_be_boolean" });
        }

        return json(
          response,
          200,
          runtime().setSpendAuthorized(body.authorized),
        );
      }

      if (request.method === "POST" && url.pathname === "/api/recover") {
        const body = await readJson(request);
        const mode = body.mode as RecoveryMode;

        if (mode !== "simulation" && mode !== "live") {
          return json(response, 400, {
            error: "mode_must_be_simulation_or_live",
          });
        }

        return json(response, 200, await runtime().recover(mode));
      }

      if (request.method === "POST" && url.pathname === "/api/evaluate") {
        // Stateless and free: judges a caller-supplied response with the same
        // Evidence Gate the controller uses.
        const body = await readJson(request);
        const policy = TelemetryRequestSchema.safeParse(body.request);

        if (!policy.success) {
          return json(response, 400, {
            error: "invalid_request_policy",
            message: policy.error.issues
              .map((issue) => `${issue.path.join(".")}: ${issue.message}`)
              .join("; "),
          });
        }

        if (policy.data.requireIntegrity) {
          return json(response, 400, {
            error: "integrity_not_supported",
            message: "Caller-supplied readings cannot be checked for integrity",
          });
        }

        const decision = evaluateTelemetry(policy.data, body.reading, {
          now: new Date(),
          canRetry: false,
        });

        return json(response, 200, { decision, spentUusdc: 0 });
      }

      if (request.method === "GET" && url.pathname === "/api/paid-run") {
        return json(response, 200, PAID_RUN_VIEW);
      }

      if (request.method === "POST" && url.pathname === "/api/live-check") {
        const policy = TelemetryRequestSchema.safeParse(await readJson(request));

        if (
          !policy.success ||
          policy.data.requireIntegrity ||
          policy.data.sensor.length > 100 ||
          policy.data.metric.length > 100
        ) {
          return json(response, 400, {
            error: "invalid_request_policy",
            message: "Give a sensor, metric, accepted unit, age limit and range.",
          });
        }

        return json(response, 200, await liveCheck(policy.data));
      }

      if (request.method === "POST" && url.pathname === "/api/reset") {
        return json(response, 200, runtime().resetSession());
      }

      return json(response, 404, { error: "not_found" });
    } catch (error) {
      if (error instanceof BadRequestError) {
        return json(response, 400, {
          error: "bad_request",
          message: error.message,
        });
      }

      return json(response, 500, {
        error: "control_room_error",
        message: error instanceof Error ? error.message : String(error),
      });
    }
  });

  const port = options.port ?? 4173;

  await new Promise<void>((resolve, reject) => {
    server.once("error", reject);
    server.listen(port, host, () => resolve());
  });

  const address = server.address();

  if (!address || typeof address === "string") {
    throw new Error("control room server did not expose a TCP address");
  }

  return {
    host,
    port: address.port,
    runtime: options.runtime ?? null,
    close: () =>
      new Promise<void>((resolve, reject) => {
        server.close((error) => (error ? reject(error) : resolve()));
      }),
  };
}

async function main(): Promise<void> {
  const running = await startControlRoomServer({
    host: process.env.HOST ?? "127.0.0.1",
    port: Number(process.env.PORT ?? "4173"),
    liveTelegraphEnabled: process.env.LATCH_UI_LIVE_TELEGRAPH === "1",
  });

  console.log(
    JSON.stringify({
      event: "control_room_started",
      landing: `http://${running.host}:${running.port}/`,
      controlRoom: `http://${running.host}:${running.port}/control-room`,
      liveTelegraphEnabled:
        process.env.LATCH_UI_LIVE_TELEGRAPH === "1",
    }),
  );

  async function shutdown(signal: string) {
    console.log(JSON.stringify({ event: "control_room_stopping", signal }));
    await running.close();
    process.exit(0);
  }

  process.once("SIGINT", () => void shutdown("SIGINT"));
  process.once("SIGTERM", () => void shutdown("SIGTERM"));
}

if (process.argv[1]?.endsWith("server.ts")) {
  void main().catch((error) => {
    console.error(
      JSON.stringify({
        event: "control_room_failed",
        message: error instanceof Error ? error.message : String(error),
      }),
    );
    process.exit(1);
  });
}
