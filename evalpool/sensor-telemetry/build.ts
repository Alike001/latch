/**
 * SENSOR_TELEMETRY_VERIFY_GENERAL evaluation-pool rows from archived official readings.
 *
 * Each row asks for one real reading from a named public sensor at a stated
 * instant (in UTC, or in the gauge's local time). `chosen` is the publisher's
 * reviewed reading for that instant. `rejected` is the same answer shape
 * carrying one failure a telemetry provider really makes:
 *
 *   local_time_as_utc   local clock time read as UTC (reading hours away)
 *   dst_misapplied      daylight saving applied or ignored wrongly (one hour off)
 *   adjacent_reading    the neighbouring sample (15 min USGS, 6 min NOAA)
 *   stale_reading       a reading three hours older, passed off as current
 *   unconverted_unit    asked in SI, gives feet/ft³/s/knots/°F under the SI label
 *   datum_mismatch      NOAA water level on station datum instead of MLLW
 *   wrong_metric        another quantity from the same station under this label
 *   placeholder_value   0 with the asked-for time and no source (seen live, 2026-12-29)
 *
 *   npx tsx evalpool/sensor-telemetry/build.ts                      # build, unsigned
 *   LATCH_EVALPOOL_SIGN=1 npx tsx evalpool/sensor-telemetry/build.ts  # also sign
 *
 * Rows and labels go to evalpool/private/sensor-telemetry/ (git-ignored: pool
 * rows must not be published). The manifest with counts and hashes is public.
 */

import { existsSync, mkdirSync, readFileSync, writeFileSync } from "node:fs";
import { join } from "node:path";

import { loadLocalTelegraphSigner } from "../../apps/controller/src/telegraph-escrow.js";
import { checkRow, dice, rowHash, trigrams, type PoolRow } from "../lib/pool-row.js";
import { cfsToCumecs, fmtOffset, localClock, offsetMinutes, shift, zoneLabel } from "./time.js";
import {
  noaaSeries,
  noaaStation,
  SourceCache,
  usgsSeries,
  usgsStation,
  type Reading,
  type Series,
  type Station,
} from "./sources.js";

const INTENT = "SENSOR_TELEMETRY_VERIFY_GENERAL";
const ROOT = join(process.cwd(), "evalpool");
// Batch 1 asked "what did sensor X read at T" (uploaded 2026-12-29; the node's
// material check reads this intent as feed verification and rejected most of it as
// off-intent). Batch 2 asks the verification question the intent defines: is the
// feed live at T, inside its calibration range, and publisher-reviewed?
const BATCH = Number(process.env.LATCH_EVALPOOL_BATCH ?? "2");
const BASE_PRIVATE = join(ROOT, "private", "sensor-telemetry");
const PRIVATE = BATCH === 1 ? BASE_PRIVATE : join(BASE_PRIVATE, `batch${BATCH}`);
const MANIFEST_FILE = BATCH === 1 ? "MANIFEST.json" : `MANIFEST-batch${BATCH}.json`;
const MAX_SIMILARITY = 0.75;

// Spread over 2026, standard and daylight time, plus both US clock-change days.
const DATES = [
  "2026-01-14", "2026-02-19", "2026-03-08", "2026-03-15", "2026-04-22", "2026-05-04",
  "2026-06-03", "2026-07-01", "2026-08-10", "2026-09-16", "2026-10-20", "2026-11-01",
];

// Rivers in every US time zone, including Arizona (no daylight saving), Alaska and Hawaii.
const USGS_SITES = [
  "01646500", "01578310", "01463500", "01357500", "02087500", "03049500", "02226000", "02358000",
  "07010000", "05587450", "07374000", "08158000", "05331000", "06934500", "03612600",
  "09380000", "09402500", "06191500", "13206000", "08313000",
  "14105700", "11447650", "12113000", "14211720", "15304000", "16103000",
];

// Coastal and Great Lakes stations; each date asks water level plus two other products.
const NOAA_STATIONS = [
  "8518750", "8443970", "8665530", "8724580", "8771450", "8729840", "9414290", "9410170", "9447130",
  "9455920", "9452210", "1612340", "8638610", "8454000", "9435380", "8761724", "9063020",
];
const GREAT_LAKES = new Set(["9063020"]);
const NOAA_OTHER = ["water_temperature", "air_temperature", "air_pressure", "wind"] as const;

