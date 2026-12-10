# Runtime recovery and correctness

Fix partial publication of reusable buffer pairs in the stable blockwise factories and v2 long kernels. Inject a failure in the second allocation and verify a valid retry against the independent reference.

Use one maintenance body for stable and v2 two-lane kernels while preserving the standalone v2 shape and each entry's table and scratch ownership.

Preserve UTF-16 code units in mutation fixtures. Reuse the independent oracle, and exercise the default and slim entries in compatible diagnostic workloads. Keep legacy measured diagnostic runs interpretable.

## Implementation

- All four scratch owners allocate both replacement arrays before publishing either. The isolated VM regression initializes a smaller pair, fails the second allocation during growth, and checks the larger retry against the reference. All four retries failed before the patch and passed after it.
- The runtime suites share the independent distance oracle. Wide and slim mutation fixtures preserve paired and unpaired UTF-16 code units. The v2 dispatch test and diagnostic runner share their edge lengths.
- Correctness-only diagnostics cover the default and slim entries over compatible domains and exercise the slim edge. Measurement retains the original v1 target catalog and default lengths.
- The standalone v2 two-lane kernel is generated from the stable factory. Its repaired executable syntax was equivalent before and after generation. The [integration task](./scalability-integration-task.md) records the check.

## Validation

On Windows and Node 24.20.0, nine focused suites passed all 79 tests. The full correctness-only diagnostic matrix passed. After isolating the verification registry from measurement, both diagnostic suites passed all 28 tests and the CLI passed at lengths 15, 16, 17, 512, and 513. These runs generated no timing evidence.
