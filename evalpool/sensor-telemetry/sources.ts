/**
 * Archived, official sensor readings for SENSOR_TELEMETRY_VERIFY_GENERAL.
 *
 * Only readings a publisher has finished reviewing are used, so a reference
 * cannot change after upload:
 *   - USGS Water Data OGC API, `approval_status: "Approved"` (public domain)
 *   - NOAA CO-OPS, water level with quality flag `q: "v"` (verified, public domain);
 *     meteorological and water-temperature series as published.
 * Every response goes through the grid generator's SourceCache, so a build can
 * be repeated and audited byte for byte.
 */

import { SourceCache } from "../grid-power-price/sources.js";

export { SourceCache };

export interface Reading {
  timeUtc: string; // ISO 8601, seconds precision, Z
  value: number;
}

export interface Series {
  sensor: string; // as a buyer would name it, e.g. "USGS 01646500"
  metric: string; // e.g. "gage height"
  unit: string; // the publisher's unit
  readings: Reading[];
  sourceUrl: string;
  publisher: string;
  licence: string;
}

export interface Station {
  sensor: string;
  name: string;
  tz: string; // IANA zone for local-time questions
}

const USGS = "https://api.waterdata.usgs.gov/ogcapi/v0/collections";
const NOAA = "https://api.tidesandcurrents.noaa.gov/api/prod/datagetter";
const NOAA_MD = "https://api.tidesandcurrents.noaa.gov/mdapi/prod/webapi/stations";

export const USGS_PARAMETERS = {
  "00065": { metric: "gage height", unit: "ft" },
  "00060": { metric: "discharge", unit: "ft3/s" },
} as const;

/** USGS time-zone abbreviation + daylight-saving flag → IANA zone. */
function usgsZone(abbr: string, dst: string): string {
  const daylight = dst === "Y";
  switch (abbr) {
    case "EST":
      return "America/New_York";
    case "CST":
      return "America/Chicago";
    case "MST":
      return daylight ? "America/Denver" : "America/Phoenix";
    case "PST":
      return "America/Los_Angeles";
    case "AKST":
      return "America/Anchorage";
    case "HST":
      return "Pacific/Honolulu";
    default:
      throw new Error(`unknown USGS time zone ${abbr}`);
  }
}

export async function usgsStation(cache: SourceCache, site: string): Promise<Station> {
  const body = JSON.parse(await cache.get(`${USGS}/monitoring-locations/items/USGS-${site}?f=json`)) as {
    properties: { monitoring_location_name: string; time_zone_abbreviation: string; uses_daylight_savings: string };
  };
  const p = body.properties;
  return { sensor: `USGS ${site}`, name: p.monitoring_location_name, tz: usgsZone(p.time_zone_abbreviation, p.uses_daylight_savings) };
}

/** Approved instantaneous values for one site and parameter in [fromUtc, toUtc). */
export async function usgsSeries(
  cache: SourceCache,
  site: string,
  parameter: keyof typeof USGS_PARAMETERS,
  fromUtc: string,
  toUtc: string,
): Promise<Series> {
  // One call per parameter was the first form; a call for both halves USGS's
  // keyless quota (1,000 an hour). Use whichever is cached, else the combined one.
  const single =
    `${USGS}/continuous/items?monitoring_location_id=USGS-${site}&parameter_code=${parameter}` +
    `&datetime=${fromUtc}/${toUtc}&limit=1000&f=json`;
  const both =
    `${USGS}/continuous/items?monitoring_location_id=USGS-${site}&parameter_code=00065,00060` +
    `&datetime=${fromUtc}/${toUtc}&limit=2000&f=json`;
  const url = cache.has(single) ? single : both;
  const body = JSON.parse(await cache.get(url)) as {
    features?: {
      properties: { time: string; value: string | null; unit_of_measure: string; approval_status: string; qualifier: unknown; parameter_code: string };
    }[];
  };
  const spec = USGS_PARAMETERS[parameter];
  const readings: Reading[] = [];
  for (const f of body.features ?? []) {
    const p = f.properties;
    if (p.parameter_code !== parameter) continue;
    // Approved, unqualified, numeric, in the unit we expect: anything else is left out.
    if (p.approval_status !== "Approved" || p.qualifier != null || p.value == null) continue;
    // USGS spells cubic feet per second "ft^3/s"; any other unit is a surprise worth stopping for.
    if (p.unit_of_measure.replace("^", "") !== spec.unit) throw new Error(`USGS ${site} ${parameter} unit ${p.unit_of_measure}`);
    const value = Number(p.value);
    if (!Number.isFinite(value)) continue;
    readings.push({ timeUtc: new Date(p.time).toISOString().replace(".000Z", "Z"), value });
  }
  readings.sort((a, b) => a.timeUtc.localeCompare(b.timeUtc));
  return {
    sensor: `USGS ${site}`,
    metric: spec.metric,
    unit: spec.unit,
    readings,
    sourceUrl: url,
    publisher: "U.S. Geological Survey, Water Data API",
    licence: "public domain (USGS)",
  };
}

