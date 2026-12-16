// 規則見 docs/技術規範.md 第 9 節第 56 條。數字照街景截圖目測（推測），依據列在規範。
import { QUALITY } from "../quality.js";

const HIGH = QUALITY.id === "high";

export const TUFTS = Object.freeze({
  on: HIGH,
  atlas: "assets/models/grass_medium_01/tufts.webp",
  grid: Object.freeze([4, 2]),
  cellAspect: 2,
  sprites: Object.freeze([
    Object.freeze({ fill: Object.freeze([1, 0.922]) }),
    Object.freeze({ fill: Object.freeze([1, 0.898]) }),
    Object.freeze({ fill: Object.freeze([0.812, 1]) }),
    Object.freeze({ fill: Object.freeze([1, 0.688]) }),
    Object.freeze({ fill: Object.freeze([0.828, 1]) }),
  ]),
  cards: Object.freeze([Object.freeze({ sprite: 0, turn: 0, size: 1 }), Object.freeze({ sprite: 2, turn: 1.05, size: 0.85 }), Object.freeze({ sprite: 4, turn: 2.1, size: 0.75 })]),
  range: 46,
  alphaTest: 0.45,
  roughness: 1,
  rootShade: 0.72,
  tints: Object.freeze([0xffffff, 0xf2f7d8, 0xfff0c8, 0xe8f0d0, 0xfaf0b8]),
  bands: Object.freeze({
    verge: Object.freeze({ density: 1.6, height: Object.freeze([0.08, 0.2]), inset: 0.06 }),
    roadside: Object.freeze({ density: 2.2, height: Object.freeze([0.3, 0.85]), depth: 3, from: 0.05 }),
    bed: Object.freeze({ density: 2.3, height: Object.freeze([0.9, 1.8]), edge: 0.25, step: 0.5, reach: 18 }),
  }),
  salt: 6151,
});

const tree = (kit, scale) => Object.freeze({ kit, scale: Object.freeze(scale) });
const palm = (kind, scale) => Object.freeze({ kind, scale: Object.freeze(scale) });
const palms = (step, rows, jitter, pick) => Object.freeze({ step, rows: Object.freeze(rows), jitter, pick: Object.freeze(pick) });

