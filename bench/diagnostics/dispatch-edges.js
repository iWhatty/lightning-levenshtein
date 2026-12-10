export const V2_DISPATCH_EDGE_LENGTHS = Object.freeze([
  1, 2, 3, 31, 32, 33, 63, 64, 65, 95, 96, 97,
  127, 128, 129, 223, 224, 225, 255, 256, 257, 511, 512, 513,
]);

export const VERIFICATION_EDGE_LENGTHS = Object.freeze([
  ...V2_DISPATCH_EDGE_LENGTHS, 15, 16, 17,
].sort((a, b) => a - b));
