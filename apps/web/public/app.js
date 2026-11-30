const qs = (selector) => document.querySelector(selector);
const qsa = (selector) => [...document.querySelectorAll(selector)];
let current = null;
let busy = false;
let polling = false;
let version = 0;

function esc(value) {
  return String(value ?? "—")
    .replaceAll("&", "&amp;")
    .replaceAll("<", "&lt;")
    .replaceAll(">", "&gt;")
    .replaceAll('"', "&quot;");
}

function dollars(uusdc) {
  return "$" + (Number(uusdc || 0) / 1_000_000).toFixed(2);
}

function time(value) {
  if (!value) return "—";
  const date = new Date(value);
  return Number.isNaN(date.getTime())
    ? value
    : date.toLocaleTimeString([], { hour: "2-digit", minute: "2-digit", second: "2-digit" });
}

function tone(value) {
  if (["CONTINUE", "RUNNING", "healthy", "AUTHORIZED"].includes(value)) return "good";
  if (["REBUY", "WAITING_FOR_TELEMETRY", "stale", "wrong_unit"].includes(value)) return "warn";
  if (["HOLD", "ESCALATE", "ESCALATED", "unavailable", "integrity_failed", "REVOKED"].includes(value)) return "bad";
  return "";
}

async function api(path, options) {
  const response = await fetch(path, {
    headers: { "Content-Type": "application/json" },
    ...options,
  });
  const body = await response.json();
  if (!response.ok) throw new Error(body.message || body.error || "Request failed");
  return body;
}

function toast(message) {
  const element = qs("#toast");
  element.textContent = message;
  element.classList.add("show");
  clearTimeout(window.__latchToast);
  window.__latchToast = setTimeout(() => element.classList.remove("show"), 4200);
}

function setBusy(value) {
  busy = value;
  document.body.setAttribute("aria-busy", String(value));
  qsa("button").forEach((button) => { button.disabled = value; });
  if (!value && current) {
    qs("#recover-live").disabled = !current.product.liveTelegraphEnabled;
  }
}

function renderMetrics(state) {
  const session = state.spend.session;
  const attemptKey = "cold-zone-b-temp::temperature";
  const attempts = session.attemptsByCapability[attemptKey] || 0;
  const items = [
    ["MACHINE STATE", state.task.state, state.task.machineId],
    ["LOCAL SIGNAL", state.telemetry.status, state.telemetry.snapshot.reading ? `${state.telemetry.snapshot.reading.value} ${state.telemetry.snapshot.reading.unit}` : "No reading"],
    ["SPEND AUTHORITY", session.authorized ? "AUTHORIZED" : "REVOKED", `Max ${dollars(state.spend.policy.maxPerPurchaseUusdc)} / purchase`],
    ["SESSION EXPOSURE", dollars(session.spentUusdc), `${attempts} / ${state.spend.policy.maxAttemptsPerCapability} attempts used`],
  ];

  qs("#metrics").innerHTML = items.map(([label, value, sub]) => `
    <div class="status-item">
      <span class="status-label">${esc(label)}</span>
      <strong class="status-value">${esc(value)}</strong>
      <small class="status-sub">${esc(sub)}</small>
    </div>
  `).join("");
}

function railStep(index, label, value, detail, stateClass) {
  return `<div class="rail-step ${esc(stateClass)}"><span>${index} / ${esc(label)}</span><strong>${esc(value)}</strong><small>${esc(detail)}</small></div>`;
}