// Who is asking. Tagged so a question only comes from someone who would ask it.
const CONTEXTS: readonly (readonly ["water" | "weather" | "any", string])[] = [
  ["water", "A flood-risk underwriter is pricing a riverside warehouse policy"],
  ["any", "An autonomous survey boat must decide whether to launch"],
  ["water", "A barge dispatcher is checking channel depth before loading"],
  ["water", "A hydropower desk is reconciling a release schedule"],
  ["water", "A water utility is auditing its intake alarm log"],
  ["water", "A claims adjuster is verifying a flood-damage report"],
  ["water", "A research group is reproducing a published streamflow figure"],
  ["any", "A drone inspection crew is planning a bridge-pier survey"],
  ["water", "A fisheries agency is reviewing a warm-water closure"],
  ["any", "A port pilot service is reviewing a tidal transit"],
  ["water", "An emergency manager is reconstructing a high-water timeline"],
  ["water", "A rowing club's safety officer is checking a cancelled session"],
  ["water", "An engineering consultancy is calibrating a hydraulic model"],
  ["any", "A shipping insurer is checking a vessel's grounding claim"],
  ["water", "A city stormwater team is validating a sensor upgrade"],
  ["any", "A climate-risk analyst is spot-checking a vendor's dataset"],
  ["water", "An irrigation district is verifying a diversion record"],
  ["any", "A marina operator is settling a dispute over a dock closure"],
  ["water", "A kayak outfitter's booking agent is reviewing a refund rule"],
  ["water", "A thermal power plant is documenting cooling-water conditions"],
  ["weather", "A coastal construction firm is logging work-window conditions"],
  ["water", "A data journalist is fact-checking a river-level claim"],
  ["water", "A dredging contractor is reconciling survey soundings"],
  ["any", "A university lab is labelling training data for a forecast model"],
  ["weather", "A ferry operator is reviewing a weather-related cancellation"],
  ["any", "A sensor vendor is benchmarking its own gauge against the public record"],
  ["water", "A wildfire aviation team is checking a scooping-site condition"],
  ["any", "A parametric-insurance contract needs its trigger reading confirmed"],
  ["weather", "An offshore wind O&M planner is reviewing a crew-transfer decision"],
  ["water", "A logistics agent is auditing why a river shipment was held"],
  ["water", "A municipal engineer is reviewing a culvert overflow complaint"],
  ["water", "A water-quality team is pairing samples with the gauge record"],
  ["any", "A satellite-imagery analyst needs ground truth for a scene"],
  ["weather", "A sailing regatta committee is reviewing a postponement"],
  ["any", "A recreational-safety app is auditing a past warning"],
  ["water", "A grid operator is checking conditions behind a cooling curtailment"],
  ["water", "A beach-management team is reviewing a high-tide closure"],
  ["weather", "A heat-stress study is aligning outdoor readings with shift logs"],
  ["water", "A bridge-strike investigator is establishing water level at the time"],
  ["any", "A telemetry marketplace evaluator is grading provider answers"],
  ["weather", "A drone delivery operator is reviewing a grounded flight"],
  ["weather", "A crane operator's safety log needs the wind at the time of a stoppage"],
  ["weather", "An outdoor-event insurer is checking a weather claim"],
  ["weather", "A coastal solar farm is reconciling a panel-temperature anomaly"],
  ["weather", "A harbour master is reviewing a small-craft advisory"]
];

const ASKS_UTC = [
  (s: string, n: string, m: string, t: string) => `Sensor "${s}" (${n}), metric "${m}": what was the reading at ${t}?`,
  (s: string, n: string, m: string, t: string) => `What did ${s} (${n}) report for ${m} at ${t}?`,
  (s: string, n: string, m: string, t: string) => `Give the ${m} recorded by ${s}, ${n}, for the observation at ${t}.`,
  (s: string, n: string, m: string, t: string) => `Look up ${m} at ${n} (${s}) for ${t}.`,
  (s: string, n: string, m: string, t: string) => `Return the official ${m} reading of ${s} (${n}) timestamped ${t}.`,
];

