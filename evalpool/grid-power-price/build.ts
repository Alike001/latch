/**
 * Builds GRID_POWER_PRICE_GENERAL evaluation-pool rows from official, open-licensed
 * prices. Each row asks for one bidding zone and one settlement interval in the
 * past, so its reference answer never goes stale. The rejected answer is one
 * realistic, labelled failure, so the row teaches a judge to tell them apart.
 *
 *   npx tsx evalpool/grid-power-price/build.ts            # build, unsigned
 *   LATCH_EVALPOOL_SIGN=1 npx tsx evalpool/grid-power-price/build.ts   # also sign rows
 *
 * Rows are written to evalpool/private/ (git-ignored): published rows are
 * excluded as leaked. Only the manifest (counts, hashes, sources) is public.
 */
import { existsSync, mkdirSync, readFileSync, writeFileSync } from "node:fs";
import { join } from "node:path";

import { loadLocalTelegraphSigner } from "../../apps/controller/src/telegraph-escrow.js";
import { checkRow, dice, rowHash, trigrams, type PoolRow } from "../lib/pool-row.js";
import { ecbUsdRate, elexonDay, energyChartsDay, SourceCache, type PricePoint } from "./sources.js";

const INTENT = "GRID_POWER_PRICE_GENERAL";
const ROOT = join(process.cwd(), "evalpool"); // run from the repository root
// Batch 1 (14 days, UTC questions) is uploaded and frozen; later batches add
// new question styles and days and never repeat a zone+interval already asked.
const BATCH = Number(process.env.LATCH_EVALPOOL_BATCH ?? "1");
const BASE_PRIVATE = join(ROOT, "private", "grid-power-price");
const PRIVATE = BATCH === 1 ? BASE_PRIVATE : join(BASE_PRIVATE, `batch${BATCH}`);
const MANIFEST_FILE = BATCH === 1 ? "MANIFEST.json" : `MANIFEST-batch${BATCH}.json`;
const MAX_SIMILARITY = 0.75; // node rejects at 0.85; same-template near-duplicates score ~0.82 here

const ZONES: Record<string, { name: string; tz: string }> = {
  "DE-LU": { name: "Germany-Luxembourg", tz: "Europe/Berlin" },
  FR: { name: "France", tz: "Europe/Paris" },
  NL: { name: "the Netherlands", tz: "Europe/Amsterdam" },
  BE: { name: "Belgium", tz: "Europe/Brussels" },
  AT: { name: "Austria", tz: "Europe/Vienna" },
  PL: { name: "Poland", tz: "Europe/Warsaw" },
  CH: { name: "Switzerland", tz: "Europe/Zurich" },
  CZ: { name: "Czechia", tz: "Europe/Prague" },
  GB: { name: "Great Britain", tz: "Europe/London" },
};

