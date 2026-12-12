# Agent Handoff

Reviewed 2026-12-12

## Mission

Maintain and sharpen `lightning-levenshtein`: pure-JavaScript Levenshtein distance built around Myers bit-parallel kernels, generated short-string code, fixed-width specialization, explicit text/memory profiles, and evidence-backed promotion.

Project goal is not an unqualified “fastest everywhere” claim. Goal is strongest defensible JavaScript performance for named workloads, runtimes, and hardware while keeping correctness, package shape, memory cost, and developer experience explicit.

## Current Release and Development

- Latest release recorded in this repository is `v0.1.1` at `f13eb58`. See the [changelog](../CHANGELOG.md) for the scratch-buffer fix.
- Use an integer limit for `closest`. Fractional limits are outside its contract. In 0.1.1, `closest('cat', ['dog', 'bar'], 1.1)` returns `'bar'` at distance 2. Keep any change to accepted inputs separate from the documented ratio support in `distanceMax`. Check both default and minified exports before proposing a change.
- Current work: [Scalability hardening sprint](./scalability-hardening-sprint.md), including its task docs and validation record.
- The npm package is source-available. GitHub Actions is disabled, and `check:ci` is the local release gate.

## Historical Release Evidence for 0.0.6

The following details are from the 2026-08-11 handoff.

- npm release: `lightning-levenshtein@0.0.6`
- Release commit: `1db3b35` (`Harden npm package dry run`)
- Git tag: `v0.0.6`, pushed and pointing at `1db3b35`
- GitHub Release page: not created as of status date
- Audited npm tarball: 45 files, 55,503 packed bytes, 308,087 unpacked bytes
- Tarball SHA-1: `b83ac02a1bccdf7b8c8ae922c00559bb624e206b`
- Fresh registry install passed all eight public subpaths after publication
- Default branch/worktree was clean at handoff creation

Do not move or recreate `v0.0.6`. A GitHub Release may be created from existing tag after maintainer authorization. Creating release must not re-enable GitHub Actions.

## Read First

Read in order:

1. [`AGENTS.md`](../AGENTS.md): binding workflow and repository guardrails.
2. [`README.md`](../README.md): public API, entrypoint positioning, memory inventory, benchmark claim.
3. [`technical-reflection.md`](./technical-reflection.md): architecture judgment, strengths, risks, claim discipline.
4. [`use-cases-and-text-profiles.md`](./use-cases-and-text-profiles.md): comparison semantics, domain use cases, memory model, sources.
5. [`text-profile-integration-plan.md`](./text-profile-integration-plan.md): implemented profile architecture and deferred v2/token work.
6. [`benchmark-hardening-sprint.md`](./benchmark-hardening-sprint.md): completed harness work and remaining qualification work.
7. [`ci-policy.md`](./ci-policy.md), [`node-version-testing.md`](./node-version-testing.md), and [`release-checklist.md`](./release-checklist.md): local gates and release process.
8. [`licensing-position.md`](./licensing-position.md): source-available classification and legal caveat.
9. [`bench/packages/qualification/README.md`](../bench/packages/qualification/README.md) and [`RESULTS.md`](../bench/packages/qualification/RESULTS.md): evidence promotion.
10. [`bench/assemblyscript-spike/README.md`](../bench/assemblyscript-spike/README.md): deferred batch-oriented Wasm experiment.

## Repository Map

- `src/`: stable public runtime.
- `src/v2/`: max-throughput runtime and specialized dispatch.
- `dist/`: published Closure bundles and declarations.
- `codegen/`: generated-kernel ownership and drift checks.
- `bench/bolt/`: historical/experimental v2 variants.
- `bench/packages/`: public package comparison, raw evidence, aggregation, renderers.
- `bench/diagnostics/`: correctness-first workload and dispatch-edge matrix.
- `bench/text-profile-spike/`: profile throughput and worker-memory evidence.
- `test/`: correctness, boundaries, exports, profiles, and evidence guards.
- `scripts/`: source, docs, package, declaration, tarball, and exact-pack checks.
- `.github/workflows/ci.yml.disabled`: retained but intentionally disabled paid workflow.

## Public Package Surface

Ten exported subpaths:

- `lightning-levenshtein`: `distance`, `distanceMax`, `closest`
- `lightning-levenshtein/min`: prebuilt default bundle
- `lightning-levenshtein/v2`: `levenshteinLightning`
- `lightning-levenshtein/v2/min`: prebuilt v2 bundle
- `lightning-levenshtein/unicode`: `distanceUnicode`
- `lightning-levenshtein/unicode/min`: prebuilt Unicode bundle
- `lightning-levenshtein/profiles`: `createDistance`
- `lightning-levenshtein/profiles/min`: prebuilt profiles bundle
- `lightning-levenshtein/slim`: `distanceSlim`
- `lightning-levenshtein/slim/min`: prebuilt slim bundle

The default `distance`, `distanceMax`, and `closest` operate on UTF-16 code units with full-width tables. `/unicode` retains its explicit compatibility export. `/slim` shares one full-width table, while `/profiles` alone offers narrower profiles with explicit range policies.