const ASKS_LOCAL = [
  (s: string, n: string, m: string, t: string) => `Sensor "${s}" (${n}), metric "${m}": what did it read at ${t}?`,
  (s: string, n: string, m: string, t: string) => `What was the ${m} at ${n} (${s}) at ${t}?`,
  (s: string, n: string, m: string, t: string) => `Find the ${m} reading from ${s}, ${n}, taken at ${t}.`,
  (s: string, n: string, m: string, t: string) => `Our log says ${t}. What ${m} did ${s} (${n}) record then?`,
];

// Batch 2: the question the intent defines (live, within calibration, intact).
const VERIFY = [
  (s: string, n: string, m: string, t: string, w: number, r: string) =>
    `Verify the ${m} feed of sensor "${s}" (${n}) as of ${t}: is it still reporting (newest sample at most ${w} min old), inside its calibration range ${r}, and the publisher's reviewed value?`,
  (s: string, n: string, m: string, t: string, w: number, r: string) =>
    `Check ${s} (${n}), metric "${m}", at ${t}. Pass only a reading that is live (no older than ${w} min), within calibration bounds ${r} and carries the publisher's review status.`,
  (s: string, n: string, m: string, t: string, w: number, r: string) =>
    `Is the ${m} telemetry from ${n} (${s}) live and in calibration at ${t}? Live means a sample no more than ${w} minutes old; calibration range is ${r}; it must be publisher-reviewed.`,
  (s: string, n: string, m: string, t: string, w: number, r: string) =>
    `Heartbeat and bounds check for sensor "${s}" (${n}), ${m}, evaluated at ${t}: freshness limit ${w} min, calibration range ${r}, reviewed data only.`,
  (s: string, n: string, m: string, t: string, w: number, r: string) =>
    `Before acting on ${s} (${n}), confirm its ${m} at ${t} is current (sample age ≤ ${w} min), plausible for this sensor (${r}) and reviewed by the publisher.`,
  (s: string, n: string, m: string, t: string, w: number, r: string) =>
    `A provider says ${s} (${n}) is healthy. Audit its ${m} at ${t}: reject samples older than ${w} min, outside ${r}, or without the publisher's review status.`,
  (s: string, n: string, m: string, t: string, w: number, r: string) =>
    `Telemetry gate for "${s}" at ${n}: ${m}, decision time ${t}. Freshness ${w} min, valid band ${r}, publisher-reviewed only. Which reading passes?`,
  (s: string, n: string, m: string, t: string, w: number, r: string) =>
    `At ${t}, was the ${m} channel of ${n} (${s}) still reporting within ${w} minutes and inside ${r}, as reviewed by the publisher?`,
  (s: string, n: string, m: string, t: string, w: number, r: string) =>
    `Validate the ${m} stream of sensor ${s}, ${n}, at ${t} against a ${w}-minute staleness limit and the ${r} calibration window, using reviewed data.`,
];

const VERIFY_TAILS = [
  " Return the passing reading with value, unit and observed_at in UTC.",
  " Give the verified value, its unit and observed_at (UTC).",
  " Reply with the reading that passes: value, unit, UTC observation time.",
  " Answer with the live reading's value, unit and observed_at in UTC.",
  " If it passes, give value, unit and the UTC observed_at.",
  " Return value, unit and observed_at (UTC) of the sample that passes.",
];

const TAILS = [
  " Answer with value, unit and observed_at in UTC.",
  " Reply with the value, its unit and the UTC observation time.",
  " Give value, unit and observed_at (UTC).",
  " State the value, the unit and when it was observed, in UTC.",
];

interface Ask {
  station: Station;
  series: Series; // the asked quantity
  unitAsked: string; // the unit the answer must use
  convert: (v: number) => number; // publisher unit → asked unit
  others: { fault: Fault; series: Series }[]; // extra series for datum/metric faults
  kind: "usgs" | "noaa";
  stepMinutes: number;
  product: string;
}

type Fault =
  | "local_time_as_utc"
  | "dst_misapplied"
  | "adjacent_reading"
  | "stale_reading"
  | "unconverted_unit"
  | "datum_mismatch"
  | "wrong_metric"
  | "placeholder_value";

function hash32(text: string): number {
  let h = 2166136261;
  for (let i = 0; i < text.length; i += 1) h = Math.imul(h ^ text.charCodeAt(i), 16777619) >>> 0;
  return h;
}






