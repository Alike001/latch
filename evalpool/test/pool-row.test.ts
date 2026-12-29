import { keccak256, recoverMessageAddress, toBytes } from "viem";
import { privateKeyToAccount } from "viem/accounts";
import { describe, expect, it } from "vitest";

import { checkRow, goJsonString, normalise, rowHash, similarity, storedForm, type PoolRow } from "../lib/pool-row.js";

const base: PoolRow = {
  prompt: "What was the day-ahead price for France (FR) for the 15-minute interval starting 2026-06-14T11:45Z UTC?",
  truth: "France (FR) day-ahead price was -12.5 EUR/MWh; about -14.46 USD/MWh, keeping the negative sign.",
  chosen: '{"lmp_usd_per_mwh":-14.46,"node_or_zone":"FR"}',
  rejected: '{"lmp_usd_per_mwh":14.46,"node_or_zone":"FR"}',
  label_kind: "preference_pair",
  intent_id: "GRID_POWER_PRICE_GENERAL",
  provenance: { source_kind: "official_record", source_url: "https://api.energy-charts.info/price?bzn=FR" },
};

describe("stored form", () => {
  it("normalises like the node: NFC, collapsed whitespace, trimmed", () => {
    expect(normalise("  a\n\t b  ")).toBe("a b");
    expect(normalise("e\u0301")).toBe("\u00e9");
  });

  it("escapes <, > and & the way Go's encoding/json does", () => {
    expect(goJsonString("a<b>&c")).toBe('"a\\u003cb\\u003e\\u0026c"');
  });

  it("orders keys prompt, chosen, rejected, truth with no spaces", () => {
    const form = storedForm({ prompt: "p  1", chosen: "c", rejected: "r", truth: "t" });
    expect(form).toBe('{"prompt":"p 1","chosen":"c","rejected":"r","truth":"t"}');
    expect(rowHash({ prompt: "p  1", chosen: "c", rejected: "r", truth: "t" })).toBe(keccak256(toBytes(form)));
  });

  it("produces a signature over '0x' + hash that recovers to the signer", async () => {
    const account = privateKeyToAccount(`0x${"11".repeat(32)}`);
    const hash = rowHash(base);
    const signature = await account.signMessage({ message: hash });
    expect(await recoverMessageAddress({ message: hash, signature })).toBe(account.address);
  });
});

describe("row checks", () => {
  it("accepts a well-formed row", () => {
    expect(checkRow(base)).toEqual([]);
  });

  it("rejects identical answers and a truth equal to the rejected answer", () => {
    expect(checkRow({ ...base, rejected: base.chosen })).toContain("chosen equals rejected");
    expect(checkRow({ ...base, truth: base.rejected })).toContain("truth equals rejected");
  });

  it("flags prompts longer than the 400 characters the judge reads", () => {
    expect(checkRow({ ...base, prompt: "x".repeat(401) }).join()).toMatch(/judge reads 400/);
  });
});

describe("similarity", () => {
  it("is 1 for identical prompts and low for unrelated ones", () => {
    expect(similarity(base.prompt, base.prompt)).toBe(1);
    expect(similarity(base.prompt, "Which ship is waiting longest at the Port of Rotterdam?")).toBeLessThan(0.3);
  });

  it("puts prompts that differ only in zone and time above the build's 0.7 gate", () => {
    const other = base.prompt.replace("France (FR)", "Belgium (BE)").replace("11:45", "12:00");
    expect(similarity(base.prompt, other)).toBeGreaterThan(0.7);
  });
});