// Spread across 2026, including both clock changes (29 Mar, 25 Oct) and
// spring/summer weekends when solar pushes prices negative.
const DAYS_BY_BATCH: Record<number, string[]> = {
  1: [
    "2026-01-14", "2026-02-09", "2026-03-29", "2026-04-19", "2026-05-10", "2026-06-14", "2026-07-05",
    "2026-08-16", "2026-09-13", "2026-10-25", "2026-11-11", "2026-11-29", "2026-12-06", "2026-12-20",
  ],
  // Holidays (New Year, Easter, 1 May, Pentecost, Christmas), winter cold spells,
  // solar-surplus weekends, both clock-change days again (other intervals only).
  2: [
    "2026-01-01", "2026-01-10", "2026-01-21", "2026-01-27", "2026-02-03", "2026-02-15", "2026-02-21",
    "2026-02-26", "2026-03-05", "2026-03-14", "2026-03-22", "2026-03-28", "2026-03-29", "2026-04-05",
    "2026-04-06", "2026-04-12", "2026-04-25", "2026-05-01", "2026-05-16", "2026-05-24", "2026-05-30",
    "2026-06-03", "2026-06-21", "2026-06-27", "2026-07-11", "2026-07-18", "2026-07-26", "2026-08-01",
    "2026-08-09", "2026-08-23", "2026-08-29", "2026-09-05", "2026-09-19", "2026-09-24", "2026-10-04",
    "2026-10-17", "2026-10-24", "2026-10-25", "2026-11-01", "2026-11-15", "2026-11-21", "2026-12-01",
    "2026-12-12", "2026-12-24", "2026-12-25", "2026-12-26",
  ],
};
// Batch 3 asks the EU zones about the batch-2 days (batch 2 ran GB-only while Energy-Charts was down).
DAYS_BY_BATCH[3] = DAYS_BY_BATCH[2]!;
const DAYS = DAYS_BY_BATCH[BATCH] ?? [];
// Optional: LATCH_EVALPOOL_ZONES=GB or LATCH_EVALPOOL_ZONES=DE-LU,FR,... limits a run to some zones.
const ZONE_FILTER = process.env.LATCH_EVALPOOL_ZONES?.split(",").map((z) => z.trim()).filter(Boolean);
// Extra seeded-random intervals per zone and day, on top of the lowest and highest.
const EXTRA_PICKS = Number(process.env.LATCH_EVALPOOL_EXTRA_PICKS ?? "0");
const CLOCK_CHANGE_DAYS = new Set(["2026-03-29", "2026-10-25"]);

// Who is asking. Each scenario is used at most once, so prompts stay distinct.
const SCENARIOS = [
  "A GPU training cluster shifts batch jobs to the cheapest hour",
  "An electric-bus depot plans overnight charging",
  "A cold-storage warehouse pre-cools before peak prices",
  "A battery operator checks whether an arbitrage cycle paid off",
  "A hydrogen electrolyser decides when to run",
  "A municipal water utility schedules pumping",
  "A greenhouse grower plans supplemental lighting",
  "A bitcoin miner curtails when power gets expensive",
  "An aluminium smelter audits its flexible load",
  "A rail operator reconciles traction energy costs",
  "A heat-pump aggregator settles a demand-response event",
  "A desalination plant compares run windows",
  "A paper mill reviews an expensive production shift",
  "A data-centre operator checks a backup-generator test window",
  "An EV fleet manager audits a charging bill",
  "A solar farm owner checks the price it was exposed to",
  "A wind farm operator reviews a curtailment instruction",
  "An industrial bakery plans oven pre-heating",
  "A hospital energy manager verifies a tariff pass-through",
  "A university campus validates its energy-cost model",
  "A steel recycler schedules its electric-arc furnace",
  "A carbon-capture pilot plant logs its energy cost",
  "A ski resort plans snow-making",
  "A cement grinding plant shifts milling to off-peak",
  "An autonomous warehouse robot fleet plans its recharge",
  "A broadcaster audits the cost of a transmitter test",
  "A vertical farm checks its lighting schedule",
  "A home-battery app explains a customer's savings",
  "A port authority audits shore-power costs",
  "An energy journalist fact-checks a reported price",
  "A procurement team benchmarks a fixed-price offer",
  "A chemical plant reviews a chlor-alkali run",
  "A logistics hub prices forklift charging",
  "A grid researcher builds a price-validation dataset",
  "A smart-thermostat vendor tests its price signal",
  "A mining company prices ore-crushing at a European site",
  "A semiconductor fab reviews a power-cost spike",
  "A telecom operator checks a base-station energy bill",
  "A ferry operator prices battery charging in port",
  "A laundry chain plans its washing cycles",
  "An ice-rink operator schedules ice resurfacing",
  "A sawmill checks its kiln-drying costs",
  "A brewery plans refrigeration load",
  "A football stadium audits floodlight testing costs",
  "A cloud provider calibrates a carbon-and-cost scheduler",
  "A fish farm schedules its aeration pumps",
  "A glassworks reviews furnace boosting",
  "A district-heating operator decides between e-boiler and gas",
  "A railway signalling team prices a night-time possession",
  "An insurer reconstructs the energy cost of a business-interruption claim",
  "A cyber-incident responder estimates what a plant outage cost in lost flexibility",
  "An auditor checks a supplier's pass-through invoice line by line",
  "A pumped-hydro operator reviews when it chose to pump",
  "A demand-response platform verifies a baseline for a curtailment payment",
  "A treasury desk marks a power hedge to the realised price",
  "An airport reconciles terminal cooling costs",
  "A chip-packaging plant evaluates a night-shift move",
  "A dairy cooperative checks milk-chilling energy costs",
  "A robotics warehouse tests its cheapest-slot charging policy",
  "A regulator's analyst samples prices for a market-monitoring note",
  "A cold-chain trucking depot prices reefer plug-in time",
  "An academic replicates a published price figure",
  "A solar-plus-storage developer validates a revenue model",
  "A water-treatment plant shifts UV disinfection load",
  "A bank's climate-risk team checks an energy-cost stress input",
  "An electric-ferry route planner prices a recharge stop",
  "A cement kiln operator assesses an electricity-heavy grinding window",
  "A fleet-telematics vendor tests its tariff alert",
  "A crypto-hosting firm checks a client's power invoice",
  "A shipping-container terminal prices crane operations",
  "An e-scooter operator plans battery swaps",
  "A swimming-pool complex schedules water heating",
  "A textile mill reviews an energy-intensive dyeing run",
  "A food processor prices a blast-freezing cycle",
  "A national-lab grid study needs a ground-truth price",
  "A newsroom data desk verifies a price-spike story",
  "An agrivoltaic farm audits its export revenue",
  "A heat-network operator decides whether to charge a thermal store",
  "A rail freight operator audits electric-locomotive costs",
  "A logistics robot vendor benchmarks charging cost across Europe",
];