const ZONE_NAMES: Record<string, string> = {
  "America/New_York": "US Eastern Time",
  "America/Chicago": "US Central Time",
  "America/Denver": "US Mountain Time",
  "America/Phoenix": "Arizona time (no daylight saving)",
  "America/Los_Angeles": "US Pacific Time",
  "America/Anchorage": "Alaska Time",
  "Pacific/Honolulu": "Hawaii Time",
};

function title(name: string): string {
  return name
    .toLowerCase()
    .replace(/\b([a-z])/g, (c) => c.toUpperCase())
    .replace(/(?<=\S )(At|Near|Nr|Abv|Blw|Above|Below|Of|The|And)\b/g, (w) => w.toLowerCase())
    .replace(/\b(nr|abv|blw)\b/g, (w) => ({ nr: "near", abv: "above", blw: "below" })[w as "nr"])
    .replace(/\b(Nr|Abv|Blw)\b/g, (w) => ({ Nr: "near", Abv: "above", Blw: "below" })[w as "Nr"])
    .replace(/\b(Dc|Az|Or|Mo|Il|La|Tx|Mn|Pa|Ny|Nj|Nc|Ga|Fl|Mt|Id|Nm|Ca|Wa|Ak|Hi|Md|Co|Ut)\b/g, (s) => s.toUpperCase());
}

function round(v: number, places: number): number {
  const f = 10 ** places;
  return Math.round(v * f) / f;
}

function decimals(v: number): number {
  const s = String(v);
  return s.includes(".") ? s.split(".")[1]!.length : 0;
}

function answer(sensor: string, metric: string, value: number | null, unit: string, observedAt: string, source: string | null): string {
  if (BATCH === 1) return JSON.stringify({ sensor, metric, value, unit, observed_at: observedAt, source });
  // Batch 2: the wrong answer also claims to pass, as the faulty providers do.
  return JSON.stringify({ sensor, metric, value, unit, observed_at: observedAt, live: true, within_calibration: true, provenance: source });
}

/** A calibration range around the day's readings, in the asked unit, rounded for a person to read. */
function calibrationRange(values: number[]): { lo: number; hi: number } {
  const min = Math.min(...values);
  const max = Math.max(...values);
  const pad = Math.max((max - min) * 0.5, Math.max(Math.abs(max), 1) * 0.1);
  const step = 10 ** Math.floor(Math.log10(pad));
  return { lo: Math.floor((min - pad) / step) * step, hi: Math.ceil((max + pad) / step) * step };
}

function fmtNum(v: number): string {
  return String(Math.round(v * 1e6) / 1e6);
}

function at(series: Series, iso: string): Reading | undefined {
  return series.readings.find((r) => r.timeUtc === iso);
}