## Historical Work Through the 0.0.6 Handoff

- Post-review maintenance work is recorded in the [Review hardening sprint](./review-hardening-sprint.md): complete raw-evidence validation, external collection and validated import, promotion recomputation, shell-free npm execution, semantic declaration exports, and ordered package conditions. Consult its [audit record](./review-hardening-audit.md) for actual completion and platform coverage rather than treating this historical handoff as current test evidence.
- The [release delivery map](./release-delivery-map.md) records later patch-group reviews, clean-commit gates, and fresh-install evidence.
- Profile selection now uses explicit name routing, so prototype-inherited object keys cannot bypass unknown-profile validation.
- Closure builds now fail closed if tracked `externs.js` is missing or omits a configured public export; build tooling no longer masks deletion, and profile extern coverage includes `createDistance`.
- Closure compiler execution now bypasses shell command parsing, so workspace paths with spaces or metacharacters remain atomic arguments.
- Closure builds preflight required inputs and public export identifiers before creating output directories or temporary files.
- Closure build paths are canonicalized without filesystem reads; entry, temporary, output, copy, and derived staging aliases fail before mutation, including Windows case-equivalent paths and duplicate copies.
- Closure compiler output is staged and export-validated before atomically replacing a published bundle with a same-directory rename; staging files are cleaned in `finally` and ignored after interrupted builds.
- Closure secondary copies now use same-directory staging and atomic replacement, preserving existing copy targets when copy or replacement fails.

- Fixed unsigned carry propagation in v2 33–64 and 65–96 kernels.
- Added deterministic reference coverage at every production dispatch boundary.
- Made Myers32 A own production and comparison outputs, and Myers32 B own its experimental artifact, with drift checks for both generators.
- Added `/unicode` and `/profiles` source/min entrypoints plus aligned declarations.
- Added ASCII, Latin-1, and code-unit profile factories with `throw` and explicit `assume-valid` policies.
- Extracted shared table-bound long-kernel factories.
- Added profile throughput and 1/2/4/8-worker memory harnesses.
- Hardened package benchmark scheduling, checksums, raw metadata, aggregation, promotion, and claim generation.
- Shared one runtime API behavior contract between workspace and packed-tarball package validation.
- Package validation now enforces exact `types`, `import`, and `default` condition targets for all eight public subpaths.
- Package declaration contracts now record exact runtime value names and type-only names for all eight public subpaths; structural checks parse `.d.ts` files with TypeScript 5.9 compiler APIs.
- Workspace and packed-install declaration checks share one path-safe validator, including package-file membership plus lexical and filesystem-link package-root escape guards.
- npm dry-run and installed-tarball checks share one exact public metadata contract, including legacy entrypoints and repository identity.
- Package type validation now compiles strict NodeNext TypeScript consumers from both the workspace and packed install for all eight public subpaths, including profile type-only imports and intentional invalid-usage assertions, with no emit.
- Workspace and packed-install TypeScript smoke checks share one root-compiler runner with atomic arguments, inherited diagnostics, and labeled failures.
- README now mirrors all eight explicit declaration conditions and documents export-map-aware TypeScript resolution plus profile type-only imports.
- Added diagnostic workload families and dispatch-edge correctness checks.
- Added guarded multi-run diagnostic aggregation with paired baseline ratios.
- Centralized Closure build invariants while preserving all production bundle hashes.
- Centralized package release contracts across direct imports, declarations, installed tarballs, and exact pack checks.
- Centralized benchmark CLI validation, including pnpm argument-separator handling.
- Unified early duplicate-run and compatibility validation across benchmark aggregators and promotion.
- Added platform-independent exact-case checks for every relative JavaScript import.
- Added release-gate enforcement for disabled cloud CI, pnpm lock ownership, and repository npm credential hygiene.
- Kept package aggregation strict on measurement settings while ignoring run identity and output routing.
- Bound package aggregates to matching dataset evidence, targets, protocols, revisions, runtimes, and dependency versions.
- Prevented interrupted-build temporary entries from contaminating later Closure bundles.
- Added docs/link/source checks, exact tarball allowlist, install smoke, and pack report.
- Documented licensing as source-available, not OSI-approved open source.
- Disabled paid GitHub Actions; local release gate is canonical.
- Published and verified npm `0.0.6`.

## Documentation Status

Release and benchmark status wording is reconciled across `text-profile-integration-plan.md`, `use-cases-and-text-profiles.md`, and `technical-reflection.md`. Preserve design history and source citations during future cleanup.

## Recommended Next Work