// Batch 2+: the question names the interval in local clock time (with its UTC offset).
const LOCAL_PHRASINGS = [
  (z: string, c: string, t: string, d: string, tz: string, off: string, m: number, mk: string) =>
    `What was the ${mk} in ${z} (${c}) for the ${m}-minute interval that began at ${t} local time (${tz}, UTC${off}) on ${d}? Give USD per MWh.`,
  (z: string, c: string, t: string, d: string, tz: string, off: string, m: number, mk: string) =>
    `Its clock read ${t} on ${d} in ${tz} (UTC${off}). Find the ${c} ${mk} for the ${m}-minute delivery interval starting then, in US dollars per MWh.`,
  (z: string, c: string, t: string, d: string, tz: string, off: string, m: number, mk: string) =>
    `Local-time request: ${z}, zone ${c}, interval start ${d} ${t} ${tz} time (offset UTC${off}), ${m} minutes. Return the ${mk} converted to USD/MWh.`,
  (z: string, c: string, t: string, d: string, tz: string, off: string, m: number, mk: string) =>
    `On ${d} at ${t} ${tz} time (UTC${off}) a ${m}-minute delivery period started in ${z}. What did the ${c} ${mk} settle at, in dollars per megawatt-hour?`,
];

// Batch 2+: GB questions by settlement day and settlement period.
const SP_PHRASINGS = [
  (n: number, d: string) =>
    `What was the GB Market Index (APX) wholesale price for settlement period ${n} of UK settlement day ${d}? Give it in USD per MWh.`,
  (n: number, d: string) =>
    `Great Britain, settlement day ${d}, settlement period ${n} (half-hours counted from UK local midnight): report the Market Index price in US dollars per MWh.`,
  (n: number, d: string) =>
    `Find the Elexon Market Index Data price (APX) for GB settlement period ${n} on ${d}, converted to USD/MWh.`,
  (n: number, d: string) =>
    `For settlement period ${n} of the ${d} GB settlement day, what did the APX Market Index price come to in dollars per megawatt-hour?`,
  (n: number, d: string) =>
    `Elexon settlement day ${d}, SP${n}: what was the Market Index Data (APXMIDP) price for Great Britain, expressed in USD/MWh?`,
  (n: number, d: string) =>
    `Our meter data is keyed by GB settlement period. Give the APX Market Index price for period ${n} of ${d} in US dollars per MWh.`,
  (n: number, d: string) =>
    `GB wholesale power: settlement date ${d}, period number ${n} of the day. Report the Market Index price, converted to dollars per megawatt-hour.`,
  (n: number, d: string) =>
    `Settlement period ${n} on ${d} (Great Britain, half-hourly market): what did the APX Market Index Data price settle at, in USD per MWh?`,
];

