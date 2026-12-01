import { ProviderError, type CanonicalTelemetryResponse } from "./provider.js";

/**
 * Real public sensors, read directly from the agency that publishes them.
 * A reading is returned only if the publisher dated it and it is recent enough.
 * Nothing is estimated and no model is used.
 */

interface Reading {
  value: number;
  unit: string;
  observedAt: string;
}

interface Source {
  pattern: RegExp;
  publisher: string;
  maxAgeSeconds: number;
  metrics: Record<string, (station: string) => { url: string; parse: (text: string) => Reading }>;
}

type FetchLike = (url: string, init: RequestInit) => Promise<Response>;

const MALFORMED = "publisher response has no dated numeric reading";

function finite(value: unknown): number {
  if (
    (typeof value !== "string" && typeof value !== "number") ||
    String(value).trim() === "" ||
    !Number.isFinite(Number(value))
  ) {
    throw new Error(MALFORMED);
  }

  return Number(value);
}

function instant(value: unknown): string {
  const date = new Date(String(value));

  if (Number.isNaN(date.getTime())) {
    throw new Error(MALFORMED);
  }

  return date.toISOString();
}

function coops(product: string, unit: string) {
  return (station: string) => ({
    url: `https://api.tidesandcurrents.noaa.gov/api/prod/datagetter?product=${product}&station=${station}&date=latest&units=metric&time_zone=gmt&format=json&application=latch`,
    parse: (text: string): Reading => {
      const body = JSON.parse(text);

      if (String(body.metadata?.id) !== station || body.data?.length !== 1) {
        throw new Error(MALFORMED);
      }

      const row = body.data[0];

      // Any raised quality flag means the publisher doubts the value.
      if (!/^0(,0)*$/.test(String(row.f))) {
        throw new Error("publisher flagged the reading");
      }

      return {
        value: finite(row.v),
        unit,
        observedAt: instant(`${String(row.t).replace(" ", "T")}:00Z`),
      };
    },
  });
}

function usgs(parameter: string, unit: string) {
  return (station: string) => ({
    url: `https://api.waterdata.usgs.gov/ogcapi/v0/collections/latest-continuous/items?f=json&monitoring_location_id=USGS-${station}&parameter_code=${parameter}`,
    parse: (text: string): Reading => {
      const features = JSON.parse(text).features;
      const reading = features?.[0]?.properties;

      // Several instruments for one quantity is ambiguous, so refuse.
      if (
        features?.length !== 1 ||
        reading?.monitoring_location_id !== `USGS-${station}` ||
        reading.parameter_code !== parameter ||
        reading.unit_of_measure !== unit
      ) {
        throw new Error(MALFORMED);
      }

      return {
        value: finite(reading.value),
        unit,
        observedAt: instant(reading.time),
      };
    },
  });
}

