import { mkdir, open, readFile, writeFile } from "node:fs/promises";
import { homedir } from "node:os";
import { join } from "node:path";

type JobStage = "claimed" | "paid" | "published" | "submitted";

export interface JobJournal {
  claim(chainId: number, jobId: string): Promise<void>;
  record(chainId: number, jobId: string, stage: JobStage, data: unknown): Promise<void>;
  read(chainId: number, jobId: string, stage: JobStage): Promise<unknown | null>;
}

export function createJobJournal(
  root = join(homedir(), ".local", "share", "latch", "acp-jobs"),
): JobJournal {
  function jobPath(chainId: number, jobId: string): string {
    if (!Number.isInteger(chainId) || chainId <= 0 || !/^[0-9]+$/.test(jobId)) {
      throw new Error("Invalid ACP journal identity");
    }

    return join(root, String(chainId), jobId);
  }

  return {
    async claim(chainId, jobId) {
      const directory = jobPath(chainId, jobId);
      await mkdir(directory, { recursive: true, mode: 0o700 });

      // O_EXCL makes duplicate funded events fail before a second paid ask.
      const file = await open(join(directory, "claimed.json"), "wx", 0o600);
      try {
        await file.writeFile(JSON.stringify({ claimedAt: new Date().toISOString() }));
      } finally {
        await file.close();
      }
    },
    async record(chainId, jobId, stage, data) {
      if (stage === "claimed") throw new Error("Use claim() for the first journal entry");
      const directory = jobPath(chainId, jobId);
      await writeFile(join(directory, `${stage}.json`), JSON.stringify(data), {
        flag: "wx",
        mode: 0o600,
      });
    },
    async read(chainId, jobId, stage) {
      try {
        return JSON.parse(await readFile(join(jobPath(chainId, jobId), `${stage}.json`), "utf8"));
      } catch (error) {
        if ((error as NodeJS.ErrnoException).code === "ENOENT") return null;
        throw error;
      }
    },
  };
}
