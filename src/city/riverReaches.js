// 規則見 docs/技術規範.md 第 9 節第 53 條。
import { insideConvex } from "./convexClip.js";

const NONE = Object.freeze([]);

export const reachAt = (reaches, x, z) => (reaches ?? NONE).find((reach) => insideConvex(reach.quad, [x, z])) ?? null;

const midOf = ({ a, b }) => [(a[0] + b[0]) / 2, (a[1] + b[1]) / 2];

export function styledReachOf(reaches, bank) {
  const reach = reachAt(reaches, ...midOf(bank));
  return reach?.style ? reach : null;
}

export function uprightBanks(banks, reaches) {
  if (!reaches || reaches.length === 0) return banks;
  return banks.map((bank) => (bank.run > 0 && !bank.sand && styledReachOf(reaches, bank) ? { ...bank, run: 0, upright: true } : bank));
}

export function bankSide(reach, bank) {
  const cross = reach.along[0] * bank.out[1] - reach.along[1] * bank.out[0];
  return cross < 0 ? "left" : "right";
}
