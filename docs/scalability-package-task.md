# Build and package verification

The integration review added tests for an escaped `globalThis` identifier, duplicate lexical bindings, and leaked TypeScript-only syntax. Staged output checks decoded identifiers and invokes Node's ESM syntax checker before replacement.

Validate the staged ESM export bindings and removal of the Closure bridge before replacing a shipped bundle. Cover the leaked-global failure with a regression that preserves the prior output. Discover source inputs from the selected entry point, including nested files and shared imports, with fixtures for both.

Preflight npm smoke manifests before allocating scratch, and ensure the cleanup scope owns every temporary directory it creates. Check the real packed tarball's manifest and sizes against the existing independent allowlist, alongside runtime and declaration consumers. Keep the standalone manifest report.

## Implementation and validation

- Resolve the JavaScript input graph from each entry, with the v2 entry rooted under the same allowed source tree as the other variants. Check nested imports, exact casing, and source containment before creating build scratch.
- Parse the compiler's terminal export bridge and staged ESM bindings before replacing the published output. Keep the previous bundle if a compiler-emitted global survives validation.
- Preflight package manifests before scratch allocation. Verify npm's real pack report against the independent allowlist, hash the candidate tarball, and check installed file sizes before running its runtime and TypeScript consumers. Reuse the report contract in the standalone dry run.

Six focused regressions reproduced the review findings on the old code. The final Windows Node 24.20.0 pass ran 42 tests across three suites. All five production entry configurations compiled in an isolated scratch copy, and the dry-run and packed-install smoke checks passed for the 50-file package. The sprint record tracks integrated gate results and the final artifact.
