import { distance } from "../../src/distance.js";
import { distanceSlim } from "../../src/distanceSlim.js";
import { targetsForDomain } from "./targets.js";

export function verificationTargetsForDomain(domain) {
  const measuredTargets = targetsForDomain(domain);
  const additionalTargets = [["slim", distanceSlim]];
  if (domain === "bmp") additionalTargets.unshift(["default", distance]);
  return [...measuredTargets, ...additionalTargets];
}