function renderRecoveryRail(state) {
  const recovery = state.latestRecovery;
  const result = recovery?.result;
  const decision = result?.finalDecision;
  const faulted = state.telemetry.fault !== "none" || !state.provider.available;
  const authorized = state.spend.session.authorized;
  let detect;
  let acquire;
  let verify;
  let decide;

  if (result) {
    detect = [result.localDecision.accepted ? "Local accepted" : "Gap confirmed", result.localDecision.action, result.localDecision.accepted ? "done" : "warn"];
    if (result.localDecision.accepted) {
      acquire = ["Not needed", "Local signal accepted", "done"];
    } else if (!result.acquisitionAttempted) {
      acquire = [recovery.outcome.kind === "spend_revoked" ? "Blocked: spend revoked" : "Blocked: budget used up", (result.spendBlock?.reason || "").replaceAll("_", " "), "bad"];
    } else if (result.purchases.length) {
      acquire = ["Telegraph paid", `${dollars(result.purchases.at(-1).priceUusdc)} · receipt preserved`, "done"];
    } else if (result.acquisitionErrors.length) {
      acquire = ["Provider failed", `${result.attemptsUsed} attempts · zero spend`, "bad"];
    } else {
      acquire = ["Remote simulated", "Policy exercised · zero real spend", "done"];
    }
    verify = recovery.outcome.kind === "spend_revoked" || recovery.outcome.kind === "budget_exhausted"
      ? ["Not judged", "No remote evidence was requested", ""]
      : recovery.outcome.kind === "provider_failed"
        ? ["Not judged", "No Provider returned evidence", ""]
        : [decision.accepted ? "Evidence passed" : "Evidence rejected", `${decision.checks.filter((check) => check.ok).length} / ${decision.checks.length} checks passed`, decision.accepted ? "done" : "bad"];
    decide = [decision.action, recovery.outcome.title, tone(decision.action) === "good" ? "done" : tone(decision.action)];
  } else {
    detect = faulted ? ["Fault detected", state.telemetry.status, "warn"] : ["Monitoring", "Local signal healthy", "done"];
    acquire = ["Standing by", faulted && authorized ? "Ready for bounded recovery" : "No acquisition requested", faulted && authorized ? "active" : ""];
    verify = ["Awaiting signal", "Gate has not run", ""];
    decide = [state.task.state === "RUNNING" ? "Task running" : "Task paused", state.task.state, tone(state.task.state) === "good" ? "done" : "warn"];
  }

  const authority = authorized
    ? [result ? "Authorized" : "Policy ready", `Max ${dollars(state.spend.policy.maxPerPurchaseUusdc)} · ${state.spend.policy.maxAttemptsPerCapability} attempts`, result || faulted ? "done" : ""]
    : ["Spend revoked", "Purchases are blocked", "bad"];

  qs("#recovery-rail").innerHTML = [
    railStep("01", "DETECT", ...detect),
    railStep("02", "AUTHORIZE", ...authority),
    railStep("03", "ACQUIRE", ...acquire),
    railStep("04", "VERIFY", ...verify),
    railStep("05", "DECIDE", ...decide),
  ].join("");

  const banner = qs("#outcome");
  banner.hidden = !result;
  if (result) {
    banner.className = `outcome-banner ${tone(decision.action)}`;
    banner.innerHTML = `<strong>${esc(recovery.outcome.title)}</strong><span>${esc(recovery.outcome.detail)}</span>`;
  }

  qs("#sequence-summary").textContent = result
    ? recovery.mode === "live"
      ? `Live Telegraph recovery completed with final decision ${decision.action}.`
      : `Safe simulation completed with final decision ${decision.action}; no payment receipt was invented.`
    : faulted
      ? "Fault injected. Confirm authority, then run the recovery sequence."
      : "System ready. Introduce a failure to begin.";
}

function renderTelemetry(state) {
  const snapshot = state.telemetry.snapshot;
  const reading = snapshot.reading;
  const items = [
    ["Source", reading?.source || snapshot.source],
    ["Value", reading ? `${reading.value} ${reading.unit}` : "Unavailable"],
    ["Observed", reading ? time(reading.observedAt) : "—"],
    ["Integrity", state.telemetry.integrityVerified === null ? "No reading" : state.telemetry.integrityVerified ? "Verified" : "Failed"],
  ];
  qs("#telemetry-detail").innerHTML = items.map(([label, value]) => `<div class="readout"><label>${esc(label)}</label><strong>${esc(value)}</strong></div>`).join("");
}

function renderChecks(state) {
  const decision = state.latestRecovery?.result.finalDecision;
  const pill = qs("#decision-pill");
  if (!decision) {
    pill.textContent = "NO RUN";
    pill.className = "state-chip";
    qs("#checks").className = "gate-matrix empty-state";
    qs("#checks").textContent = "Run recovery to inspect evidence checks.";
    return;
  }
  pill.textContent = decision.action;
  pill.className = `state-chip ${tone(decision.action)}`;
  qs("#checks").className = "gate-matrix";
  qs("#checks").innerHTML = decision.checks.map((check) => `
    <div class="gate-check"><span>${esc(check.key.replaceAll("_", " "))}</span><strong class="${check.ok ? "ok" : "no"}">${check.ok ? "PASS" : esc(check.reason || "FAIL")}</strong></div>
  `).join("");
}