// GBP goes to USD through two ECB euro rates; say so in GB questions.
const GBP_FX_NOTES = [
  " Convert GBP to USD with the ECB euro reference rates for that date (USD per EUR divided by GBP per EUR).",
  " For the dollar figure, cross the ECB's EUR/USD and EUR/GBP reference rates of that day (last business day on weekends).",
  " Use ECB reference rates for the conversion: pounds to euros to dollars, same date.",
  " Express it in USD using that date's ECB euro reference rates for sterling and the dollar.",
];

type Style = "utc" | "local" | "settlement_period";

const PHRASINGS = [
  (z: string, c: string, s: string, m: number, mk: string) =>
    `What was the ${mk} for ${z} (${c}) for the ${m}-minute settlement interval starting ${s} UTC? Give it in USD per MWh.`,
  (z: string, c: string, s: string, m: number, mk: string) =>
    `It needs the ${mk} in bidding zone ${c} (${z}) for the interval beginning ${s} UTC (${m} minutes long), stated in US dollars per megawatt-hour.`,
  (z: string, c: string, s: string, m: number, mk: string) =>
    `Report the ${z} ${mk} (zone ${c}) that applied to the ${m}-minute period from ${s} UTC, converted to USD/MWh.`,
  (z: string, c: string, s: string, m: number, mk: string) =>
    `Which ${mk} cleared in ${c}, ${z}, for delivery in the ${m} minutes starting at ${s} UTC? Answer in dollars per MWh.`,
  (z: string, c: string, s: string, m: number, mk: string) =>
    `Look up the ${mk} for ${z}, zone code ${c}, settlement interval start ${s} UTC, length ${m} min. Return USD/MWh.`,
  (z: string, c: string, s: string, m: number, mk: string) =>
    `For zone ${c} (${z}), what did the ${mk} settle at for the ${m}-minute block that began ${s} UTC, expressed in USD per MWh?`,
];

const FX_NOTES = [
  " Convert with the ECB euro reference rate for that delivery date (or the last ECB business day before it).",
  " Use the European Central Bank reference rate of the delivery day for the dollar conversion; on weekends take the previous business day.",
  " The dollar figure should rest on the ECB's published reference rate for that date.",
  " For currency, apply that day's ECB euro foreign-exchange reference rate.",
  " Base the USD conversion on the ECB daily reference rate (last business day if the date fell on a weekend).",
];

type Fault =
  | "unconverted_currency"
  | "adjacent_interval"
  | "wrong_zone"
  | "local_time_as_utc"
  | "sign_dropped"
  | "hourly_average"
  | "settlement_period_misread";

interface Candidate {
  style: Style;
  point: PricePoint;
  usd: number;
  fx: { date: string; rate: number; url: string };
  wrong: { fault: Fault; usd: number; note: string; reportedCurrency: string };
}

const round2 = (n: number) => Math.round(n * 100) / 100;

function marketName(p: PricePoint): string {
  // Batch 1 wording is kept exactly (its rows are uploaded); later batches avoid "GB GB".
  if (p.zone === "GB") return BATCH === 1 ? "GB Market Index (APX) wholesale price" : "Market Index (APX) wholesale price";
  return "day-ahead wholesale electricity price";
}

function offsetMinutes(tz: string, iso: string): number {
  const date = new Date(iso);
  const local = new Date(date.toLocaleString("en-US", { timeZone: tz }));
  const utc = new Date(date.toLocaleString("en-US", { timeZone: "UTC" }));
  return Math.round((local.getTime() - utc.getTime()) / 60_000);
}