export const BELTS = Object.freeze({
  from: 1.4,
  clear: Object.freeze({ house: 2.2, road: 1.6, tree: 1.4, palm: 0.6 }),
  stopScale: 1.2,
  palmStop: 0.25,
  kinds: Object.freeze({
    grove: Object.freeze({ trees: Object.freeze({ step: 7, rows: Object.freeze([1.2, 7.5]), jitter: 1.2, pick: Object.freeze([tree("canopy", [1.35, 1.8]), tree("round", [1.4, 1.8]), tree("spread", [1.0, 1.35]), tree("banyan", [0.9, 1.15])]) }), shrubs: Object.freeze({ step: 3, depth: Object.freeze([0.6, 5.5]), scale: Object.freeze([1.2, 2.2]) }) }),
    hedge: Object.freeze({ hedge: Object.freeze({ at: 0.9 }), trees: Object.freeze({ step: 13, rows: Object.freeze([5.5]), jitter: 3, pick: Object.freeze([tree("round", [0.9, 1.3]), tree("canopy", [0.9, 1.2])]) }), shrubs: Object.freeze({ step: 3.5, depth: Object.freeze([2.2, 6]), scale: Object.freeze([0.9, 1.6]) }) }),
    orchard: Object.freeze({ palms: palms(7, [3.2, 17], 1.2, [palm("areca", [0.8, 1.15]), palm("banana", [0.85, 1.2]), palm("banana", [0.9, 1.25])]), trees: Object.freeze({ step: 9, rows: Object.freeze([5, 13]), jitter: 2.5, pick: Object.freeze([tree("round", [0.45, 0.62])]) }), shrubs: Object.freeze({ step: 4.5, depth: Object.freeze([0.4, 3]), scale: Object.freeze([0.8, 1.4]) }) }),
    field: Object.freeze({ palms: palms(10, [7, 19], 2.5, [palm("areca", [0.85, 1.2]), palm("banana", [0.85, 1.25]), palm("banana", [0.8, 1.1])]), trees: Object.freeze({ step: 14, rows: Object.freeze([4, 16]), jitter: 5, pick: Object.freeze([tree("canopy", [1.0, 1.4]), tree("round", [1.0, 1.4])]) }), shrubs: Object.freeze({ step: 3.2, depth: Object.freeze([0.3, 4]), scale: Object.freeze([1.0, 2.0]) }) }),
    row: Object.freeze({ trees: Object.freeze({ step: 9, rows: Object.freeze([2.4]), jitter: 0.8, pick: Object.freeze([tree("canopy", [1.0, 1.25]), tree("round", [1.0, 1.3])]) }), shrubs: Object.freeze({ step: 3, depth: Object.freeze([0.3, 2.5]), scale: Object.freeze([0.9, 1.6]) }) }),
    wall: Object.freeze({ trees: Object.freeze({ step: 10, rows: Object.freeze([3]), jitter: 1.5, pick: Object.freeze([tree("round", [1.0, 1.35]), tree("canopy", [1.0, 1.3])]) }), shrubs: Object.freeze({ step: 1.1, depth: Object.freeze([0.2, 1.4]), scale: Object.freeze([2.6, 3.4]) }) }),
    scatter: Object.freeze({ palms: palms(16, [9, 24], 4, [palm("areca", [0.85, 1.2])]), trees: Object.freeze({ step: 15, rows: Object.freeze([3.5, 11, 20]), jitter: 4, pick: Object.freeze([tree("canopy", [1.1, 1.5]), tree("round", [1.1, 1.5]), tree("spread", [0.9, 1.2])]) }), shrubs: Object.freeze({ step: 4, depth: Object.freeze([0.3, 4]), scale: Object.freeze([0.9, 1.7]) }) }),
  }),
  zones: Object.freeze([
    Object.freeze({ x: Object.freeze([-4900, -4600]), side: "left", kind: "hedge" }),
    Object.freeze({ x: Object.freeze([-4600, -4372]), side: "left", kind: "orchard" }),
    Object.freeze({ x: Object.freeze([-4900, -4372]), side: "right", kind: "grove" }),
    Object.freeze({ x: Object.freeze([-4372, -3892]), side: "left", kind: "field" }),
    Object.freeze({ x: Object.freeze([-4372, -3892]), side: "right", kind: "scatter" }),
    Object.freeze({ x: Object.freeze([-3892, -3654]), side: "left", kind: "row" }),
    Object.freeze({ x: Object.freeze([-3892, -3654]), side: "right", kind: "scatter" }),
    Object.freeze({ x: Object.freeze([-3654, -3420]), side: "left", kind: "scatter" }),
    Object.freeze({ x: Object.freeze([-3420, -3176]), side: "left", kind: "wall" }),
    Object.freeze({ x: Object.freeze([-3654, -3176]), side: "right", kind: "grove" }),
    Object.freeze({ x: Object.freeze([-3176, -2452]), side: "left", kind: "field" }),
    Object.freeze({ x: Object.freeze([-3176, -2452]), side: "right", kind: "field" }),
  ]),
  salt: 7331,
});

export const WOODS = Object.freeze({
  kinds: Object.freeze(["forest"]),
  step: 11,
  jitter: 0.42,
  shrubShare: 0.4,
  pick: Object.freeze([tree("canopy", [1.1, 1.6]), tree("round", [1.1, 1.6]), tree("spread", [0.95, 1.35])]),
  shrubScale: Object.freeze([1.2, 2.2]),
  meshRange: HIGH ? 18 : 0,
  salt: 9151,
});

export const GREENHOUSE = Object.freeze({
  uses: Object.freeze(["greenhouse"]),
  bay: 6.4,
  height: 3.1,
  wall: 1.6,
  arcSteps: 7,
  gap: 0.35,
  rib: Object.freeze({ every: 2.4, width: 0.05, color: 0xc9ccc8 }),
  film: Object.freeze({ color: 0xe9ebe6, stain: 0xbfc3b4 }),
});

export const RIVER_CARS = Object.freeze({
  on: HIGH,
  models: Object.freeze(["sedan", "sedan", "hatch", "suv", "suv", "van"]),
  share: Object.freeze({ faux: 0.45, fauxBrown: 0.45, wood: 0.15 }),
  tints: Object.freeze([0xe9e9e6, 0xd8d9da, 0xf2f0ea, 0xb9bcc0, 0x8d9296, 0x2b3a52, 0xe9e9e6, 0x55595e]),
  flipShare: 0.3,
  chunk: 60,
  salt: 8111,
});