function renderPurchase(state) {
  const recovery = state.latestRecovery;
  const purchase = recovery?.result.purchases?.at(-1);
  const element = qs("#purchase");
  if (!purchase) {
    element.className = "purchase-grid empty-state";
    element.textContent = recovery?.mode === "simulation" && recovery.result.acquisitionAttempted
      ? "Safe simulation exercised acquisition policy and verification without inventing a Telegraph payment or receipt."
      : "No purchase in this control-room session.";
  } else {
    element.className = "purchase-grid";
    const fields = [
      ["Provider", purchase.providerId || "—"], ["Price", dollars(purchase.priceUusdc)], ["Latency", `${purchase.latencyMs} ms`],
      ["Rail", purchase.paymentRail || "—"], ["Signal", purchase.signalId || "—"], ["Receipt", purchase.paymentReceipt?.receipt_hash || "—"],
    ];
    element.innerHTML = fields.map(([label, value]) => `<div class="purchase-field"><label>${esc(label)}</label><code>${esc(value)}</code></div>`).join("");
  }
  const proof = state.historicalLiveProof;
  const node = "https://devnode.telegraphprotocol.com";
  qs("#historical-receipt").textContent = proof.receiptHash;
  qs("#receipt-link").href = `${node}/v1/blocks/${proof.epochId}/deliveries/${proof.receiptHash}`;
  qs("#signal-link").href = `${node}/engine/v1/signal/${proof.signalId}`;
}

function renderSpend(state) {
  const policy = state.spend.policy;
  const session = state.spend.session;
  const status = session.authorized ? "AUTHORIZED" : "REVOKED";
  const pill = qs("#spend-state");
  pill.textContent = status;
  pill.className = `state-chip ${tone(status)}`;
  const rows = [
    ["Per purchase", dollars(policy.maxPerPurchaseUusdc)],
    ["Attempts / capability", policy.maxAttemptsPerCapability],
    ["Session cap", dollars(policy.maxSessionSpendUusdc)],
    ["Spent / reserved", `${dollars(session.spentUusdc)} / ${dollars(session.reservedUusdc)}`],
  ];
  qs("#spend-detail").innerHTML = rows.map(([label, value]) => `<div class="policy-row"><span>${esc(label)}</span><strong>${esc(value)}</strong></div>`).join("");
}

function renderEvents(state) {
  qs("#events").innerHTML = state.events.slice(0, 14).map((event) => `
    <div class="event"><strong>${esc(event.kind.toUpperCase())} / ${esc(time(event.at))}</strong><span>${esc(event.message)}</span></div>
  `).join("");
}

function renderFaults(state) {
  const activeFaults = new Set();
  if (state.telemetry.fault !== "none") activeFaults.add(state.telemetry.fault);
  if (!state.provider.available) activeFaults.add("provider_unavailable");
  qsa("[data-fault]").forEach((button) => {
    const active = activeFaults.has(button.dataset.fault);
    button.classList.toggle("active", active);
    button.setAttribute("aria-pressed", String(active));
  });
  const status = qs("#fault-status");
  status.textContent = activeFaults.size > 1 ? `Compound: ${activeFaults.size} faults` : activeFaults.size ? "1 active" : "Healthy";
  const names = { disconnect: "telemetry disconnected", stale: "stale reading", wrong_unit: "wrong unit", corrupt_integrity: "broken integrity", provider_unavailable: "Provider down" };
  qs("#fault-detail").textContent = activeFaults.size
    ? `Active: ${[...activeFaults].map((fault) => names[fault]).join(" + ")}. A new signal fault replaces the last one; a Provider outage adds to it.`
    : "No faults active.";
  status.className = `console-status ${activeFaults.size ? "bad" : ""}`;
}

