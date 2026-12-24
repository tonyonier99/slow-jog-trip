import { minwuPoint } from "./minwuStreetConfig.js";

export const BANK = Object.freeze({
  s: Object.freeze([51, 104]), near: 12.3, far: Object.freeze([17.6, 16.4]), every: 2.6,
  rows: Object.freeze([0, 0.3, 0.6, 0.85, 1]), rise: Object.freeze([-0.03, 0.14, 0.42, 0.68, 0.74]), lump: 0.09, salt: 263,
  stop: Object.freeze({ share: 0.38, every: 1, radius: 0.55 }),
});
export const stationsOf = (every) => {
  const [from, to] = BANK.s;
  const count = Math.round((to - from) / every);
  return Array.from({ length: count + 1 }, (_, index) => from + ((to - from) * index) / count);
};
export const acrossAt = (s, share) => {
  const part = (s - BANK.s[0]) / (BANK.s[1] - BANK.s[0]);
  return BANK.near + (BANK.far[0] + (BANK.far[1] - BANK.far[0]) * part - BANK.near) * share;
};

export const minwuBankStops = () => stationsOf(BANK.stop.every).map((s) => { const [x, z] = minwuPoint(s, acrossAt(s, BANK.stop.share)); return { x, z, radius: BANK.stop.radius }; });
