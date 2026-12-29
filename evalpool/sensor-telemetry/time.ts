/** Time-zone arithmetic for local-time questions (IANA zones via Intl). */

export function offsetMinutes(tz: string, iso: string): number {
  const d = new Date(iso);
  const local = new Date(d.toLocaleString("en-US", { timeZone: tz }));
  const utc = new Date(d.toLocaleString("en-US", { timeZone: "UTC" }));
  return Math.round((local.getTime() - utc.getTime()) / 60000);
}

export function zoneLabel(tz: string, iso: string): string {
  return new Intl.DateTimeFormat("en-US", { timeZone: tz, timeZoneName: "short" }).formatToParts(new Date(iso)).find((p) => p.type === "timeZoneName")!.value;
}

export function fmtOffset(min: number): string {
  const sign = min < 0 ? "-" : "+";
  const a = Math.abs(min);
  return `${sign}${String(Math.floor(a / 60)).padStart(2, "0")}:${String(a % 60).padStart(2, "0")}`;
}

export function localClock(tz: string, iso: string): { date: string; time: string } {
  const parts = Object.fromEntries(
    new Intl.DateTimeFormat("en-CA", { timeZone: tz, year: "numeric", month: "2-digit", day: "2-digit", hour: "2-digit", minute: "2-digit", hourCycle: "h23" })
      .formatToParts(new Date(iso))
      .map((p) => [p.type, p.value]),
  );
  return { date: `${parts.year}-${parts.month}-${parts.day}`, time: `${parts.hour}:${parts.minute}` };
}

export function shift(iso: string, minutes: number): string {
  return new Date(new Date(iso).getTime() + minutes * 60000).toISOString().replace(".000Z", "Z");
}

/** ft³/s → m³/s, keeping the 3 significant figures USGS publishes discharge to. */
export function cfsToCumecs(cfs: number): number {
  const v = cfs * 0.028316846592;
  if (v === 0) return 0;
  const digits = 3 - Math.ceil(Math.log10(Math.abs(v)));
  const f = 10 ** digits;
  return digits >= 0 ? Math.round(v * f) / f : Math.round(v / 10 ** -digits) * 10 ** -digits;
}
