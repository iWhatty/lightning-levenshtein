import fs from "node:fs";
import path from "node:path";
import { pathToFileURL } from "node:url";

import { loadPromotedBenchmark } from "./evidence.js";

export function isMain(moduleUrl) {
  return Boolean(process.argv[1] && pathToFileURL(path.resolve(process.argv[1])).href === moduleUrl);
}

export function writeChartWhenInvoked(moduleUrl, chart) {
  if (!isMain(moduleUrl)) return;
  fs.writeFileSync(chart.file, chart.render(loadPromotedBenchmark()), "utf8");
  console.log(`Wrote ${chart.file}`);
}