function render(state) {
  current = state;
  const mode = qs("#mode-badge");
  mode.textContent = state.product.liveTelegraphEnabled ? "LIVE TESTNET ENABLED" : "SAFE SIMULATION";
  mode.className = `system-badge ${state.product.liveTelegraphEnabled ? "live" : "sim"}`;
  qs("#recover-live").disabled = busy || !state.product.liveTelegraphEnabled;
  qs("#recover-live").hidden = !state.product.liveTelegraphEnabled;
  qs("#live-reason").textContent = state.product.liveTelegraphEnabled
    ? "Run live Telegraph spends test USDC from this computer's own wallet."
    : "This public page cannot spend. To buy through Telegraph, run npm run recover with your own test wallet.";

  qs("#task-name").textContent = state.task.name;
  qs("#machine-id").textContent = state.task.machineId;
  qs("#task-state").textContent = state.task.state;
  qs("#task-state").className = `state-chip ${tone(state.task.state)}`;
  qs("#telemetry-state").textContent = state.telemetry.status;
  qs("#telemetry-state").className = `state-chip ${tone(state.telemetry.status)}`;

  renderMetrics(state);
  renderRecoveryRail(state);
  renderTelemetry(state);
  renderChecks(state);
  renderPurchase(state);
  renderSpend(state);
  renderEvents(state);
  renderFaults(state);
}

async function refresh() {
  // One poll at a time, and an answer that began before an action is dropped,
  // so a slow connection cannot hide a newer result.
  if (polling) return;
  polling = true;
  const startedAt = version;
  try {
    const state = await api("/api/state");
    if (startedAt === version && !busy) render(state);
    showProblem("", "connection");
  } catch {
    showProblem("Cannot reach Latch. Retrying. The first load can take a minute.", "connection");
  } finally {
    polling = false;
  }
}

// A failed action stays on screen until the next action. Polling may only
// replace or clear its own connection message.
function showProblem(message, kind = "action") {
  const element = qs("#connection");
  if (kind === "connection" && !element.hidden && element.dataset.kind === "action") return;
  element.dataset.kind = kind;
  element.textContent = message;
  element.hidden = !message;
}

async function mutate(path, body) {
  // Without a first state there is no session cookie yet.
  if (busy || !current) return;
  version += 1;
  setBusy(true);
  try {
    render(await api(path, { method: "POST", body: JSON.stringify(body || {}) }));
    showProblem("");
  } catch (error) {
    showProblem(`That action did not finish: ${error.message}. Please try again.`);
  } finally {
    setBusy(false);
  }
}

qs("#recover-sim").addEventListener("click", () => mutate("/api/recover", { mode: "simulation" }));
qs("#recover-live").addEventListener("click", () => {
  if (!current?.product.liveTelegraphEnabled) return;
  const confirmed = confirm("This can spend up to $0.01 test USDC per attempt from the dedicated Telegraph escrow. Continue?");
  if (confirmed) mutate("/api/recover", { mode: "live" });
});
qs("#authorize").addEventListener("click", () => mutate("/api/spend", { authorized: true }));
qs("#revoke").addEventListener("click", () => mutate("/api/spend", { authorized: false }));
qs("#reset").addEventListener("click", () => mutate("/api/reset", {}));
qsa("[data-fault]").forEach((button) => button.addEventListener("click", () => mutate("/api/fault", { fault: button.dataset.fault })));

qs("#try-input").value = JSON.stringify({
  request: {
    sensor: "USGS site 01646500",
    metric: "gage height",
    acceptedUnits: ["ft"],
    maxAgeSeconds: 7200,
    plausibleRange: { min: 0, max: 30 },
  },
  reading: {
    sensor: "USGS site 01646500",
    metric: "gage height",
    value: 5.22,
    unit: "ft",
    observedAt: new Date(Date.now() - 20 * 60 * 1000).toISOString(),
  },
}, null, 2);

qs("#try-run").addEventListener("click", async () => {
  const pill = qs("#try-result");
  const checks = qs("#try-checks");
  try {
    const input = JSON.parse(qs("#try-input").value);
    const { decision } = await api("/api/evaluate", { method: "POST", body: JSON.stringify(input) });
    pill.textContent = decision.action;
    pill.className = `state-chip ${tone(decision.action)}`;
    drawChecks(checks, decision);
  } catch (error) {
    pill.textContent = "INVALID";
    pill.className = "state-chip bad";
    checks.className = "gate-matrix empty-state";
    checks.textContent = error.message;
  }
});

function drawChecks(element, decision) {
  element.className = "gate-matrix";
  element.innerHTML = decision.checks.map((check) => `
    <div class="gate-check"><span>${esc(check.key.replaceAll("_", " "))}</span><strong class="${check.ok ? "ok" : "no"}">${check.ok ? "PASS" : esc(check.reason || "FAIL")}</strong></div>
  `).join("");
}

