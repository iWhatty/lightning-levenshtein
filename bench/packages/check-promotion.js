import { checkRenderedBenchmark } from "./check-rendered-benchmark.js";
import { loadPromotedBenchmark } from "./evidence.js";

const data = loadPromotedBenchmark();
checkRenderedBenchmark(data);
console.log(
  `Promotion ${data.meta.promotion.id} is valid: ${data.meta.promotion.source} ` +
  `(${data.meta.promotion.runtime}, ${data.meta.promotion.workload}, ${data.meta.promotion.metric}).`
);
