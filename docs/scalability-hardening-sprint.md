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
