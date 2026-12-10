// Keep schema-v2 scheduling order and names stable for existing raw runs.
export const PACKAGE_TARGET = Object.freeze({
  v2: "lightning-levenshtein-v2",
  v1: "lightning-levenshtein-v1",
  fastest: "fastest-levenshtein",
  js: "js-levenshtein",
  leven: "leven",
  editDistance: "levenshtein-edit-distance",
});

export const PACKAGE_SUITE_V2 = Object.freeze({
  targets: Object.freeze(Object.values(PACKAGE_TARGET)),
  dependencies: Object.freeze([
    PACKAGE_TARGET.fastest, PACKAGE_TARGET.js, PACKAGE_TARGET.leven, PACKAGE_TARGET.editDistance,
  ]),
  workload: "random-equal-length-ascii",
  baseline: PACKAGE_TARGET.fastest,
});
