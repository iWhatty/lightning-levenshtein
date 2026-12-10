import assert from "node:assert/strict";
import { createHash } from "node:crypto";

import { EXPECTED_PACKAGE_FILES, PACKAGE_METADATA } from "./package-contract.mjs";

export function assertPackReport(stdout, version) {
  const reports = JSON.parse(stdout);
  assert.ok(Array.isArray(reports) && reports.length === 1, "npm pack must report exactly one package");
  const [pack] = reports;
  assert.equal(pack.name, PACKAGE_METADATA.name, "npm pack package name");
  assert.equal(pack.version, version, "npm pack package version");
  assert.equal(pack.filename, `${PACKAGE_METADATA.name}-${version}.tgz`, "npm pack filename");
  assert.doesNotMatch(pack.filename, /[\\/:]/, "npm pack filename must be a single path segment");
  assert.ok(Array.isArray(pack.files), "npm pack file manifest is missing");
  assert.deepEqual(pack.files.map(({ path }) => path).sort(), EXPECTED_PACKAGE_FILES, "npm pack file manifest");
  assert.equal(pack.entryCount, pack.files.length, "npm pack entry count");

  let unpackedSize = 0;
  for (const { path, size } of pack.files) {
    assert.ok(Number.isSafeInteger(size) && size >= 0, `Invalid unpacked size for ${path}`);
    unpackedSize += size;
  }
  assert.equal(pack.unpackedSize, unpackedSize, "npm pack reported unpacked size");
  assert.ok(Number.isSafeInteger(pack.size) && pack.size > 0, "Invalid npm pack size");
  assert.match(pack.shasum, /^[a-f0-9]{40}$/, "Invalid npm pack SHA-1");
  assert.match(pack.integrity, /^sha512-[A-Za-z0-9+/]{86}==$/, "Invalid npm pack SHA-512 integrity");
  return pack;
}

export function assertPackedBytes(bytes, pack) {
  assert.equal(bytes.length, pack.size, "Tarball size differs from npm pack report");
  assert.equal(createHash("sha1").update(bytes).digest("hex"), pack.shasum, "Tarball SHA-1 differs from npm pack report");
  const integrity = `sha512-${createHash("sha512").update(bytes).digest("base64")}`;
  assert.equal(integrity, pack.integrity, "Tarball integrity differs from npm pack report");
}
