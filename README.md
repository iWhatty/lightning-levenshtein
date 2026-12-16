# ⚡ lightning-levenshtein

[![npm](https://badgen.net/npm/v/lightning-levenshtein)](https://www.npmjs.com/package/lightning-levenshtein)
[![downloads](https://badgen.net/npm/dm/lightning-levenshtein)](https://www.npmjs.com/package/lightning-levenshtein)
[![bundle size](https://deno.bundlejs.com/?q=lightning-levenshtein&badge)](https://bundlejs.com/?q=lightning-levenshtein)
[![license: source-available](https://badgen.net/static/license/source-available/blue)](https://github.com/iWhatty/lightning-levenshtein/blob/main/LICENSE)
[![stars](https://badgen.net/github/stars/iWhatty/lightning-levenshtein)](https://github.com/iWhatty/lightning-levenshtein)
[![types](https://badgen.net/npm/types/lightning-levenshtein)](https://www.npmjs.com/package/lightning-levenshtein)

Compute edit distance, check a typo against a limit, or find the closest string in a list. Pure JavaScript for Node.js and browsers, with TypeScript declarations and zero runtime dependencies.

[Install](#install) · [Quick start](#quick-start) · [Choose an entrypoint](#choose-an-entrypoint) · [Benchmarks](#benchmark) · [Reproduce results](#reproducing-the-benchmark) · [License](#license)

## Install

```sh
pnpm add lightning-levenshtein
# or
npm install lightning-levenshtein
```

Node.js consumers require Node 18 or newer. The package is ESM-only: use `import`, or `await import("lightning-levenshtein")` from CommonJS. `require()` works only on Node versions that can load ES modules that way (20.19+ and 22.12+). Browser consumers can use a bundler-facing source entrypoint or an explicit `/min` bundle.

---

## Quick start

```js
import { distance, distanceMax, closest } from "lightning-levenshtein";

distance("kitten", "sitting");                 // 3
distanceMax("kitten", "sitting", 2) > 2;       // true (over threshold)
closest("kitten", ["kitchen", "sitting"]);     // "kitchen"
```

---

## Choose an entrypoint

| If you need | Start with |
| --- | --- |
| Distance, threshold checks or closest match | [Default API](#default-api) |
| A specialized runtime for high throughput | [`/v2`](#max-throughput-api) |
| Short strings with a single full-width lookup table | [`/slim`](#slim-api) |
| An explicit character range and memory budget | [`/profiles`](#profiles-api) |
| Compatibility with existing `distanceUnicode` imports | [`/unicode`](#unicode-api) |

The default counts UTF-16 code units. For example, `distance("😀", "")` returns `2`. The `/unicode` entrypoint uses the same units.

## API

<details>
<summary>Exports, TypeScript declarations and minified bundles</summary>

The package exposes five logical entrypoints, each with an ESM-source path for bundlers and a pre-built minified path for unbundled `<script type="module">` use:

```jsonc
{
  "exports": {
    ".":             { "types": "./dist/lightning-levenshtein.min.d.ts",         "import": "./src/index.js",       "default": "./dist/lightning-levenshtein.min.js" },
    "./min":         { "types": "./dist/lightning-levenshtein.min.d.ts",                                      "default": "./dist/lightning-levenshtein.min.js" },
    "./v2":          { "types": "./dist/lightning-levenshtein-v2.min.d.ts",      "import": "./src/v2/index.js",    "default": "./dist/lightning-levenshtein-v2.min.js" },
    "./v2/min":      { "types": "./dist/lightning-levenshtein-v2.min.d.ts",                                   "default": "./dist/lightning-levenshtein-v2.min.js" },
    "./unicode":     { "types": "./dist/lightning-levenshtein-unicode.min.d.ts", "import": "./src/unicode.js",     "default": "./dist/lightning-levenshtein-unicode.min.js" },
    "./unicode/min": { "types": "./dist/lightning-levenshtein-unicode.min.d.ts",                              "default": "./dist/lightning-levenshtein-unicode.min.js" },
    "./profiles":    { "types": "./dist/lightning-levenshtein-profiles.min.d.ts", "import": "./src/profiles.js",   "default": "./dist/lightning-levenshtein-profiles.min.js" },
    "./profiles/min": { "types": "./dist/lightning-levenshtein-profiles.min.d.ts",                            "default": "./dist/lightning-levenshtein-profiles.min.js" },
    "./slim":        { "types": "./dist/lightning-levenshtein-slim.min.d.ts",    "import": "./src/slim.js",        "default": "./dist/lightning-levenshtein-slim.min.js" },
    "./slim/min":    { "types": "./dist/lightning-levenshtein-slim.min.d.ts",                                 "default": "./dist/lightning-levenshtein-slim.min.js" }
  }
}
```

</details>

Distance functions require primitive string inputs. Boxed `String` objects, numbers, `null` and `undefined` throw a `TypeError`. `closest` validates the strings it actually compares. `distanceMax` and `closest` also throw `TypeError` for `BigInt` and `Symbol` thresholds.

### TypeScript

Declarations ship with the package; no `@types` package is needed. All ten public subpaths publish explicit `types` conditions. To resolve subpath imports, use a TypeScript module-resolution mode that understands package `exports`, such as `NodeNext` (used by the local release checks), `Node16`, or `Bundler`. Legacy `node`/`node10` resolution does not resolve every subpath. For profile types, use type-only imports from the `profiles` subpath:

```ts
import { createDistance } from "lightning-levenshtein/profiles";
import type {
  TextProfile,
  OutOfRangePolicy,
  DistanceProfileOptions
} from "lightning-levenshtein/profiles";

const profile: TextProfile = "ascii";
const outOfRange: OutOfRangePolicy = "throw";
const options: DistanceProfileOptions = { profile, outOfRange };
const distanceAscii = createDistance(options);
```

Local release checks verify declarations for all ten subpaths through strict NodeNext, no-emit TypeScript compilation against both the workspace package and an installed packed tarball.

The `.`, `./v2`, `./unicode`, `./profiles`, and `./slim` entrypoints route bundlers at ESM source so unused code can be tree-shaken. Explicit `/min` subpaths expose the pre-built Closure bundles for consumers that want them directly.

### Default API

```js
import { distance, distanceMax, closest } from "lightning-levenshtein";
```

The stable core API handles all UTF-16 code units at every input length. Bundlers receive ESM source. Unbundled consumers can use `lightning-levenshtein/min` to select the pre-built bundle.

`distanceMax(a, b, maxDistance)` returns the exact distance when it is within the effective threshold. When the threshold is exceeded, it returns a value greater than the threshold rather than a sentinel such as `-1`. A fractional threshold between `0` and `1` is interpreted relative to the original length of `a` and rounded up.

`closest(str, candidates, maxDistance)` returns the first best candidate within an integer threshold, or `null` if none qualifies. Candidate order breaks equal-distance ties. Pass a whole edit count here. Only `distanceMax` supports a fractional ratio.

### Max-throughput API

The `/v2` subpath exposes the larger max-throughput runtime:

```js
import { levenshteinLightning } from "lightning-levenshtein/v2";
```

Bundlers receive `src/v2/index.js`; `lightning-levenshtein/v2/min` exposes the pre-built bundle. The v2 runtime uses more aggressive length-based dispatch, tiny-string fast paths, precompiled 32-bit kernels, fixed-width Myers variants, and a generalized large-input fallback. Its specialized kernels currently allocate 6 MiB of UTF-16 code-unit PEQ payload per module realm or worker. Choose it when throughput matters more than the extra JavaScript and memory footprint.

### Unicode API

Full-width UTF-16 code-unit distance:

```js
import { distanceUnicode } from "lightning-levenshtein/unicode";
```

`distanceUnicode` returns the same result as the default `distance`, which now uses full-width tables at every length. The subpath remains for existing imports. Use `lightning-levenshtein/unicode/min` for the pre-built bundle.

### Profiles API

Create a reusable distance function with an explicit character-table width:

```js
import { createDistance } from "lightning-levenshtein/profiles";

const distanceAscii = createDistance({ profile: "ascii" });
const distanceLatin1 = createDistance({
  profile: "latin1",
  outOfRange: "assume-valid"
});
```

Available profiles are `ascii`, `latin1`, and `codeUnit`. The default `outOfRange: "throw"` policy validates the selected range. Use `assume-valid` only when inputs were validated or normalized before the call. `lightning-levenshtein/profiles/min` exposes the pre-built bundle.

### Slim API

```js
import { distanceSlim } from "lightning-levenshtein/slim";
```

`distanceSlim` uses direct calculations at lengths 0–2, v2's unrolled kernels at 3–16, the stable 32-bit kernel at 17–32, and the stable blockwise kernel above 32. Dispatch uses the longer string's length in UTF-16 code units. All tiers share one full-width 256 KiB lookup table per module realm or worker. `lightning-levenshtein/slim/min` exports the same `distanceSlim` function through the pre-built bundle.

---

## Notes

### Which one should I pick?

Use the default package entrypoint if you want the stable general-purpose API:

```js
import { distance, distanceMax, closest } from "lightning-levenshtein";
```

Use the `v2` subpath if you specifically want the specialized `levenshteinLightning` runtime and are comfortable with the larger payload:

```js
import { levenshteinLightning } from "lightning-levenshtein/v2";
```

The `unicode` subpath is kept for existing imports and behaves like the default `distance`:

```js
import { distanceUnicode } from "lightning-levenshtein/unicode";
```

Use the `slim` subpath when you want short-string specializations with a single full-width lookup table:

```js
import { distanceSlim } from "lightning-levenshtein/slim";
```

Use the `profiles` subpath when you want an isolated distance function with an explicit character range and predictable per-instance memory:

```js
import { createDistance } from "lightning-levenshtein/profiles";

const distanceAscii = createDistance({ profile: "ascii" });
const distanceLatin1 = createDistance({
  profile: "latin1",
  outOfRange: "assume-valid"
});
```

Profiles are `ascii` (`0..127`), `latin1` (`0..255`), and `codeUnit` (`0..65535`). The default `outOfRange` policy is `throw`. Use `assume-valid` only when the application has already validated or normalized both strings; out-of-profile input under that policy has undefined results.

### Character table strategy

`distance`, `distanceMax`, `closest`, `distanceUnicode`, `distanceSlim` and `levenshteinLightning` all use full-width UTF-16 code-unit PEQ tables at every length, so they accept any JavaScript string. They count code units, so deleting a surrogate pair costs two edits. They do not normalize text or compare grapheme clusters.

The design direction is:

- keep `distance` correct for every string without a per-call scan to pick a table
- let kernels that never run at the same time share full-width tables, so correctness costs no extra memory
- offer narrower tables through `/profiles` for callers who want a small, validated alphabet
- share kernel implementations by binding the PEQ table before entering the hot function
- avoid naive automatic routing that scans both strings on every call

The `/profiles` factory implements the narrower-table option without changing the default entrypoint. Each returned function owns its mutable tables and scratch state, so create one per worker or independent execution context and reuse it synchronously.

The repository design note [Levenshtein Use Cases and Text Profiles](https://github.com/iWhatty/lightning-levenshtein/blob/main/docs/use-cases-and-text-profiles.md) covers real-world workloads, precise comparison units, current per-worker memory costs, and configurable-profile design.

### PEQ memory inventory

Static typed-array payload currently scales with each worker or module realm:

| Entrypoint | PEQ payload per worker | 4 workers | 8 workers |
| --- | ---: | ---: | ---: |
| default | 512 KiB | 2 MiB | 4 MiB |
| `/unicode` | 512 KiB | 2 MiB | 4 MiB |
| `/v2` | 6 MiB | 24 MiB | 48 MiB |
| `/slim` | 256 KiB | 1 MiB | 2 MiB |

Profile factories allocate three PEQ lanes per returned function: 1.5 KiB for ASCII, 3 KiB for Latin-1, or 768 KiB for full code-unit coverage.

These figures count PEQ typed-array payload, not total process memory, JavaScript objects, or retained scratch buffers. Module tables and profile instances are reused by synchronous calls; separate workers load separate state.

Dense integer sequences remain the preferred future shape for DNA, proteins, phonemes, transcript words, and custom alphabets because they can use a table sized to the encoded symbol range. That separate token API is planned, not currently published.

See the checked-in [stable-core integration plan](https://github.com/iWhatty/lightning-levenshtein/blob/main/docs/text-profile-integration-plan.md) for the implemented API, validation policies, file scope, test matrix, worker benchmarks, and v2 deferral criteria. The [technical reflection](https://github.com/iWhatty/lightning-levenshtein/blob/main/docs/technical-reflection.md) and [benchmark-hardening sprint](https://github.com/iWhatty/lightning-levenshtein/blob/main/docs/benchmark-hardening-sprint.md) record the broader architectural assessment and next measurement work.

### v2 dispatch strategy

The runtime selects the cheapest correct kernel for the current input size.

- **1–32 chars:** precompiled bit-parallel kernels
- **33–64 chars:** fixed-width Myers specialization
- **65–96 chars:** fixed-width Myers specialization
- **97–128 chars:** fixed-width Myers specialization
- **129–224 chars:** generalized macro-block Myers dispatch
- **225–256 chars:** fixed-width Myers specialization
- **257–512 chars:** generalized macro-block Myers dispatch
- **513+ chars:** large-input generalized Myers dispatch

This keeps tiny inputs fast without sacrificing larger-input performance.

### Benchmark

The benchmark harness generates the same string pairs for every library at each tested length and seed. The comparison below shows the historical package benchmark, which predates `/slim`. The exploratory `/slim` figures come from a single Windows 10 desktop run on Node 24.20.0. See the [slim spike](https://github.com/iWhatty/lightning-levenshtein/blob/main/bench/slim-spike/README.md).

<!-- benchmark-environment:start -->
Node v24.11.0 on win32 x64, 13th Gen Intel(R) Core(TM) i5-13600K. Results generated 2026-07-16.
<!-- benchmark-environment:end -->

**Methodology:**

- 500 random equal-length string pairs per test size
- 3 seeds: `1337`, `7331`, `20250321`
- 500 ms measurement window per seed
- 3 warm-up rounds before timing
- alphabet: `A-Z`, `a-z`, `0-9`
- reported table values: **mean ops/ms across 3 seeds**

<!-- benchmark-table:start -->
**Mean ops/ms:**

| Test Target | N=1 | N=2 | N=4 | N=8 | N=16 | N=32 | N=64 | N=128 | N=256 | N=512 | N=1024 |
|---|---:|---:|---:|---:|---:|---:|---:|---:|---:|---:|---:|
| lightning-levenshtein-v2 | 176959 | 87310 | 45325 | 29719 | 11565 | 6559 | 1582 | 557.3 | 136.1 | 34.14 | 10.22 |
| lightning-levenshtein-v1 | 89792 | 59605 | 40893 | 25256 | 8702 | 5080 | 1211 | 419.8 | 123.0 | 33.25 | 8.580 |
| fastest-levenshtein | 95025 | 73865 | 43340 | 22888 | 8073 | 4404 | 1024 | 288.2 | 77.55 | 19.27 | 4.968 |
| js-levenshtein | 100407 | 86948 | 22572 | 10990 | 3226 | 915.9 | 238.8 | 60.73 | 15.77 | 4.014 | 1.004 |
| leven | 73872 | 43095 | 21606 | 8014 | 1778 | 415.8 | 113.5 | 29.13 | 7.573 | 1.908 | 0.480 |
| levenshtein-edit-distance | 116046 | 56325 | 24109 | 8368 | 1776 | 394.7 | 104.9 | 26.94 | 6.886 | 1.750 | 0.429 |

<!-- benchmark-table:end -->

**Relative throughput vs `fastest-levenshtein`.** This chart normalizes `fastest-levenshtein` to **100% at each string length** and shows every other library relative to that baseline. Use it for an apples-to-apples comparison against the package most people already know. Values above 100% mean faster than `fastest-levenshtein`; values below 100% mean slower.

![Relative performance vs fastest-levenshtein](./bench/packages/relative-to-fastest-levenshtein.svg)

**Throughput across input sizes.** Mean ops/sec shown on a log-scaled Y axis across the full tested range.

![Levenshtein throughput by string length](./bench/packages/mean-ops-loglog-chart.svg)

**Relative throughput, `lightning-levenshtein` only.** Same baseline as above, narrowed to just `lightning-levenshtein` for a clearer read.

![Relative performance vs second-fastest competitor](./bench/packages/relative-performance.svg)

**Rank by input length.** Where each library ranks at each tested string length. Useful because raw throughput can be noisy to read at a glance, while rank makes the ordering obvious. If a library is consistently ranked first across the range, you can see that immediately without squinting at the absolute numbers.

![Rank by string length](./bench/packages/mean-rank-log-chart.svg)

### Results

<!-- benchmark-highlights:start -->
- `lightning-levenshtein-v2` records the highest mean throughput in this checked-in Node benchmark at every tested length.
- Winning lengths: `N=1`, `N=2`, `N=4`, `N=8`, `N=16`, `N=32`, `N=64`, `N=128`, `N=256`, `N=512`, `N=1024`.
- At `N=1024`, mean throughput is **10.22 ops/ms** versus **4.968 ops/ms** for `fastest-levenshtein`.
- At `N=32`, mean throughput is **6559 ops/ms** versus **4404 ops/ms** for `fastest-levenshtein`.
- At `N=8`, mean throughput is **29719 ops/ms** versus **22888 ops/ms** for `fastest-levenshtein`.
<!-- benchmark-highlights:end -->

### Reproducing the benchmark

```sh
pnpm run bench:packages:verify
pnpm run bench:packages:promotion:check
```

Qualification measurements require a settled host and three separate raw repetitions. The checked-in aggregate must then be promoted explicitly before `pnpm run bench:packages:render` can update this section. See the [package benchmark qualification workflow](https://github.com/iWhatty/lightning-levenshtein/blob/main/bench/packages/qualification/README.md) and [evidence index](https://github.com/iWhatty/lightning-levenshtein/blob/main/bench/packages/qualification/RESULTS.md).

### Project layout

```text
src/v2/
  index.js
  myers32-unrolledA.js
  myers_64.js
  myers_96.js
  myers_128.js
  myers_256.js
  myers_x64.js
  myers_x128.js

bench/bolt/
  experimental and historical kernel variants

bench/packages/
  run-bench.js
  render-readme-table.js
  render-readme-line-chart.js
  render-readme-rank-chart.js
  render-relative-bar-chart.js
  render-readme-relative-fastest-chart.js
  results.json

codegen/tools/
  generateMyers32-A.cjs  # owns the production v2 short-string table
  generateMyers32-B.cjs  # experimental comparison generator

scripts/
  closure-build.mjs      # shared production bundle pipeline
  package-contract.mjs   # test-only public package and tarball contract
```

Run `pnpm run codegen:myers32:a` after changing the production Myers32 generator. The command refreshes `src/v2/myers32-unrolledA.js`, the comparison artifact, and the `/slim` 1–16 table in `src/myers_32_unrolled16.js`. The `pnpm run codegen:check` gate verifies those outputs and the experimental B comparison artifact. See [generated artifact ownership](https://github.com/iWhatty/lightning-levenshtein/blob/main/codegen/README.md) for scope and commands.

---

## License

Source-available under the WATT3D Source License (AGPL-3.0 with Additional Terms).
See [LICENSE](https://github.com/iWhatty/lightning-levenshtein/blob/main/LICENSE) and
[ADDITIONAL_TERMS.md](https://github.com/iWhatty/lightning-levenshtein/blob/main/ADDITIONAL_TERMS.md)
for the full terms.

The [licensing position](https://github.com/iWhatty/lightning-levenshtein/blob/main/docs/licensing-position.md)
explains the project's source-available classification and restrictions on
commercial use and AI training. The legal texts control. Commercial use outside
the public terms requires a separate WATT3D license. © WATT3D.
