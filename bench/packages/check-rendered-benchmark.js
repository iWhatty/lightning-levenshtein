import fs from "node:fs";
import path from "node:path";

import { relativeFastestChart } from "./render-readme-relative-fastest-chart.js";
import { rankChart } from "./render-readme-rank-chart.js";
import { throughputChart } from "./render-readme-line-chart.js";
import { relativeBarChart } from "./render-relative-bar-chart.js";
import {
  BENCHMARK_README_FILE, BENCHMARK_SUMMARY_FILE, renderBenchmarkMarkdown,
} from "./render-readme-table.js";

export function checkRenderedBenchmark(data, read = (file) => fs.readFileSync(file, "utf8")) {
  const readme = read(BENCHMARK_README_FILE);
  const rendered = renderBenchmarkMarkdown(data, readme);
  assertCurrent(BENCHMARK_README_FILE, readme, rendered.readme);
  assertCurrent(BENCHMARK_SUMMARY_FILE, read(BENCHMARK_SUMMARY_FILE), rendered.summary);

  for (const chart of [relativeBarChart, throughputChart, relativeFastestChart, rankChart]) {
    assertCurrent(chart.file, read(chart.file), chart.render(data));
  }
}

function assertCurrent(file, actual, expected) {
  // Match the repository's LF representation even in older CRLF checkouts.
  if (actual.replaceAll("\r\n", "\n") !== expected.replaceAll("\r\n", "\n")) {
    const label = path.relative(path.dirname(BENCHMARK_README_FILE), file);
    throw new Error(`Stale benchmark output in ${label}. Run pnpm run bench:packages:render.`);
  }
}