function ndbc(column: string, unit: string) {
  return (station: string) => ({
    url: `https://www.ndbc.noaa.gov/data/realtime2/${station}.txt`,
    parse: (text: string): Reading => {
      const [header, units, ...rows] = text.split("\n");
      const names = header?.replace(/^#/, "").trim().split(/\s+/) ?? [];
      const index = names.indexOf(column);

      if (
        index < 0 ||
        units?.replace(/^#/, "").trim().split(/\s+/)[index] !== unit.replace("°C", "degC")
      ) {
        throw new Error(MALFORMED);
      }

      // Newest first. "MM" marks a missing value, so take the newest real one.
      const row = rows
        .map((line) => line.trim().split(/\s+/))
        .find((cells) => cells[index] !== undefined && cells[index] !== "MM");

      if (!row) {
        throw new Error(MALFORMED);
      }

      const [year, month, day, hour, minute] = row;
      return {
        value: finite(row[index]),
        unit,
        observedAt: instant(`${year}-${month}-${day}T${hour}:${minute}:00Z`),
      };
    },
  });
}

const SOURCES: Source[] = [
  {
    pattern: /^(?:(?:NOAA )?CO-?OPS[ -](?:tide )?(?:(?:station|gauge|gage) )?|NOAA tide (?:station|gauge|gage) )(\d{7})$/i,
    publisher: "NOAA CO-OPS",
    maxAgeSeconds: 1_800,
    metrics: {
      "water temperature": coops("water_temperature", "°C"),
      "air temperature": coops("air_temperature", "°C"),
      "air pressure": coops("air_pressure", "hPa"),
      "barometric pressure": coops("air_pressure", "hPa"),
    },
  },
  {
    pattern: /^(?:(?:NOAA )?NDBC[ -](?:station |buoy )?|NOAA buoy )([0-9A-Z]{5})$/i,
    publisher: "NOAA NDBC",
    maxAgeSeconds: 7_200,
    metrics: {
      "sea temperature": ndbc("WTMP", "°C"),
      "water temperature": ndbc("WTMP", "°C"),
      "wave height": ndbc("WVHT", "m"),
      "air temperature": ndbc("ATMP", "°C"),
      "wind speed": ndbc("WSPD", "m/s"),
      "barometric pressure": ndbc("PRES", "hPa"),
    },
  },
  {
    pattern: /^USGS[ -](?:(?:NWIS )?(?:site|station|gauge|gage) )?(\d{8,15})$/i,
    publisher: "USGS NWIS",
    maxAgeSeconds: 7_200,
    metrics: {
      "gage height": usgs("00065", "ft"),
      discharge: usgs("00060", "ft^3/s"),
      streamflow: usgs("00060", "ft^3/s"),
      "water temperature": usgs("00010", "degC"),
    },
  },
];

const CACHE_MS = 60_000;
const MAX_CACHE_ENTRIES = 50;
const MAX_IN_FLIGHT = 20;
const MAX_BYTES = 4_000_000;
const TIMEOUT_MS = 8_000;

export class PublisherSources {
  private readonly cache = new Map<
    string,
    { at: number; text: Promise<string> }
  >();
  private inFlight = 0;

  constructor(
    private readonly fetchImpl: FetchLike = fetch,
    private readonly now: () => Date = () => new Date(),
  ) {}

  handles(sensor: string): boolean {
    return SOURCES.some((source) => source.pattern.test(sensor.trim()));
  }

  async query(sensor: string, metric: string): Promise<CanonicalTelemetryResponse> {
    const source = SOURCES.find((entry) => entry.pattern.test(sensor.trim()));
    const station = source?.pattern.exec(sensor.trim())?.[1]?.toUpperCase();

    if (!source || !station) {
      throw new ProviderError(
        404,
        "sensor_not_shareable",
        "Requested sensor is not available from this Provider",
      );
    }

    const key = metric.trim().toLowerCase();

    if (!Object.hasOwn(source.metrics, key)) {
      throw new ProviderError(
        422,
        "metric_not_supported",
        `${source.publisher} metrics served: ${Object.keys(source.metrics).join(", ")}`,
      );
    }

    let reading: Reading;

    try {
      reading = await this.load(source.metrics[key]!(station));
    } catch (error) {
      if (error instanceof ProviderError) {
        throw error;
      }

      throw new ProviderError(
        503,
        "publisher_unavailable",
        `${source.publisher} could not be reached`,
      );
    }

    const ageSeconds =
      (this.now().getTime() - new Date(reading.observedAt).getTime()) / 1000;

    if (ageSeconds < 0) {
      throw new ProviderError(
        409,
        "telemetry_from_future",
        "Publisher timestamp is in the future",
      );
    }

    if (ageSeconds > source.maxAgeSeconds) {
      throw new ProviderError(
        409,
        "telemetry_stale",
        `Latest ${source.publisher} reading is older than ${source.maxAgeSeconds} seconds`,
      );
    }

    return {
      sensor,
      metric,
      value: reading.value,
      unit: reading.unit,
      observed_at: reading.observedAt,
      source: source.publisher,
      integrity: "not_required",
      served_at: this.now().toISOString(),
    };
  }

  private async load(request: {
    url: string;
    parse: (text: string) => Reading;
  }): Promise<Reading> {
    const text = await this.text(request.url);

    // The publisher answered but has no usable reading for this question. That
    // is a 404. An unreachable publisher stays a 503.
    try {
      return request.parse(text);
    } catch {
      throw new ProviderError(
        404,
        "reading_not_available",
        "The publisher has no usable dated reading for this sensor and metric",
      );
    }
  }

  /** Caches the publisher document, shared by every metric read from it. */
  private text(url: string): Promise<string> {
    const now = this.now().getTime();
    const cached = this.cache.get(url);

    if (cached && now - cached.at < CACHE_MS) {
      return cached.text;
    }

    if (this.inFlight >= MAX_IN_FLIGHT) {
      throw new ProviderError(503, "provider_busy", "Provider is busy, try again");
    }

    this.inFlight += 1;
    const text = this.download(url).finally(() => {
      this.inFlight -= 1;
    });

    this.cache.delete(url);
    this.cache.set(url, { at: now, text });
    // Failures are not cached.
    text.catch(() => {
      if (this.cache.get(url)?.text === text) {
        this.cache.delete(url);
      }
    });

    if (this.cache.size > MAX_CACHE_ENTRIES) {
      this.cache.delete(this.cache.keys().next().value!);
    }

    return text;
  }

  private async download(url: string): Promise<string> {
    const response = await this.fetchImpl(url, {
      headers: { "User-Agent": "latch-telemetry-provider" },
      signal: AbortSignal.timeout(TIMEOUT_MS),
    });

    if ([400, 404].includes(response.status)) {
      throw new ProviderError(
        404,
        "reading_not_available",
        "The publisher does not know this sensor",
      );
    }

    if (!response.ok || !response.body) {
      throw new Error(`publisher answered HTTP ${response.status}`);
    }

    const chunks: Uint8Array[] = [];
    let size = 0;

    for await (const chunk of response.body) {
      size += chunk.length;

      if (size > MAX_BYTES) {
        throw new Error("publisher response is too large");
      }

      chunks.push(chunk);
    }

    return Buffer.concat(chunks).toString("utf8");
  }
}