const TZ_BY_CORR: Record<string, string> = {
  "-5": "America/New_York",
  "-6": "America/Chicago",
  "-7": "America/Denver",
  "-8": "America/Los_Angeles",
  "-9": "America/Anchorage",
  "-10": "Pacific/Honolulu",
};

export async function noaaStation(cache: SourceCache, id: string): Promise<Station> {
  const body = JSON.parse(await cache.get(`${NOAA_MD}/${id}.json`)) as {
    stations: { name: string; state: string; timezonecorr: number; observedst: boolean }[];
  };
  const s = body.stations[0]!;
  let tz = TZ_BY_CORR[String(s.timezonecorr)];
  if (!tz) throw new Error(`NOAA ${id} time zone ${s.timezonecorr}`);
  if (tz === "America/Denver" && !s.observedst) tz = "America/Phoenix";
  return { sensor: `NOAA ${id}`, name: `${s.name}, ${s.state}`, tz };
}

export const NOAA_PRODUCTS = {
  water_level: { metric: "water level", unit: "m" },
  water_temperature: { metric: "water temperature", unit: "degC" },
  air_temperature: { metric: "air temperature", unit: "degC" },
  air_pressure: { metric: "barometric pressure", unit: "hPa" },
  wind: { metric: "wind speed", unit: "m/s" },
} as const;

/** One NOAA CO-OPS product, metric units, GMT, for a UTC day range (YYYYMMDD HH:MM). */
export async function noaaSeries(
  cache: SourceCache,
  id: string,
  product: keyof typeof NOAA_PRODUCTS,
  begin: string,
  end: string,
  datum = "MLLW",
): Promise<Series> {
  const url =
    `${NOAA}?product=${product}&station=${id}&begin_date=${encodeURIComponent(begin)}&end_date=${encodeURIComponent(end)}` +
    (product === "water_level" ? `&datum=${datum}` : "") +
    `&units=metric&time_zone=gmt&application=latch-evalpool&format=json`;
  const body = JSON.parse(await cache.get(url)) as {
    data?: { t: string; v?: string; s?: string; q?: string; f?: string }[];
    error?: { message: string };
  };
  const spec = NOAA_PRODUCTS[product];
  const readings: Reading[] = [];
  for (const d of body.data ?? []) {
    // Water level: verified only. Flags "1" mark a suspect sample (rate of change, limits, flat).
    if (product === "water_level" && d.q !== "v") continue;
    if (d.f && d.f.split(",").some((flag) => flag === "1")) continue;
    const raw = product === "wind" ? d.s : d.v;
    if (raw == null || raw === "") continue;
    const value = Number(raw);
    if (!Number.isFinite(value)) continue;
    readings.push({ timeUtc: `${d.t.replace(" ", "T")}:00Z`, value });
  }
  return {
    sensor: `NOAA ${id}`,
    metric: product === "water_level" ? `water level (${datum})` : spec.metric,
    unit: spec.unit,
    readings,
    sourceUrl: url,
    publisher: "NOAA CO-OPS Tides and Currents",
    licence: "public domain (U.S. Government work)",
  };
}
