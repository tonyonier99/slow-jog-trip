import { QUALITY } from "../quality.js";

const RANGE = 7;
const FADE_FROM = 3.5;

export const RIVER_BLADES = Object.freeze({
  on: QUALITY.blades,
  kind: "meadow",
  cell: 0.11,
  range: RANGE * QUALITY.far.blades,
  fadeFrom: FADE_FROM * QUALITY.far.blades,
  perTuft: 5,
  viewMarginDeg: 20,
  clumpMeters: 0.55,
  height: Object.freeze([0.05, 0.13]),
  width: Object.freeze([0.012, 0.024]),
  lean: 0.4,
  lift: 0.02,
  root: 0.8,
  tip: Object.freeze([1.15, 1.45]),
  mipLevel: 3,
  roughness: 0.95,
});

export const GRASS_MASK = Object.freeze({
  pixels: 512,
  step: 4,
  bare: Object.freeze(["farm", "sand", "gravel", "lot", "sacred", "forest", "water", "riverline"]),
  roadMargin: 0.15,
  houseMargin: 0.2,
  bankMargin: 0.45,
  railHalf: 3,
  walkBack: 0.5,
  plazaMargin: 0.1,
});
