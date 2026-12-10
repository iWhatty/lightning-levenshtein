# Benchmark evidence verification

Use a deterministic render path for both updating and verifying the benchmark README blocks, standalone summary, and published SVGs. The local promotion gate should fail on stale numbers or output bytes without timing benchmarks. Cover cases where prose shape alone would allow an incorrect claim.

Share package target definitions across collection and validation. Validate numerical measurements against the protocol while retaining legacy evidence compatibility. Add a new suite version before qualifying any new public comparison targets. Keep selected evidence and public claims stable during this work.

## Implementation and evidence

The write commands and promotion gate share the Markdown and SVG render functions. Imports do not execute the write commands. The gate compares the three README blocks, the standalone summary and all four SVGs against the selected evidence and allows CRLF checkout differences. The selected legacy dataset, publication text and chart files are unchanged.

Package collection and aggregation now share the fixed schema-v2 target names and order. Samples must record whole batches, elapsed time at least equal to the requested duration, and an unsigned 32-bit timed checksum. A future suite revision can independently verify the checksum against the expected per-batch distance sum. The existing legacy promotion retains its original interpretation.

On Windows with Node 24.20.0, the three focused benchmark suites passed all 36 tests, including stale publication and malformed timing regressions. The promotion gate passed on the existing legacy selection. Correctness-only package verification passed at lengths 31, 32 and 33 for seed 1337 with 20 pairs per length. It wrote no timing results.