function localClock(tz: string, iso: string): { date: string; time: string; offset: string } {
  const parts = Object.fromEntries(
    new Intl.DateTimeFormat("en-GB", {
      timeZone: tz, year: "numeric", month: "2-digit", day: "2-digit", hour: "2-digit", minute: "2-digit", hourCycle: "h23",
    }).formatToParts(new Date(iso)).map((x) => [x.type, x.value]),
  );
  const off = offsetMinutes(tz, iso);
  const sign = off >= 0 ? "+" : "-";
  const hh = String(Math.floor(Math.abs(off) / 60)).padStart(2, "0");
  const mm = String(Math.abs(off) % 60).padStart(2, "0");
  return { date: `${parts.year}-${parts.month}-${parts.day}`, time: `${parts.hour}:${parts.minute}`, offset: `${sign}${hh}:${mm}` };
}

function distinct(a: number, b: number): boolean {
  return Math.abs(a - b) >= Math.max(2, Math.abs(a) * 0.05);
}

/** Every realistic failure that gives a clearly different number for this point. */
function faultsFor(
  p: PricePoint,
  usd: number,
  rate: number,
  day: Map<string, PricePoint[]>,
  style: Style = "utc",
): Candidate["wrong"][] {
  const series = day.get(p.zone)!;
  const at = (iso: string, zone = p.zone) => day.get(zone)?.find((q) => q.startUtc === iso);
  const shift = (minutes: number) => new Date(Date.parse(p.startUtc) + minutes * 60_000).toISOString();
  const out: Candidate["wrong"][] = [];

  if (distinct(usd, p.price)) {
    out.push({ fault: "unconverted_currency", usd: p.price, reportedCurrency: "USD", note: `the ${p.currency} figure labelled as USD` });
  }

  const next = at(shift(p.minutes));
  if (next && distinct(usd, next.price * rate)) {
    out.push({ fault: "adjacent_interval", usd: next.price * rate, reportedCurrency: "USD", note: `the price of the following interval (${next.startUtc})` });
  }

  for (const zone of Object.keys(ZONES)) {
    const other = zone !== p.zone && p.zone !== "GB" && zone !== "GB" ? at(p.startUtc, zone) : undefined;
    if (other && distinct(usd, other.price * rate)) {
      out.push({ fault: "wrong_zone", usd: other.price * rate, reportedCurrency: "USD", note: `the ${zone} price for the same interval` });
      break;
    }
  }

  const offset = offsetMinutes(ZONES[p.zone]!.tz, p.startUtc);
  if (style === "settlement_period" && p.settlementDate && p.settlementPeriod) {
    // Naive mapping: period N starts (N-1) half-hours after 00:00 UTC of the settlement day.
    const naive = new Date(Date.parse(`${p.settlementDate}T00:00:00Z`) + (p.settlementPeriod - 1) * 1_800_000).toISOString();
    const wrong = naive !== p.startUtc ? at(naive) : undefined;
    if (wrong && distinct(usd, wrong.price * rate)) {
      out.push({ fault: "settlement_period_misread", usd: wrong.price * rate, reportedCurrency: "USD", note: `period counted from UTC midnight (${naive})` });
    }
  } else {
    // A UTC question misread as local shifts back; a local question misread as UTC shifts forward.
    const misread = offset !== 0 ? at(shift(style === "local" ? offset : -offset)) : undefined;
    if (misread && distinct(usd, misread.price * rate)) {
      out.push({ fault: "local_time_as_utc", usd: misread.price * rate, reportedCurrency: "USD", note: `local time read as UTC (interval ${misread.startUtc})` });
    }
  }

  if (p.price < 0 && distinct(usd, -usd)) {
    out.push({ fault: "sign_dropped", usd: -usd, reportedCurrency: "USD", note: "a negative price reported as positive" });
  }

  if (p.minutes < 60) {
    const hour = p.startUtc.slice(0, 13);
    const inHour = series.filter((q) => q.startUtc.startsWith(hour));
    const mean = inHour.reduce((s, q) => s + q.price, 0) / inHour.length;
    if (inHour.length === 60 / p.minutes && distinct(usd, mean * rate)) {
      out.push({ fault: "hourly_average", usd: mean * rate, reportedCurrency: "USD", note: "the hourly average instead of the requested interval" });
    }
  }

  return out;
}

