# Scalability hardening sprint

Started 2026-12-10 from release commit `872a15d`, also the verified tip of `origin/main`. Work is on `codex/scalability-hardening`.

| Work lane | Task |
| --- | --- |
| Runtime recovery and correctness | [Runtime recovery task](./scalability-runtime-task.md) |
| Build and package verification | [Build and package task](./scalability-package-task.md) |
| Benchmark qualification and publishing | [Benchmark evidence task](./scalability-evidence-task.md) |
| Generated files and integration | [Integration task](./scalability-integration-task.md) |

Work lanes validate their own changes. The coordinator reviews the integrated diff, rebuilds shipped bundles, runs the local release gate, and commits and pushes the branch. Keep GitHub Actions disabled and leave publication and tagging to a release. Keep the selected benchmark evidence and public API stable. New performance claims require the existing qualification workflow.

The 2026-12-10 pre-sprint review passed 427 tests across 28 suites on Windows and Node 24.20.0. This is baseline evidence.

## Closeout

All four tasks are complete. The runtime lane made scratch allocation retryable and extended correctness-only coverage. The build lane checks the complete Closure input graph, validates staged ESM before replacing bundles, and checks the published files against the package contract. The evidence lane verifies the README, summary, and four charts against the selected benchmark data and tightens validation of new measured runs. The integration lane groups Myers32 A publication with rollback, generates the standalone v2 X64 kernel from the stable factory, and records the focused checks in the [agent handoff](./agent-handoff.md).

Independent reviews checked the generated kernel against its previous executable form and found gaps in staged ESM validation. Regression tests now cover escaped global identifiers, duplicate lexical declarations, and TypeScript-only syntax in emitted JavaScript.

## Local validation

Both runs started and finished with a clean tree at `01fa403f1ea4dedb4bc3a2367ddcbd38788c4a2e`. The host ran Windows 10.0.19045.0 x64 on an AMD Ryzen 7 5800X 8-Core Processor with pnpm 10.33.1.

| Node | V8 | `pnpm run check:ci` |
| --- | --- | --- |
| 24.20.0 | 13.6.233.17-node.53 | Passed, 456 tests in 31 suites |
| 18.20.8 | 10.2.154.26-node.39 | Passed, 456 tests in 31 suites |

Both gates built all five production bundles. The packed install passed runtime imports and TypeScript consumers for all ten public entry points. Both runs verified the same 50-file tarball with SHA-1 `33d75bec24c6266c19b5a868b24f99493865261a`. The pack report showed 60.1 KiB packed and 341.5 KiB unpacked. The generation drift and benchmark promotion checks passed.

The Node 18 run used a checksum-verified portable distribution and confirmed the executable inside nested pnpm commands. Both runs reused the installed dependencies. Fresh installs and Linux and macOS coverage remain separate checks. The selected chart data and measured diagnostic configuration stayed unchanged. New public performance claims, including a `/slim` comparison, still require a qualified run under the [benchmark workflow](../bench/packages/qualification/README.md). GitHub Actions stayed disabled.
