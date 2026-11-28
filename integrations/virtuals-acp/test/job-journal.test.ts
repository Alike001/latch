import { mkdtemp, rm } from "node:fs/promises";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { describe, expect, it } from "vitest";

import { createJobJournal } from "../src/job-journal.js";

describe("ACP paid-job replay journal", () => {
  it("claims once across journal instances and preserves paid evidence", async () => {
    const directory = await mkdtemp(join(tmpdir(), "latch-acp-journal-"));

    try {
      const first = createJobJournal(directory);
      await first.claim(8453, "42");
      await first.record(8453, "42", "paid", { receipt: "0xreceipt" });

      const restarted = createJobJournal(directory);
      await expect(restarted.claim(8453, "42")).rejects.toMatchObject({
        code: "EEXIST",
      });
      expect(await restarted.read(8453, "42", "paid")).toEqual({
        receipt: "0xreceipt",
      });
      await expect(restarted.claim(8453, "../other")).rejects.toThrow(
        "Invalid ACP journal identity",
      );
    } finally {
      await rm(directory, { recursive: true, force: true });
    }
  });
});
