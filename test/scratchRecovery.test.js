import { readFileSync } from "node:fs";
import { createContext, SourceTextModule } from "node:vm";
import { referenceDistance } from "../bench/reference-distance.js";

test.each([
  ["stable blockwise", "myers_x_factory.js", "createMyersX", 1],
  ["stable two-lane", "myers_x64_factory.js", "createMyersX64", 2],
  ["v2 two-lane", "v2/myers_x64.js", "myers_x64", 0],
  ["v2 four-lane", "v2/myers_x128.js", "myers_x128", 0],
])("%s can retry after the second scratch allocation fails", async (_, file, exported, lanes) => {
  const failure = new RangeError("injected scratch allocation failure");
  let allocationsUntilFailure = 0;
  const int32Array = new Proxy(Int32Array, {
    construct(target, args) {
      if (allocationsUntilFailure > 0 && --allocationsUntilFailure === 0) throw failure;
      return Reflect.construct(target, args);
    },
  });
  const source = readFileSync(new URL(`../src/${file}`, import.meta.url), "utf8");
  const module = new SourceTextModule(source, {
    context: createContext({ Int32Array: int32Array }),
  });
  await module.link(() => { throw new Error("Expected a standalone kernel module"); });
  await module.evaluate();

  const kernel = module.namespace[exported];
  const distance = lanes > 0
    ? kernel(...Array.from({ length: lanes }, () => new Uint32Array(65536)))
    : kernel;
  const a = "abcde".repeat(60);
  const b = "bcdea".repeat(60);
  expect(distance(a.slice(0, 20), b.slice(0, 20))).toBe(2);
  allocationsUntilFailure = 2;
  expect(() => distance(a, b)).toThrow(failure);
  expect(distance(a, b)).toBe(referenceDistance(a, b));
});