function answer(p: PricePoint, usd: number, currency: string, fxDate: string, rate: number): string {
  return JSON.stringify({
    lmp_usd_per_mwh: round2(usd),
    node_or_zone: p.zone,
    market: p.zone === "GB" ? "GB Market Index (APXMIDP)" : "day-ahead",
    interval_start: p.startUtc.replace(".000Z", "Z"),
    currency,
    native_price: p.price,
    native_currency: p.currency,
    fx_usd_per_unit: Math.round(rate * 10_000) / 10_000,
    fx_date: fxDate,
  });
}

async function main() {
  const cache = new SourceCache(join(ROOT, "private", "cache"));
  const candidates: Candidate[] = [];
  let seed = 20261222;
  const random = () => ((seed = (seed * 1103515245 + 12345) % 2 ** 31) / 2 ** 31);

  // Facts and prompts already in earlier batches are never repeated.
  const usedFacts = new Set<string>();
  const priorGrams: Map<string, number>[] = [];
  if (BATCH > 1) {
    for (let b = 1; b < BATCH; b += 1) {
      const dir = b === 1 ? BASE_PRIVATE : join(BASE_PRIVATE, `batch${b}`);
      if (!existsSync(join(dir, "labels.json"))) throw new Error(`batch ${b} files missing in ${dir}`);
      for (const l of JSON.parse(readFileSync(join(dir, "labels.json"), "utf8")) as { zone: string; interval: string }[]) {
        usedFacts.add(`${l.zone}|${l.interval}`);
      }
      for (const line of readFileSync(join(dir, "rows.jsonl"), "utf8").trim().split("\n")) {
        priorGrams.push(trigrams((JSON.parse(line) as PoolRow).prompt));
      }
    }
  }

  const failures = new Map<string, number>();
  for (const date of DAYS) {
    const day = new Map<string, PricePoint[]>();

    for (const zone of Object.keys(ZONES).filter((z) => !ZONE_FILTER || ZONE_FILTER.includes(z))) {
      if ((failures.get(zone === "GB" ? "elexon" : "energy-charts") ?? 0) >= 3) continue; // source is down: skip it
      try {
        day.set(zone, zone === "GB" ? await elexonDay(cache, date) : await energyChartsDay(cache, zone, date));
      } catch (error) {
        const source = zone === "GB" ? "elexon" : "energy-charts";
        failures.set(source, (failures.get(source) ?? 0) + 1);
        console.warn(`skip ${zone} ${date}: ${(error as Error).message}`);
      }
    }

    for (const [zone, series] of day) {
      if (series.length < 24) continue;
      const sorted = [...series].sort((a, b) => a.price - b.price);
      const picks = new Set([sorted[0]!, sorted[sorted.length - 1]!, series[Math.floor(random() * series.length)]!]);
      for (let extra = 0; extra < EXTRA_PICKS; extra += 1) picks.add(series[Math.floor(random() * series.length)]!);
      if (BATCH > 1 && CLOCK_CHANGE_DAYS.has(date)) {
        // The hours around the clock change are where time handling breaks.
        for (const q of series) {
          const h = Number(q.startUtc.slice(11, 13));
          if (h >= 0 && h <= 2) picks.add(q);
        }
      }
      const fx = await ecbUsdRate(cache, series[0]!.currency, date);

      for (const point of picks) {
        if (usedFacts.has(`${point.zone}|${point.startUtc.replace(".000Z", "Z")}`)) continue;
        usedFacts.add(`${point.zone}|${point.startUtc.replace(".000Z", "Z")}`);
        const style: Style =
          BATCH === 1
            ? "utc"
            : zone === "GB"
              ? (["settlement_period", "local", "utc"] as const)[candidates.length % 3]!
              : candidates.length % 2 === 1 ? "utc" : "local";
        const usd = point.price * fx.usdPerUnit;
        const faults = faultsFor(point, usd, fx.usdPerUnit, day, style);
        if (faults.length === 0) continue;
        // Prefer the time-handling fault when the question is about time handling.
        const timeFault = faults.find((f) => f.fault === "local_time_as_utc" || f.fault === "settlement_period_misread");
        // Batch 2+: currency mix-ups are the easiest fault to spot, so prefer the subtler ones.
        const subtle = BATCH > 1 ? faults.filter((f) => f.fault !== "unconverted_currency") : [];
        const wrong =
          style !== "utc" && timeFault && random() < 0.6
            ? timeFault
            : subtle.length && random() < 0.75
              ? subtle[Math.floor(random() * subtle.length)]!
              : faults[Math.floor(random() * faults.length)]!;
        candidates.push({ style, point, usd, fx: { date: fx.date, rate: fx.usdPerUnit, url: fx.sourceUrl }, wrong });
      }
    }
    console.log(`${date}: ${candidates.length} candidates so far`);
  }

  // Assemble rows, keeping prompts mutually distinct.
  const rows: PoolRow[] = [];
  const labels: { hash: string; zone: string; interval: string; fault: Fault; style: Style }[] = [];
  const rowGrams: Map<string, number>[] = [];
  let scenario = 0;

  for (const [i, c] of candidates.entries()) {
    const p = c.point;
    const zone = ZONES[p.zone]!;
    const start = p.startUtc.replace(".000Z", "Z");
    const clock = localClock(zone.tz, p.startUtc);
    const ask =
      c.style === "local"
        ? LOCAL_PHRASINGS[i % LOCAL_PHRASINGS.length]!(zone.name, p.zone, clock.time, clock.date, zone.tz, clock.offset, p.minutes, marketName(p))
        : c.style === "settlement_period"
          ? SP_PHRASINGS[i % SP_PHRASINGS.length]!(p.settlementPeriod!, p.settlementDate!)
          : PHRASINGS[i % PHRASINGS.length]!(zone.name, p.zone, start, p.minutes, marketName(p));
    let prompt = "";
    let promptGrams: Map<string, number> | undefined;

    for (let tries = 0; tries < SCENARIOS.length; tries += 1) {
      const who = SCENARIOS[(scenario + tries) % SCENARIOS.length]!;
      const notes = BATCH > 1 && p.currency === "GBP" ? GBP_FX_NOTES : FX_NOTES;
      const fxNote = notes[(i * 3 + tries) % notes.length]!;
      const attempt = tries % 2 === 0 ? `${who}. ${ask}${fxNote}` : `${ask}${fxNote} Context: ${who.charAt(0).toLowerCase()}${who.slice(1)}.`;
      const g = trigrams(attempt);
      if (rowGrams.every((o) => dice(o, g) < MAX_SIMILARITY) && priorGrams.every((o) => dice(o, g) < MAX_SIMILARITY)) {
        prompt = attempt;
        promptGrams = g;
        scenario = (scenario + tries + 1) % SCENARIOS.length;
        break;
      }
    }
    if (!prompt) continue;

    const priceFacts =
      `${p.price} ${p.currency}/MWh (${p.publisher}, ${p.licence}). At the ECB reference rate of ${c.fx.date} ` +
      `(${c.fx.rate.toFixed(4)} USD per ${p.currency}) that is ${round2(c.usd)} USD/MWh.`;
    const neg = p.price < 0 ? ", keeping the negative sign" : "";
    const truth =
      c.style === "local"
        ? `${zone.name} (${p.zone}) ${marketName(p)} for the ${p.minutes}-minute interval starting ${clock.time} local time ` +
          `(${zone.tz}, UTC${clock.offset}) on ${clock.date}, which is ${start} UTC: ${priceFacts} A correct answer gives about ` +
          `${round2(c.usd)} USD/MWh for exactly this interval${neg}. Wrong: reading the local time as UTC, unconverted ` +
          `${p.currency}, a neighbouring interval or another zone.`
        : c.style === "settlement_period"
          ? `GB settlement day ${p.settlementDate}, settlement period ${p.settlementPeriod} starts ${start} UTC ` +
            `(periods count half-hours from UK local midnight${offsetMinutes(zone.tz, p.startUtc) ? "; UK clocks were on BST, UTC+1" : ""}). ` +
            `Market Index (APXMIDP) price: ${priceFacts} A correct answer gives about ${round2(c.usd)} USD/MWh for this period${neg}. ` +
            `Wrong: counting periods from UTC midnight, a neighbouring period, or the unconverted GBP figure.`
          : `${zone.name} (${p.zone}) ${marketName(p)} for the ${p.minutes}-minute interval starting ${start} UTC: ` +
      `${p.price} ${p.currency}/MWh (${p.publisher}, ${p.licence}). At the ECB reference rate of ${c.fx.date} ` +
      `(${c.fx.rate.toFixed(4)} USD per ${p.currency}) that is ${round2(c.usd)} USD/MWh. A correct answer gives about ` +
      `${round2(c.usd)} USD/MWh for exactly this zone and interval${p.price < 0 ? ", keeping the negative sign" : ""}. ` +
      `Wrong: unconverted ${p.currency}, a neighbouring interval, another zone, local time read as UTC, or an hourly average.`;

    const row: PoolRow = {
      prompt,
      truth,
      chosen: answer(p, c.usd, "USD", c.fx.date, c.fx.rate),
      rejected: answer(p, c.wrong.usd, c.wrong.reportedCurrency, c.fx.date, c.fx.rate),
      label_kind: "preference_pair",
      intent_id: INTENT,
      provenance: { source_kind: "official_record", source_url: p.sourceUrl },
    };

    const problems = checkRow(row);
    if (problems.length) {
      console.warn(`drop ${p.zone} ${start}: ${problems.join("; ")}`);
      continue;
    }

    rows.push(row);
    rowGrams.push(promptGrams!);
    labels.push({ hash: rowHash(row), zone: p.zone, interval: start, fault: c.wrong.fault, style: c.style });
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

  const count = <K extends string>(key: (l: (typeof labels)[number]) => K) =>
    labels.reduce<Record<string, number>>((acc, l) => ({ ...acc, [key(l)]: (acc[key(l)] ?? 0) + 1 }), {});

  const manifest = {
    intent: INTENT,
    batch: BATCH,
    days: DAYS.length,
    built_at: new Date().toISOString(),
    rows: rows.length,
    signed: process.env.LATCH_EVALPOOL_SIGN === "1",
    by_zone: count((l) => l.zone),
    by_fault: count((l) => l.fault),
    by_style: count((l) => l.style),
    negative_price_rows: candidates.filter((c) => c.point.price < 0).length,
    similarity_gate: MAX_SIMILARITY,
    max_observed_similarity: Math.round(
      rowGrams.reduce((m, g, a) => Math.max(m, ...rowGrams.slice(a + 1).map((o) => dice(g, o)), ...priorGrams.map((o) => dice(g, o))), 0) * 1000,
    ) / 1000,
    sources: {
      europe: "https://api.energy-charts.info (Bundesnetzagentur | SMARD.de, CC BY 4.0, checked per response)",
      great_britain: "https://data.elexon.co.uk/bmrs/api/v1 (Elexon BMRS open data licence)",
      fx: "https://data-api.ecb.europa.eu (ECB euro reference rates)",
    },
    row_hashes: labels.map((l) => l.hash),
  };
  writeFileSync(join(ROOT, "grid-power-price", MANIFEST_FILE), JSON.stringify(manifest, null, 2) + "\n");

  console.log(JSON.stringify({ rows: manifest.rows, by_zone: manifest.by_zone, by_fault: manifest.by_fault, by_style: manifest.by_style }, null, 2));
}

main().catch((error) => {
  console.error(error);
  process.exit(1);
});
