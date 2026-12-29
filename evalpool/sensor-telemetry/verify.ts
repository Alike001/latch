/**
 * Independent spot check of built SENSOR_TELEMETRY_VERIFY rows.
 *
 * Samples rows, fetches each row's provenance URL live (no cache), and checks
 * that `chosen` is exactly the publisher's reading at `chosen.observed_at`,
 * after the unit conversion the question asked for. Also checks that the
 * stated local time in the prompt maps to that UTC instant.
 *
 *   npx tsx evalpool/sensor-telemetry/verify.ts [sample=25] [seed=7]
 */

import { readFileSync } from "node:fs";
import { setDefaultAutoSelectFamilyAttemptTimeout } from "node:net";
import { join } from "node:path";

import { cfsToCumecs } from "./time.js";

setDefaultAutoSelectFamilyAttemptTimeout(10_000);

const batch = Number(process.env.LATCH_EVALPOOL_BATCH ?? "1");
const file = join(
  process.cwd(),
  "evalpool",
  "private",
  "sensor-telemetry",
  ...(batch === 1 ? [] : [`batch${batch}`]),
  "rows.jsonl",
);
const rows = readFileSync(file, "utf8")
  .trim()
  .split("\n")
  .map(
    (l) =>
      JSON.parse(l) as {
        prompt: string;
        chosen: string;
        rejected: string;
        provenance: { source_url: string };
      },
  );
const sample = Number(process.argv[2] ?? 25);
let seed = Number(process.argv[3] ?? 7);
const rand = () => (seed = (seed * 1103515245 + 12345) % 2 ** 31) / 2 ** 31;

const picks = new Set<number>();
while (picks.size < Math.min(sample, rows.length))
  picks.add(Math.floor(rand() * rows.length));

const CONVERT: Record<string, (v: number) => number> = {
  "ft>ft": (v) => v,
  "ft>m": (v) => Math.round(v * 0.3048 * 1000) / 1000,
  "ft3/s>ft3/s": (v) => v,
  "ft3/s>m3/s": cfsToCumecs,
};

async function main() {
  let ok = 0;
  let bad = 0;
  for (const i of [...picks].sort((a, b) => a - b)) {
    const row = rows[i]!;
    const c = JSON.parse(row.chosen) as {
      sensor: string;
      metric: string;
      value: number;
      unit: string;
      observed_at: string;
    };
    const url = row.provenance.source_url;
    // A rate limit or outage is not evidence against a row: wait it out, never count it.
    let response = await fetch(url, { signal: AbortSignal.timeout(90_000) });
    for (let tries = 0; response.status === 429 && tries < 3; tries += 1) {
      const after = Math.min(Number(response.headers.get("retry-after")) || 60, 3600);
      console.log(`rate limited; waiting ${after}s`);
      await new Promise((r) => setTimeout(r, (after + 5) * 1000));
      response = await fetch(url, { signal: AbortSignal.timeout(90_000) });
    }
    if (!response.ok) throw new Error(`${response.status} from ${url}: cannot check row ${i}`);
    const body = (await response.json()) as Record<string, unknown>;
    let published: number | undefined;
    let fromUnit = c.unit;

    if (url.includes("waterdata.usgs.gov")) {
      const features = (body.features ?? []) as {
        properties: {
          time: string;
          value: string;
          unit_of_measure: string;
          approval_status: string;
          parameter_code: string;
        };
      }[];
      // A combined call returns both quantities; pick the one this row asked for.
      const code = c.metric === "gage height" ? "00065" : "00060";
      const f = features.find(
        (x) =>
          x.properties.parameter_code === code &&
          new Date(x.properties.time).toISOString().replace(".000Z", "Z") ===
            c.observed_at,
      );
      if (f && f.properties.approval_status === "Approved") {
        fromUnit = f.properties.unit_of_measure.replace("^", "");
        published = CONVERT[`${fromUnit}>${c.unit}`]?.(
          Number(f.properties.value),
        );
      }
    } else {
      const data = (body.data ?? []) as { t: string; v?: string; s?: string }[];
      const d = data.find(
        (x) => `${x.t.replace(" ", "T")}:00Z` === c.observed_at,
      );
      if (d) published = Number(url.includes("product=wind") ? d.s : d.v);
    }

    // A local time in the prompt ("10:45 EDT (UTC-04:00) on 2026-06-03") must map to observed_at.
    let localOk = true;
    const m =
      /(\d{2}):(\d{2}) [A-Z]{3,4} \(UTC([+-]\d{2}):(\d{2})\) on (\d{4}-\d{2}-\d{2})/.exec(
        row.prompt,
      );
    if (m) {
      const [, hh, mm, oh, om, date] = m;
      const sign = oh!.startsWith("-") ? -1 : 1;
      const utc =
        new Date(`${date}T${hh}:${mm}:00Z`).getTime() -
        sign * (Math.abs(Number(oh)) * 60 + Number(om)) * 60000;
      localOk =
        new Date(utc).toISOString().replace(".000Z", "Z") === c.observed_at;
    }

    const match = published !== undefined && published === c.value && localOk;
    match ? ok++ : bad++;
    console.log(
      `#${i} ${c.sensor} ${c.metric} ${c.observed_at}: row ${c.value} ${c.unit}, publisher ${published ?? "missing"} (${fromUnit})${m ? `, local time ${localOk ? "ok" : "WRONG"}` : ""} ${match ? "MATCH" : "MISMATCH"}`,
    );
  }
  console.log(JSON.stringify({ checked: ok + bad, match: ok, mismatch: bad }));
  if (bad) process.exit(1);
}

main().catch((error) => {
  console.error(error);
  process.exit(1);
});
