import { createHash } from "node:crypto";
import { existsSync, mkdirSync, readFileSync, writeFileSync } from "node:fs";
import { setDefaultAutoSelectFamilyAttemptTimeout } from "node:net";
import { join } from "node:path";

// Node gives each address 250 ms to connect before trying the next; distant
// publishers (USGS's cloud from West Africa) need longer, so allow 10 s each.
setDefaultAutoSelectFamilyAttemptTimeout(10_000);

/**
 * Official, open-licensed electricity prices and exchange rates.
 * Every response is cached so a build can be reproduced and audited, and
 * every price is checked against the licence its publisher attaches.
 */

export interface PricePoint {
  zone: string; // bidding zone code, e.g. DE-LU or GB
  startUtc: string; // ISO 8601, start of the settlement interval
  minutes: number; // interval length
  price: number; // native currency per MWh
  currency: "EUR" | "GBP";
  sourceUrl: string; // the exact public API call
  publisher: string;
  licence: string;
  settlementDate?: string; // GB only: UK settlement day (local date)
  settlementPeriod?: number; // GB only: half-hour period 1..46/48/50 of that day
}

const USER_AGENT = "latch-evalpool/1.0 (+https://github.com/Alike001/latch)";

export class SourceCache {
  constructor(
    private readonly dir: string,
    private readonly paceMs = 2_500,
  ) {
    mkdirSync(dir, { recursive: true });
  }

  private last = 0;

  private file(url: string): string {
    return join(this.dir, `${createHash("sha256").update(url).digest("hex").slice(0, 24)}.json`);
  }

  /** Whether a response for this exact URL is already cached. */
  has(url: string): boolean {
    return existsSync(this.file(url));
  }

  async get(url: string): Promise<string> {
    const file = this.file(url);

    if (existsSync(file)) {
      return (JSON.parse(readFileSync(file, "utf8")) as { body: string }).body;
    }
    // A preview build uses only what is already cached.
    if (process.env.LATCH_CACHE_ONLY === "1") throw new Error(`not cached: ${url}`);

    for (let attempt = 0; attempt < 3; attempt += 1) {
      const wait = this.last + this.paceMs - Date.now();
      if (wait > 0) await new Promise((r) => setTimeout(r, wait));
      this.last = Date.now();

      let response: Response;
      let body: string;

      try {
        response = await fetch(url, {
          headers: { "user-agent": USER_AGENT },
          signal: AbortSignal.timeout(90_000),
        });
        body = await response.text();
      } catch {
        // Dropped connections and timeouts are retried like a 5xx.
        await new Promise((r) => setTimeout(r, 10_000 * (attempt + 1)));
        continue;
      }

      if (response.status === 429) {
        // Rate limited (USGS: 1,000 keyless calls an hour). Wait as long as the
        // publisher asks, up to an hour, without spending a retry on it.
        const after = Number(response.headers.get("retry-after"));
        if (Number.isFinite(after) && after > 0 && after <= 3600) {
          process.stderr.write(`rate limited by ${new URL(url).host}; waiting ${after}s\n`);
          await new Promise((r) => setTimeout(r, (after + 5) * 1000));
          attempt -= 1;
          continue;
        }
      }
      if (response.status === 429 || response.status >= 500) {
        await new Promise((r) => setTimeout(r, 10_000 * (attempt + 1)));
        continue;
      }
      if (!response.ok) throw new Error(`${response.status} from ${url}`);

      writeFileSync(file, JSON.stringify({ url, fetchedAt: new Date().toISOString(), body }));
      return body;
    }

    throw new Error(`gave up after repeated 429, 5xx or connection failures: ${url}`);
  }
}

/** Day-ahead prices for one bidding zone and one UTC day, via Energy-Charts. */
export async function energyChartsDay(cache: SourceCache, zone: string, day: string): Promise<PricePoint[]> {
  const start = `${day}T00:00Z`;
  const end = new Date(Date.parse(start) + 86_400_000).toISOString().slice(0, 16) + "Z";
  const url = `https://api.energy-charts.info/price?bzn=${encodeURIComponent(zone)}&start=${start}&end=${end}`;
  const body = JSON.parse(await cache.get(url)) as {
    license_info?: string;
    unix_seconds?: number[];
    price?: (number | null)[];
    unit?: string;
  };

  // Only CC BY data may be redistributed. Some zones are "private and internal use only".
  if (!body.license_info?.startsWith("CC BY 4.0")) {
    throw new Error(`${zone}: licence is not CC BY 4.0 (${body.license_info ?? "none"})`);
  }
  if (body.unit !== "EUR / MWh" || !body.unix_seconds || !body.price || body.unix_seconds.length !== body.price.length) {
    throw new Error(`${zone} ${day}: unexpected response shape`);
  }

  const points: PricePoint[] = [];
  const seconds = body.unix_seconds;

  for (let i = 0; i < seconds.length; i += 1) {
    const price = body.price[i];
    const next = seconds[i + 1] ?? seconds[i]! + (seconds[i]! - (seconds[i - 1] ?? seconds[i]! - 900));
    const startUtc = new Date(seconds[i]! * 1000).toISOString();

    if (price === null || price === undefined || !Number.isFinite(price) || !startUtc.startsWith(day)) continue;

    points.push({
      zone,
      startUtc,
      minutes: Math.round((next - seconds[i]!) / 60),
      price,
      currency: "EUR",
      sourceUrl: url,
      publisher: "Bundesnetzagentur | SMARD.de via Energy-Charts (Fraunhofer ISE)",
      licence: "CC BY 4.0",
    });
  }

  return points;
}

