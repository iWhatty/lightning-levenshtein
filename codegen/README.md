# Generated Myers32 Artifacts

Generated files are owned by scripts under `codegen/tools/`. Do not edit generated artifacts directly.

## Myers32 A

`generateMyers32-A.cjs` fixes the first argument length from 1 through 32. It owns these three files:

- `codegen/artifacts/myers32-unrolledA.js`, used for comparison work;
- `src/v2/myers32-unrolledA.js`, used by the production `/v2` dispatcher;
- `src/myers_32_unrolled16.js`, lengths 1 through 16 only with the PEQ table exported, used by the production `/slim` dispatcher.

Refresh with `pnpm run codegen:myers32:a`.

## Myers32 B

`generateMyers32-B.cjs` fixes the second argument length from 1 through 32. It owns only `codegen/artifacts/myers32-unrolledB.js` and remains experimental. Both arguments must contain 1 through 32 UTF-16 code units; its dispatcher returns `null` outside that domain.

Refresh with `pnpm run codegen:myers32:b`.

## Myers X64

`src/myers_x64_factory.js` owns the two-lane recurrence. `pnpm run codegen:myersx64` generates `src/v2/myers_x64.js` from the factory's setup and returned function. The generated entry keeps private PEQ lanes and standalone scratch state.

## Verification

Run `pnpm run codegen:check` to compare every owned output with freshly generated text without modifying files. The full local release gate runs this check before builds and tests.

Refreshes stage the complete group before replacing any file. A handled replacement failure rolls back earlier replacements in the group. If rollback fails, the error names any retained recovery copy. The generator assumes one writer. An abrupt stop between renames may leave complete but mismatched files. `codegen:check` detects drift, and rerunning the refresh repairs it.
