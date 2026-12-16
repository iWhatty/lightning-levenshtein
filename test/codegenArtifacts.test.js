import { referenceDistance } from "../bench/reference-distance.js";
import { myers32_unrolledA as comparison } from "../codegen/artifacts/myers32-unrolledA.js";
import { myers32_unrolledA } from "../src/v2/myers32-unrolledA.js";
import { myers_table as slim, peq } from "../src/myers_32_unrolled16.js";
import { myers_x64 } from "../src/v2/myers_x64.js";

function fixtureString(length, offset) {
  const alphabet = [0, 1, 97, 255, 256, 4096, 0xd800, 0xdfff, 65534, 65535];
  return String.fromCharCode(...Array.from(
    { length },
    (_, index) => alphabet[(index * 3 + offset) % alphabet.length]
  ));
}

describe("generated production kernels", () => {
  test("Myers32 A and its comparison copy agree with the reference at every width", () => {
    for (let n = 1; n <= 32; n++) {
      for (const m of [1, Math.max(1, n - 1), n]) {
        const a = fixtureString(n, n);
        const b = fixtureString(m, n + 3);
        const expected = referenceDistance(a, b);
        expect(myers32_unrolledA(a, b)).toBe(expected);
        expect(comparison(a, b)).toBe(expected);
        expect(myers32_unrolledA(a, a)).toBe(0);
      }
    }
    expect(myers32_unrolledA("", "a")).toBeNull();
    expect(myers32_unrolledA("a".repeat(33), "a")).toBeNull();
  });

  test("slim covers every generated length and clears its shared table", () => {
    for (let n = 1; n <= 16; n++) {
      const a = fixtureString(n, n);
      const b = fixtureString(n, n + 1);
      expect(slim[n](a, b)).toBe(referenceDistance(a, b));
      expect(slim[n](b, a)).toBe(referenceDistance(b, a));
      expect(peq.some(value => value !== 0)).toBe(false);
    }
  });

  test("X64 handles both production tiers and partial final blocks", () => {
    for (const n of [129, 192, 224, 257, 512]) {
      const a = fixtureString(n, 2);
      for (const m of [63, 64, 65, n - 1, n]) {
        const b = fixtureString(m, 5);
        expect(myers_x64(a, b)).toBe(referenceDistance(a, b));
      }
    }
  });
});
