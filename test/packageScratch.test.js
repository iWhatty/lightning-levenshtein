import { spawnSync } from "node:child_process";
import { mkdirSync, mkdtempSync, readdirSync, rmSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join, resolve } from "node:path";

test.each(["package-pack-dry-run.mjs", "package-tarball-smoke.mjs"])(
  "%s rejects a malformed manifest before creating scratch",
  (script) => {
    const directory = mkdtempSync(join(tmpdir(), "lightning-pack-preflight-"));
    const scratch = join(directory, "scratch");
    try {
      mkdirSync(scratch);
      writeFileSync(join(directory, "package.json"), "{ invalid JSON");
      const result = spawnSync(process.execPath, [resolve("scripts", script)], {
        cwd: directory,
        env: { ...process.env, TMP: scratch, TEMP: scratch, TMPDIR: scratch },
        encoding: "utf8",
      });
      if (result.error) throw result.error;
      expect(result.status).not.toBe(0);
      expect(result.stderr).toContain("SyntaxError");
      expect(readdirSync(scratch)).toEqual([]);
    } finally {
      rmSync(directory, { recursive: true, force: true });
    }
  }
);
