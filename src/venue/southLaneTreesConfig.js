import { QUALITY } from "../quality.js";

const f = (spec) => Object.freeze(spec);
const pair = (a, b) => Object.freeze([a, b]);
const list = (...items) => Object.freeze(items.map((item) => Object.freeze(item)));

export const BANYAN = f({
  on: QUALITY.id !== "low",
  trees: list({ at: pair(-252.8, 304.2), lean: pair(-3.1, -1.8), foot: 0.78, waist: 0.36, high: 3.9, seed: 3 }, { at: pair(-250.4, 304.7), lean: pair(-0.7, -0.35), foot: 0.66, waist: 0.34, high: 5.2, seed: 41 }),
  strands: 17, strand: pair(0.06, 0.15), turn: 1.5, sides: 6, steps: 9,
  limbs: list({ angle: 2.75, long: 6.2, rise: 1.5, size: 0.2 }, { angle: 0.35, long: 5.6, rise: 2.0, size: 0.15 }, { angle: -1.2, long: 4.6, rise: 2.2, size: 0.13 }, { angle: 1.5, long: 4.6, rise: 1.9, size: 0.13 }),
  air: f({ count: 20, thick: 0.012, long: pair(0.5, 1.7) }), salt: 733,
});