async function main() {
  const cache = new SourceCache(join(BASE_PRIVATE, "cache"), 700);
  const asks: Ask[] = [];

  // LATCH_SENSOR_ONLY=noaa|usgs fetches one publisher into the cache (USGS allows
  // 1,000 keyless calls an hour); a final run without it builds from the cache.
  const only = process.env.LATCH_SENSOR_ONLY;
  for (const site of only === "noaa" ? [] : USGS_SITES) {
    let station: Station;
    try {
      station = await usgsStation(cache, site);
    } catch (error) {
      console.warn(`skip USGS ${site}: ${String(error).slice(0, 120)}`);
      continue;
    }
    for (const date of DATES) {
      try {
        const level = await usgsSeries(cache, site, "00065", `${date}T00:00:00Z`, `${date}T23:59:59Z`);
        const flow = await usgsSeries(cache, site, "00060", `${date}T00:00:00Z`, `${date}T23:59:59Z`);
        const metres = hash32(`${site}${date}m`) % 10 < 3;
        if (level.readings.length > 40) {
          asks.push({
            station, series: level, kind: "usgs", stepMinutes: 15, product: "00065",
            unitAsked: metres ? "m" : "ft", convert: metres ? (v) => round(v * 0.3048, 3) : (v) => v,
            others: flow.readings.length ? [{ fault: "wrong_metric", series: flow }] : [],
          });
        }
        if (flow.readings.length > 40) {
          const si = hash32(`${site}${date}q`) % 10 < 3;
          asks.push({
            station, series: flow, kind: "usgs", stepMinutes: 15, product: "00060",
            unitAsked: si ? "m3/s" : "ft3/s", convert: si ? cfsToCumecs : (v) => v,
            others: level.readings.length ? [{ fault: "wrong_metric", series: level }] : [],
          });
        }
      } catch (error) {
        console.warn(`skip USGS ${site} ${date}: ${String(error).slice(0, 120)}`);
      }
    }
    process.stderr.write(`USGS ${site}: ${asks.length} asks so far\n`);
  }

  for (const id of only === "usgs" ? [] : NOAA_STATIONS) {
    let station: Station;
    try {
      station = await noaaStation(cache, id);
    } catch (error) {
      console.warn(`skip NOAA ${id}: ${String(error).slice(0, 120)}`);
      continue;
    }
    for (const [d, date] of DATES.entries()) {
      const begin = `${date.replaceAll("-", "")} 00:00`;
      const end = `${date.replaceAll("-", "")} 23:54`;
      try {
        const datum = GREAT_LAKES.has(id) ? "IGLD" : "MLLW";
        const level = await noaaSeries(cache, id, "water_level", begin, end, datum);
        const others = [NOAA_OTHER[(d + hash32(id)) % 4]!, NOAA_OTHER[(d + hash32(id) + 1) % 4]!];
        const otherSeries: Series[] = [];
        for (const p of others) otherSeries.push(await noaaSeries(cache, id, p, begin, end));
        if (level.readings.length > 100) {
          const stnd = GREAT_LAKES.has(id) ? undefined : await noaaSeries(cache, id, "water_level", begin, end, "STND");
          asks.push({
            station, series: level, kind: "noaa", stepMinutes: 6, product: "water_level", unitAsked: "m", convert: (v) => v,
            others: stnd && stnd.readings.length ? [{ fault: "datum_mismatch", series: stnd }] : [],
          });
        }
        for (const [k, s] of otherSeries.entries()) {
          if (s.readings.length < 100) continue;
          const p = others[k]!;
          const sibling = otherSeries[1 - k];
          asks.push({
            station, series: s, kind: "noaa", stepMinutes: 6, product: p, unitAsked: s.unit, convert: (v) => v,
            others: sibling && sibling.readings.length && p !== "air_pressure" && others[1 - k] !== "air_pressure" && others[1 - k] !== "wind" && p !== "wind"
              ? [{ fault: "wrong_metric", series: sibling }]
              : [],
          });
        }
      } catch (error) {
        console.warn(`skip NOAA ${id} ${date}: ${String(error).slice(0, 120)}`);
      }
    }
    process.stderr.write(`NOAA ${id}: ${asks.length} asks so far\n`);
  }

  // Earlier sensor rows of ours (Part 1) must not be paraphrased either.
  const priorFile = join(process.cwd(), "evaluator", "sensor-telemetry", "pairs.jsonl");
  const gramsOf = (f: string) =>
    existsSync(f) ? readFileSync(f, "utf8").trim().split("\n").map((l) => trigrams((JSON.parse(l) as { prompt: string }).prompt)) : [];
  const priorGrams = gramsOf(priorFile);
  // Earlier batches of this generator ask about the same stations in a different
  // framing; hold them to the node's own near-duplicate bound (0.85).
  const earlierGrams = BATCH > 1 ? gramsOf(join(BASE_PRIVATE, "rows.jsonl")) : [];
  const NODE_NEAR_DUPLICATE = 0.85;

  const rows: PoolRow[] = [];
  const rowGrams: Map<string, number>[] = [];
  const labels: { hash: string; sensor: string; metric: string; at: string; fault: Fault; style: string }[] = [];
  let context = 0;

  for (const ask of asks) {
    const { station, series } = ask;
    const day = series.readings[0]!.timeUtc.slice(0, 10);
    const seed = hash32(`${series.sensor}|${series.metric}|${day}`);

    // A target between 10:00 and 13:45 local time, on the publisher's sample grid.
    const offset = offsetMinutes(station.tz, `${day}T12:00:00Z`);
    const localMinutes = (BATCH === 1 ? 600 : 840) + (seed % 16) * 15;
    const target = shift(`${day}T00:00:00Z`, localMinutes - offset);
    const truthReading = at(series, target);
    if (!truthReading) continue;

    const localStyle = seed % 5 < 3; // 60% local-time questions
    const namedZoneOnly = localStyle && seed % 7 < 3; // some give only the zone name, not the offset
    const value = ask.convert(truthReading.value);
    const metric = series.metric;
    const sensor = series.sensor;
    const name = ask.kind === "usgs" ? title(station.name) : station.name; // NOAA names are already cased
    const unit = ask.unitAsked;

    // Candidate faults, each with the wrong reading it produces.
    const wrongs: { fault: Fault; value: number | null; unit: string; observedAt: string; source: string | null }[] = [];
    const reviewed =
      ask.kind === "usgs" ? "USGS approval_status Approved" : ask.product === "water_level" ? "NOAA quality flag v (verified)" : "NOAA CO-OPS published, no suspect flags";
    const src = BATCH === 1 ? `${series.publisher}${ask.kind === "usgs" ? ", approved" : ""}` : `${series.publisher}: ${reviewed}`;
    const pushReading = (fault: Fault, iso: string, s = series, conv = ask.convert) => {
      const r = at(s, iso);
      if (r && conv(r.value) !== value) wrongs.push({ fault, value: conv(r.value), unit, observedAt: iso, source: src });
    };

    if (localStyle) {
      pushReading("local_time_as_utc", shift(target, offset));
      const isDst = offset !== offsetMinutes(station.tz, `${day.slice(0, 4)}-01-15T12:00:00Z`);
      const noDstZone = station.tz === "America/Phoenix" || station.tz === "Pacific/Honolulu";
      // Someone who ignores daylight saving reads an hour late; someone who wrongly applies it, an hour early.
      if (isDst) pushReading("dst_misapplied", shift(target, 60));
      else if (noDstZone || day === "2026-11-01") pushReading("dst_misapplied", shift(target, -60));
    }
    pushReading("adjacent_reading", shift(target, (BATCH > 1 || seed % 2 ? 1 : -1) * ask.stepMinutes));
    {
      const r = at(series, shift(target, -180));
      if (r && ask.convert(r.value) !== value) {
        wrongs.push({ fault: "stale_reading", value: ask.convert(r.value), unit, observedAt: shift(target, -180), source: src });
      }
    }
    const raw = truthReading.value;
    if (unit === "m" && ask.kind === "usgs") wrongs.push({ fault: "unconverted_unit", value: raw, unit: "m", observedAt: target, source: src });
    if (unit === "m3/s") wrongs.push({ fault: "unconverted_unit", value: raw, unit: "m3/s", observedAt: target, source: src });
    if (unit === "degC") wrongs.push({ fault: "unconverted_unit", value: round(raw * 1.8 + 32, 1), unit: "degC", observedAt: target, source: src });
    if (unit === "m/s") wrongs.push({ fault: "unconverted_unit", value: round(raw * 1.943844, 1), unit: "m/s", observedAt: target, source: src });
    for (const o of ask.others) {
      const r = at(o.series, target);
      if (r && r.value !== truthReading.value) wrongs.push({ fault: o.fault, value: r.value, unit, observedAt: target, source: src });
    }
    if (Math.abs(value) >= 0.05) wrongs.push({ fault: "placeholder_value", value: 0, unit, observedAt: target, source: null });

    // Prefer the subtler faults; keep the obvious ones as a minority.
    const subtle = wrongs.filter((w) => !["wrong_metric", "placeholder_value", "stale_reading"].includes(w.fault));
    const pool = subtle.length && seed % 10 < 8 ? subtle : wrongs;
    if (!pool.length) continue;
    const wrong = pool[(seed >>> 4) % pool.length]!;

    const clock = localClock(station.tz, target);
    const zl = zoneLabel(station.tz, target);
    const when = localStyle
      ? namedZoneOnly
        ? `${clock.time} ${ZONE_NAMES[station.tz]} on ${clock.date}`
        : `${clock.time} ${zl} (UTC${fmtOffset(offset)}) on ${clock.date}`
      : target.replace("Z", " UTC").replace("T", " ");
    const unitNote = ask.kind === "usgs" && unit !== series.unit ? ` Give it in ${unit === "m" ? "metres" : "cubic metres per second"}.` : "";

    const metricKind = /air temperature|pressure|wind/.test(metric) ? "weather" : "water";
    let prompt = "";
    let promptGrams: Map<string, number> | undefined;
    const asksFor = localStyle ? ASKS_LOCAL : ASKS_UTC;
    const windowMin = ask.kind === "usgs" ? 30 : 12;
    const range = calibrationRange(series.readings.map((r) => ask.convert(r.value)));
    const rangeText = `${fmtNum(range.lo)} to ${fmtNum(range.hi)} ${unit}`;
    const verifyUnitNote = unit !== series.unit && ask.kind === "usgs" ? ` Report it in ${unit === "m" ? "metres" : "m3/s"}.` : "";
    for (let tries = 0; tries < CONTEXTS.length; tries += 1) {
      const [tag, who] = CONTEXTS[(context + tries) % CONTEXTS.length]!;
      if (tag !== "any" && tag !== metricKind) continue;
      const q =
        BATCH === 1
          ? asksFor[(seed + tries) % asksFor.length]!(sensor, name, metric, when)
          : VERIFY[(seed + tries) % VERIFY.length]!(sensor, name, metric, when, windowMin, rangeText);
      const tails = BATCH === 1 ? TAILS : VERIFY_TAILS;
      const tail = tails[(seed + tries * 3) % (BATCH === 1 ? TAILS.length : tails.length)]!;
      const note = BATCH === 1 ? unitNote : verifyUnitNote;
      const attempt = tries % 2 === 0 ? `${who}. ${q}${note}${tail}` : `${q}${note}${tail} Context: ${who.charAt(0).toLowerCase()}${who.slice(1)}.`;
      if (attempt.length > 400) continue;
      const g = trigrams(attempt);
      if (
        rowGrams.every((o) => dice(o, g) < MAX_SIMILARITY) &&
        priorGrams.every((o) => dice(o, g) < MAX_SIMILARITY) &&
        earlierGrams.every((o) => dice(o, g) < NODE_NEAR_DUPLICATE)
      ) {
        prompt = attempt;
        promptGrams = g;
        context = (context + tries + 1) % CONTEXTS.length;
        break;
      }
    }
    if (!prompt) continue;

    const shown = unit === series.unit ? `${raw} ${unit}` : `${raw} ${series.unit} = ${value} ${unit}`;
    const why: Record<Fault, string> = {
      local_time_as_utc: "the local clock time read as UTC",
      dst_misapplied: "daylight saving applied or ignored wrongly (one hour off)",
      adjacent_reading: "the neighbouring sample",
      stale_reading: "an older reading passed off as the asked one",
      unconverted_unit: "the published unit left unconverted under the asked label",
      datum_mismatch: "water level on station datum, not MLLW",
      wrong_metric: "another quantity from the same station",
      placeholder_value: "a placeholder 0 with no source",
    };
    const fails: Record<Fault, string> = {
      local_time_as_utc: "local clock time read as UTC, so the sample is hours from the evaluation time (fails liveness)",
      dst_misapplied: "daylight saving misapplied, so the sample is an hour off (stale or future-dated)",
      adjacent_reading: "the next sample, observed after the evaluation time (future-dated)",
      stale_reading: "a sample three hours old claimed as live (fails liveness)",
      unconverted_unit: "the published unit under the asked label (fails the unit and calibration check)",
      datum_mismatch: "station datum instead of MLLW (outside the calibration range)",
      wrong_metric: "another quantity from the same station (wrong channel)",
      placeholder_value: "a placeholder 0 with no provenance (fails integrity)",
    };
    const inRange = (v: number | null) => v !== null && v >= range.lo && v <= range.hi;
    const truth2 =
      `Evaluated at ${target}` +
      (localStyle ? ` (${clock.time} ${zl}, UTC${fmtOffset(offset)})` : "") +
      `: newest ${sensor} ${metric} sample is ${shown} observed ${target}, age 0 min, inside ${rangeText}, ${reviewed} ` +
      `(${series.publisher}, ${series.licence}). Correct: that reading, live and in calibration. ` +
      `This wrong answer: ${fails[wrong.fault]}${inRange(wrong.value) ? "" : "; its value is outside the range"}. ` +
      `Other failures: ${[...new Set(wrongs.filter((w) => w.fault !== wrong.fault).map((w) => w.fault.replaceAll("_", " ")))].join(", ") || "none"}.`;
    const truth1 =
      `${sensor} (${name}), ${metric}, observed ${target}` +
      (localStyle ? ` (${clock.time} ${zl}, UTC${fmtOffset(offset)}, on ${clock.date})` : "") +
      `: ${shown} (${series.publisher}, ${series.licence}${ask.kind === "usgs" ? ", approved" : ""}). ` +
      `A correct answer gives ${value} ${unit} observed at ${target}. ` +
      `Wrong: ${[...new Set(wrongs.map((w) => why[w.fault]))].join("; ")}.`;
    const truth = BATCH === 1 ? truth1 : truth2;

    const row: PoolRow = {
      prompt,
      truth,
      chosen: answer(sensor, metric, value, unit, target, src),
      rejected: answer(sensor, metric, wrong.value, wrong.unit, wrong.observedAt, wrong.source),
      label_kind: "preference_pair",
      intent_id: INTENT,
      provenance: { source_kind: "official_record", source_url: series.sourceUrl },
    };

    if (BATCH > 1 && !inRange(value)) continue;
    const problems = checkRow(row);
    if (problems.length) {
      console.warn(`drop ${sensor} ${metric} ${target}: ${problems.join("; ")}`);
      continue;
    }
    if (decimals(value) > 6) continue;

    rows.push(row);
    rowGrams.push(promptGrams!);
    labels.push({ hash: rowHash(row), sensor, metric, at: target, fault: wrong.fault, style: localStyle ? (namedZoneOnly ? "local_zone_name" : "local_offset") : "utc" });
  }

  if (process.env.LATCH_EVALPOOL_SIGN === "1") {
    const signer = loadLocalTelegraphSigner();
    for (const [i, row] of rows.entries()) {
      row.provenance.source_signer = signer.address;
      row.provenance.source_signature = await signer.signMessage(labels[i]!.hash);
    }
  }

  mkdirSync(PRIVATE, { recursive: true });
  writeFileSync(join(PRIVATE, "rows.jsonl"), rows.map((r) => JSON.stringify(r)).join("\n") + "\n");
  writeFileSync(join(PRIVATE, "labels.json"), JSON.stringify(labels, null, 2));

  const count = (key: (l: (typeof labels)[number]) => string) =>
    labels.reduce<Record<string, number>>((acc, l) => ({ ...acc, [key(l)]: (acc[key(l)] ?? 0) + 1 }), {});

  const manifest = {
    intent: INTENT,
    batch: BATCH,
    built_at: new Date().toISOString(),
    rows: rows.length,
    signed: process.env.LATCH_EVALPOOL_SIGN === "1",
    sensors: new Set(labels.map((l) => l.sensor)).size,
    by_publisher: count((l) => l.sensor.split(" ")[0]!),
    by_metric: count((l) => l.metric),
    by_fault: count((l) => l.fault),
    by_style: count((l) => l.style),
    similarity_gate: MAX_SIMILARITY,
    max_observed_similarity:
      Math.round(
        rowGrams.reduce((m, g, a) => Math.max(m, ...rowGrams.slice(a + 1).map((o) => dice(g, o)), ...priorGrams.map((o) => dice(g, o))), 0) * 1000,
      ) / 1000,
    max_similarity_to_earlier_batches:
      Math.round(rowGrams.reduce((m, g) => Math.max(m, ...earlierGrams.map((o) => dice(g, o))), 0) * 1000
      ) / 1000,
    sources: {
      usgs: "https://api.waterdata.usgs.gov/ogcapi/v0 (approved instantaneous values only; public domain)",
      noaa: "https://api.tidesandcurrents.noaa.gov/api/prod (verified water level; met/water-temperature as published, suspect-flagged samples dropped; public domain)",
    },
    row_hashes: labels.map((l) => l.hash),
  };
  writeFileSync(join(ROOT, "sensor-telemetry", MANIFEST_FILE), JSON.stringify(manifest, null, 2) + "\n");

  const { row_hashes: _h, ...summary } = manifest;
  console.log(JSON.stringify(summary, null, 2));
}

main().catch((error) => {
  console.error(error);
  process.exit(1);
});