The [current sprint](./scalability-hardening-sprint.md) records work and validation after `v0.1.0`. The [release delivery map](./release-delivery-map.md) and [Node-version evidence register](./node-version-testing.md#evidence-register) identify the commits and coverage of earlier platform runs.

Order:

1. Run the [macOS fresh-clone gate](#macos-fresh-clone-gate) on the maintainer's Mac and record exact commit, runtime, architecture, and output.
2. Complete independent review of the integrated changes before any future npm release.
3. Keep package-facing documentation and release status aligned as work lands.
4. Run quiet-host Intel qualification: three independent raw repetitions, aggregate, inspect stability, promote only if evidence merits README change.
5. Run separate AMD and Apple Silicon qualification when maintainer provides machines. Never pool absolute throughput across machines.
6. Treat browser/V8, Firefox/SpiderMonkey, and Safari/JavaScriptCore as separate evidence tracks.
7. Later: parameterized generated v2 width variants. Bind width before the hot path.
8. Later: dense token API for phonemes and transcript words.
9. Later: AssemblyScript batch spike. Keep Wasm out of the published package until boundary-inclusive evidence wins.

## Required Guardrails

- Never enable, dispatch, or watch GitHub Actions without explicit maintainer authorization. Paid cloud compute is disabled by policy.
- Never run qualification benchmarks on busy host. Correctness checks may run normally.
- Never change public benchmark claims from one ad hoc run.
- Keep raw runs. Promote named aggregate only.
- Never average absolute throughput across machines or engines.
- Prove algorithms in `bench/` or `codegen/` before production promotion.
- Rebuild `dist/` after source changes.
- Keep declarations and exports aligned.
- Keep package type smoke strict, semantic, and no-emit; retain structural declaration and manifest guards.
- Keep `pnpm-lock.yaml`; do not add `package-lock.json`.
- Do not edit `LICENSE` or `ADDITIONAL_TERMS.md` without maintainer direction and legal review.
- Do not call project OSI-approved open source. Use “source-available.”
- Do not publish npm, create/move tags, or create GitHub Releases without explicit authorization.
- Preserve unrelated user changes in dirty worktrees.

## Commands

For a focused source runtime change, select the affected source-only suites, for example `pnpm.cmd test --runInBand test/distanceMax.test.js test/closest.test.js test/workloads.test.js`. Use `pnpm.cmd run bench:diagnostics:verify` for the broader correctness-only workload matrix. Suites that import `dist/` consume checked-in bundles, so run the full gate to rebuild and test the packaged paths.

```powershell
pnpm.cmd run check:ci
pnpm.cmd run test:docs
pnpm.cmd run test:policy
pnpm.cmd run test:package:types
pnpm.cmd run test:package:pack:report
pnpm.cmd run bench:packages:promotion:check
pnpm.cmd run bench:diagnostics:verify
pnpm.cmd run bench:diagnostics:aggregate -- --set=<name> --baseline=v2 <raw-run.json>...
```

Qualification timing is separate:

```powershell
pnpm.cmd run bench:packages -- --repetition=0 --out-dir=../lightning-evidence/packages
```

Read qualification docs before timing. Collect all repetitions outside the checkout, import the selected complete raw set with `node bench/import-runs.js --kind=packages <external-files...>`, then aggregate, review, promote, and render. Each command requires the explicit inputs documented there. The obsolete `bench:packages:all` shortcut was removed; do not infer the qualification sequence from command names alone.

## macOS Fresh-Clone Gate

Clone `main` on the Mac. Use a trusted Node.js 18.20.8 installation for the minimum-major compatibility run and pnpm 10.33.1, which `package.json` pins. Node 18 is upstream end-of-life; this run checks the package's declared `>=18` contract, not a recommendation for new deployments. A separate Node 24 run is useful if available. Do not switch the Mac's global runtime without the maintainer's choice.

```bash
git clone https://github.com/iWhatty/lightning-levenshtein.git
cd lightning-levenshtein
git switch main
git pull --ff-only origin main
git status --porcelain=v1
git rev-parse HEAD
sw_vers
uname -m
node --version
node -p "process.versions.v8"
pnpm --version
pnpm install --frozen-lockfile
pnpm run check:ci
git status --porcelain=v1
```

Record CPU model, Node and pnpm versions, full gate output, and final working-tree state. Stop and report any failure or generated-file diff; do not force-clean it. This gate includes codegen drift, source/import, docs, policy, builds, Jest, package/type consumers, packed install, and exact tarball checks. Do not run timed qualification benchmarks, GitHub Actions, or npm publish as part of this transfer.

## npm Authentication Note

Publishing now requires interactive 2FA or granular token with package read/write access and `Bypass 2FA` enabled. Machine token belongs in user npm config, never repository `.npmrc` and never Git:

```powershell
npm config set "//registry.npmjs.org/:_authToken=npm_TOKEN_HERE" --location=user
npm whoami
```

Never commit or paste real token into logs, issues, chat, or repository files. `npm publish` runs full local gate through `prepublishOnly`.

## Definition of Healthy State

- `pnpm run check:ci` green locally.
- Source/codegen drift checks green.
- All ten package subpaths import from the packed install.
- Type declarations match exports.
- Exact pack manifest contains runtime, declarations, README assets, and controlling legal files only.
- Benchmark claims identify workload and environment.
- GitHub Actions remains disabled.
- Worktree clean or all changes understood.