const presets = [
  ["Water temperature, Providence (NOAA)", "NOAA CO-OPS station 8454000", "water temperature", "°C", 1800, -5, 40],
  ["Sea temperature, buoy 44013 (NOAA)", "NOAA NDBC station 44013", "sea temperature", "°C", 7200, -5, 40],
  ["Wind speed, buoy 44013 (NOAA)", "NOAA NDBC station 44013", "wind speed", "m/s", 7200, 0, 75],
  ["River level, Potomac (USGS)", "USGS site 01646500", "gage height", "ft", 7200, 0, 30],
  ["Fails: reading must be 1 second old", "NOAA NDBC station 44013", "sea temperature", "°C", 1, -5, 40],
  ["Fails: wrong unit", "NOAA CO-OPS station 8454000", "water temperature", "°F", 1800, -5, 40],
  ["Fails: a sensor we do not serve", "robot-7-battery", "voltage", "V", 600, 0, 60],
];
const liveFields = ["#live-sensor-name", "#live-metric", "#live-unit", "#live-age", "#live-min", "#live-max"];
qs("#live-preset").innerHTML = presets.map((preset, index) => `<option value="${index}">${esc(preset[0])}</option>`).join("");
const usePreset = () => liveFields.forEach((field, index) => { qs(field).value = presets[qs("#live-preset").value][index + 1]; });
qs("#live-preset").addEventListener("change", usePreset);
usePreset();

qs("#live-run").addEventListener("click", async () => {
  const button = qs("#live-run");
  const pill = qs("#live-result");
  button.disabled = true;
  pill.textContent = "READING";
  pill.className = "state-chip";
  qs("#live-reading").textContent = "Reading the sensor. A sleeping Provider can take up to a minute.";
  qs("#live-checks").innerHTML = "";
  try {
    const [sensor, metric, unit, age, min, max] = liveFields.map((field) => qs(field).value);
    const result = await api("/api/live-check", { method: "POST", body: JSON.stringify({
      sensor, metric, acceptedUnits: [unit], maxAgeSeconds: Number(age), plausibleRange: { min: Number(min), max: Number(max) },
    }) });
    pill.textContent = result.decision.action;
    pill.className = `state-chip ${tone(result.decision.action)}`;
    qs("#live-reading").textContent = result.reading
      ? `${result.reading.value} ${result.reading.unit}, observed ${new Date(result.reading.observedAt).toUTCString()}, from ${result.reading.source}. Took ${result.latencyMs} ms.`
      : `No reading: ${String(result.providerMessage).replace(/\.$/, "")}. Took ${result.latencyMs} ms.`;
    drawChecks(qs("#live-checks"), result.decision);
  } catch (error) {
    pill.textContent = "FAILED";
    pill.className = "state-chip bad";
    qs("#live-reading").textContent = error.message;
  } finally {
    button.disabled = busy;
  }
});

qs("#replay-run").addEventListener("click", async () => {
  const steps = qs("#replay-steps");
  const pill = qs("#replay-result");
  try {
    const run = await api("/api/paid-run");
    const lines = [
      `<strong>Reading missing.</strong> ${esc(run.sensor)}, ${esc(run.metric)}. Spending allowed.`,
      ...run.asks.map((ask) => `<strong>Paid Provider ${esc(ask.providerId)} ${dollars(ask.priceUusdc)}</strong> (${ask.wallClockMs} ms). Answer: “${esc(ask.answer)}” <strong class="${ask.action === "CONTINUE" ? "signal-good" : "signal-bad"}">${esc(ask.action === "CONTINUE" ? "Accepted" : `Rejected: ${[...new Set(ask.reasons)].join(", ").replaceAll("_", " ")}`)}</strong> <a href="${esc(ask.signalUrl)}" target="_blank" rel="noopener">Telegraph record ↗</a>`),
      `<strong>${esc(run.finalAction)}.</strong> Total ${dollars(run.spentUusdc)} test USDC.`,
    ];
    pill.textContent = run.finalAction;
    pill.className = `state-chip ${tone(run.finalAction)}`;
    steps.innerHTML = "";
    lines.forEach((line, index) => setTimeout(() => {
      const item = document.createElement("li");
      item.innerHTML = line;
      steps.append(item);
    }, index * 900));
  } catch (error) {
    showProblem(`The replay could not load: ${error.message}`);
  }
});

refresh();
setInterval(() => { if (!busy) refresh(); }, 3000);
