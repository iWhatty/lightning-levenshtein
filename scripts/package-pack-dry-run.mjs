import { mkdtempSync, readFileSync, rmSync } from "node:fs";
import { join } from "node:path";
import { tmpdir } from "node:os";

import { PACKAGE_METADATA } from "./package-contract.mjs";
import { assertPackageMetadata } from "./package-metadata-contract.mjs";
import { assertPackReport } from "./package-pack-contract.mjs";
import { runNpm } from "./run-npm.mjs";

const pkg = JSON.parse(readFileSync("package.json", "utf8"));
assertPackageMetadata({ pkg, metadata: PACKAGE_METADATA });
const report = process.argv.includes("--report");

const tempDir = mkdtempSync(join(tmpdir(), "lightning-levenshtein-pack-dry-"));
try {
  const cacheDir = join(tempDir, "npm-cache");

  const stdout = runNpm([
    "pack",
    "--dry-run",
    "--json",
    "--cache",
    cacheDir,
    "--pack-destination",
    tempDir
  ], { encoding: "utf8" });

  const pack = assertPackReport(stdout, pkg.version);

  console.log(
    `package pack dry-run check passed (${pack.name}@${pack.version}, ${pack.files.length} files, ${formatBytes(pack.size)} packed, ${formatBytes(pack.unpackedSize)} unpacked)`
  );

  if (report) {
    console.log(
      JSON.stringify(
        {
          name: pack.name,
          version: pack.version,
          filename: pack.filename,
          packedBytes: pack.size,
          unpackedBytes: pack.unpackedSize,
          shasum: pack.shasum,
          integrity: pack.integrity,
          files: pack.files.map(({ path, size }) => ({ path, size }))
        },
        null,
        2
      )
    );
  }
} finally {
  rmSync(tempDir, { recursive: true, force: true });
}

function formatBytes(bytes) {
  return `${(bytes / 1024).toFixed(1)} KiB`;
}
