import { QUALITY } from "../quality.js";

const f = (spec) => Object.freeze(spec);
const pair = (a, b) => Object.freeze([a, b]);

export const BANK = f({
  x: pair(-126.8, -58), north: f({ near: 319.7, far: 316.9 }), south: 332,
  high: 1.78, base: 0.1,
  rise: f({ west: 2.5, north: 1.6, east: 14 }),
  lump: f({ reach: 0.12, meters: 2.3 }), salt: 911,
  cells: QUALITY.id === "low" ? pair(18, 5) : pair(52, 11),
  kerb: f({ x: -126.95, z: pair(313.6, 332), width: 0.26, high: 0.17 }),
});