/** GB Market Index Data (APX) half-hourly prices for one UTC day, via Elexon BMRS. */
export async function elexonDay(cache: SourceCache, day: string): Promise<PricePoint[]> {
  const from = `${day}T00:00Z`;
  const to = new Date(Date.parse(from) + 86_400_000).toISOString().slice(0, 16) + "Z";
  const url = `https://data.elexon.co.uk/bmrs/api/v1/balancing/pricing/market-index?from=${from}&to=${to}&dataProviders=APXMIDP&format=json`;
  const body = JSON.parse(await cache.get(url)) as {
    data?: { startTime: string; dataProvider: string; price: number; volume: number; settlementDate: string; settlementPeriod: number }[];
  };

  if (!Array.isArray(body.data)) throw new Error(`GB ${day}: unexpected response shape`);

  return body.data
    .filter((row) => row.dataProvider === "APXMIDP" && row.volume > 0 && Number.isFinite(row.price))
    .filter((row) => row.startTime.startsWith(day))
    .map((row) => ({
      zone: "GB",
      startUtc: new Date(row.startTime).toISOString(),
      minutes: 30,
      price: row.price,
      currency: "GBP" as const,
      sourceUrl: url,
      publisher: "Elexon BMRS Market Index Data (APXMIDP)",
      licence: "Elexon BMRS open data licence",
      settlementDate: row.settlementDate,
      settlementPeriod: row.settlementPeriod,
    }))
    .sort((a, b) => a.startUtc.localeCompare(b.startUtc));
}

export interface UsdRate {
  date: string; // ECB reference date actually used
  usdPerUnit: number;
  sourceUrl: string;
}

/**
 * USD per EUR or per GBP from ECB euro reference rates, for the delivery date or
 * the last ECB business day before it. GBP goes through EUR: USD/GBP = (USD/EUR)/(GBP/EUR).
 */
export async function ecbUsdRate(cache: SourceCache, currency: "EUR" | "GBP", day: string): Promise<UsdRate> {
  // One request for the whole year keeps the slow ECB API to a single cached call.
  const year = day.slice(0, 4);
  const url = `https://data-api.ecb.europa.eu/service/data/EXR/D.USD+GBP.EUR.SP00.A?startPeriod=${Number(year) - 1}-12-15&endPeriod=${year}-12-31&format=jsondata`;
  const body = JSON.parse(await cache.get(url));
  const series = body?.dataSets?.[0]?.series ?? {};
  const dates: string[] = body?.structure?.dimensions?.observation?.[0]?.values?.map((v: { id: string }) => v.id) ?? [];
  const currencies: string[] = body?.structure?.dimensions?.series?.[1]?.values?.map((v: { id: string }) => v.id) ?? [];

  const byCurrency = new Map<string, Map<string, number>>();
  for (const [key, value] of Object.entries<{ observations: Record<string, [number]> }>(series)) {
    const code = currencies[Number(key.split(":")[1])];
    const obs = new Map<string, number>();
    for (const [index, [rate]] of Object.entries(value.observations)) obs.set(dates[Number(index)]!, rate);
    if (code) byCurrency.set(code, obs);
  }

  const usd = byCurrency.get("USD");
  const gbp = byCurrency.get("GBP");
  const date = [...(usd?.keys() ?? [])].filter((d) => d <= day).sort().pop();

  if (!usd || !date) throw new Error(`no ECB USD rate on or before ${day}`);

  const usdPerEur = usd.get(date)!;
  if (currency === "EUR") return { date, usdPerUnit: usdPerEur, sourceUrl: url };

  const gbpPerEur = gbp?.get(date);
  if (!gbpPerEur) throw new Error(`no ECB GBP rate on ${date}`);
  return { date, usdPerUnit: usdPerEur / gbpPerEur, sourceUrl: url };
}
