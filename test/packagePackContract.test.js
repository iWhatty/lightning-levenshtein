import { createHash } from "node:crypto";

import { EXPECTED_PACKAGE_FILES, PACKAGE_METADATA } from "../scripts/package-contract.mjs";
import { assertPackedBytes, assertPackReport } from "../scripts/package-pack-contract.mjs";

function packedFixture() {
  const bytes = Buffer.from("fixture tarball");
  const version = "0.1.0";
  const name = PACKAGE_METADATA.name;
  return {
    bytes,
    report: {
      name,
      version,
      filename: `${name}-${version}.tgz`,
      size: bytes.length,
      entryCount: EXPECTED_PACKAGE_FILES.length,
      unpackedSize: EXPECTED_PACKAGE_FILES.length,
      files: EXPECTED_PACKAGE_FILES.map((path) => ({ path, size: 1 })),
      shasum: createHash("sha1").update(bytes).digest("hex"),
      integrity: `sha512-${createHash("sha512").update(bytes).digest("base64")}`,
    },
  };
}

test("binds the independent manifest and recorded digests to the candidate bytes", () => {
  const { report, bytes } = packedFixture();
  const checked = assertPackReport(JSON.stringify([report]), report.version);
  expect(() => assertPackedBytes(bytes, checked)).not.toThrow();
  expect(() => assertPackedBytes(Buffer.from("another archive"), checked)).toThrow(/SHA-1 differs/);
});

test("rejects extra packed input and inconsistent unpacked byte counts", () => {
  const { report } = packedFixture();
  const withExtra = { ...report, files: [...report.files, { path: "unexpected.js", size: 1 }] };
  expect(() => assertPackReport(JSON.stringify([withExtra]), report.version)).toThrow(/file manifest/);
  report.files[0].size = 2;
  expect(() => assertPackReport(JSON.stringify([report]), report.version)).toThrow(/unpacked size/);
});
