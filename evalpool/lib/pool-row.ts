import { keccak256, toBytes } from "viem";

/**
 * Telegraph evaluation-pool rows, built the way the node stores and hashes them.
 * Spec: https://anjoman.ai/docs/scoring/contribute-evaluation-data
 * (Unicode NFC, runs of whitespace collapsed, ends trimmed, Go encoding/json
 * escaping, keys in the order prompt, chosen, rejected, truth).
 */

export interface PoolRow {
  prompt: string;
  truth: string;
  chosen: string;
  rejected: string;
  label_kind: "preference_pair";
  intent_id: string;
  provenance: {
    source_kind: string;
    source_url: string;
    source_signer?: string;
    source_signature?: string;
  };
}

export const LIMITS = {
  promptMin: 16,
  promptRead: 400,
  textMin: 8,
  truthRead: 700,
  rowBytes: 64 * 1024,
} as const;

export function normalise(text: string): string {
  return text.normalize("NFC").replace(/\s+/gu, " ").trim();
}

/** JSON string encoding identical to Go's encoding/json for valid UTF-8. */
export function goJsonString(text: string): string {
  return JSON.stringify(text)
    .replace(/</g, "\\u003c")
    .replace(/>/g, "\\u003e")
    .replace(/&/g, "\\u0026")
    .replace(/\u2028/g, "\\u2028")
    .replace(/\u2029/g, "\\u2029");
}

export function storedForm(row: Pick<PoolRow, "prompt" | "chosen" | "rejected" | "truth">): string {
  return (
    `{"prompt":${goJsonString(normalise(row.prompt))}` +
    `,"chosen":${goJsonString(normalise(row.chosen))}` +
    `,"rejected":${goJsonString(normalise(row.rejected))}` +
    `,"truth":${goJsonString(normalise(row.truth))}}`
  );
}

export function rowHash(row: Pick<PoolRow, "prompt" | "chosen" | "rejected" | "truth">): `0x${string}` {
  return keccak256(toBytes(storedForm(row)));
}

/** Problems the node would reject or that would make the row weak. */
export function checkRow(row: PoolRow): string[] {
  const problems: string[] = [];
  const prompt = normalise(row.prompt);
  const truth = normalise(row.truth);

  if (prompt.length < LIMITS.promptMin) problems.push("prompt too short");
  if (prompt.length > LIMITS.promptRead) problems.push(`prompt is ${prompt.length} chars; the judge reads ${LIMITS.promptRead}`);
  if (truth.length > LIMITS.truthRead) problems.push(`truth is ${truth.length} chars; the judge reads ${LIMITS.truthRead}`);

  for (const [name, value] of Object.entries({ truth: row.truth, chosen: row.chosen, rejected: row.rejected })) {
    if (normalise(value).length < LIMITS.textMin) problems.push(`${name} too short`);
  }

  if (normalise(row.chosen) === normalise(row.rejected)) problems.push("chosen equals rejected");
  if (truth === normalise(row.rejected)) problems.push("truth equals rejected");
  if (/[\u0000-\u0008\u000b\u000c\u000e-\u001f]/.test(row.prompt + row.truth + row.chosen + row.rejected)) {
    problems.push("control characters");
  }
  if (Buffer.byteLength(JSON.stringify(row)) > LIMITS.rowBytes) problems.push("row over 64 KiB");
  if (!/^https:\/\//.test(row.provenance.source_url)) problems.push("source_url is not https");

  return problems;
}

/**
 * Similarity of two prompts: Dice coefficient over character trigrams.
 * The node rejects prompts 85% or more similar to an existing question; we
 * hold our own rows to a stricter bound so none of them collide.
 */
export function similarity(a: string, b: string): number {
  return dice(trigrams(a), trigrams(b));
}

/** Character-trigram counts of a normalised, lower-cased text. */
export function trigrams(text: string): Map<string, number> {
  const s = normalise(text).toLowerCase();
  const counts = new Map<string, number>();
  for (let i = 0; i + 3 <= s.length; i += 1) {
    const g = s.slice(i, i + 3);
    counts.set(g, (counts.get(g) ?? 0) + 1);
  }
  return counts;
}

/** Dice coefficient of two trigram count maps (precompute them for large batches). */
export function dice(ga: Map<string, number>, gb: Map<string, number>): number {
  let overlap = 0;
  let total = 0;

  for (const [g, n] of ga) {
    overlap += Math.min(n, gb.get(g) ?? 0);
    total += n;
  }
  for (const n of gb.values()) total += n;

  return total === 0 ? 1 : (2 * overlap) / total;
}
