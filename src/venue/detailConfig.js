const OUTER = 36.5 + 8 * 1.22;
const spot = (kind, at, faceDeg = 0, extra = {}) => Object.freeze({ kind, at: Object.freeze(at), faceDeg, ...extra });

export const MARKS = Object.freeze({
  colors: Object.freeze({ white: 0xf1efe8, yellow: 0xf0c419, blue: 0x2c6fd1, green: 0x2e9e57, drain: 0x343637, drainRim: 0x8e908c, kerb: 0xdfe2e2 }),
  roughness: 0.8,
  line: 0.05,
  lift: Object.freeze({ mark: 0.043, hurdle: 0.045, sector: 0.04, drain: 0.032 }),
  kerb: Object.freeze({ raised: false, width: 0.05, height: 0.05, base: 0.022, step: 1 }),
  innerStrip: 0.35,
  grate: Object.freeze({ length: 0.5, width: 0.22, rim: 0.03, slots: 5, every: 8, phase: 2.5 }),
  finish: 400,
  relay: Object.freeze({ legs: 4, leg: 100, before: 20, after: 10, color: "yellow" }),
  sprint: Object.freeze({ distance: 200, color: "white" }),
  hurdles: Object.freeze([
    Object.freeze({ distance: 100, first: 13, gap: 8.5, count: 10, color: "yellow" }),
    Object.freeze({ distance: 110, first: 13.72, gap: 9.14, count: 10, color: "blue" }),
  ]),
  hurdleMark: Object.freeze([0.1, 0.1]),
  breakLine: Object.freeze({ color: "green" }),
  mile: Object.freeze({ distance: 1500, color: "white", searchSteps: 40 }),
  acrossStep: 0.25,
  sector: Object.freeze({ angleDeg: 34.92, length: 20, color: "white" }),
});

export const KIT_MOVES = Object.freeze({
  meilun: Object.freeze({ shotCircle: Object.freeze({ at: Object.freeze([64, -25]), faceDeg: 90 }) }),
});

export const PROPS = Object.freeze({
  finishPost: Object.freeze({ radius: 0.05, height: 1.4, bands: Object.freeze([0.5, 0.9, 1.3]), band: 0.1, bandGrow: 1.04, footprint: 0.15 }),
  cage: Object.freeze({ radius: 3.25, wing: 3, height: 7, posts: 7, post: 0.06, circle: 1.25, rim: 0.05, lift: 0.03, step: 1, footprint: 0.35 }),
  cornerFlag: Object.freeze({ height: 1.5, pole: 0.02, flag: Object.freeze([0.45, 0.35, 0.01]), color: 0xf2d22e, footprint: 0.15 }),
  judges: Object.freeze({ length: 4, tiers: 4, tread: 0.6, riser: 0.45, rail: 1, bar: 0.04, color: 0x3d6fb3, footprintStep: 1.5 }),
  hurdleCart: Object.freeze({ length: 1.8, width: 1.3, deck: 0.25, wheel: 0.1, hurdles: 11, hurdleHeight: 0.762, board: Object.freeze([0.02, 0.07]), handle: 0.9, inset: 0.15, tube: 0.03, plate: 0.06, tyre: 0.05, footprint: 0.75 }),
  blockRack: Object.freeze({ length: 1.6, depth: 0.5, height: 1, shelves: Object.freeze([0.15, 0.6]), perShelf: 4, tube: 0.04, shelf: 0.03, margin: 0.2, rail: Object.freeze([0.1, 0.04]), pedal: Object.freeze([0.12, 0.14, 0.14]), footprint: 0.45 }),
  bin: Object.freeze({ radius: 0.28, height: 0.85, lid: 0.05, color: 0x2f7d4f, lidColor: 0x24563a, taper: Object.freeze([0.9, 1.05, 0.8]), footprint: 0.35 }),
  fountain: Object.freeze({ body: Object.freeze([0.4, 0.85, 0.4]), basin: Object.freeze([0.55, 0.08, 0.45]), spout: Object.freeze([0.015, 0.12]), footprint: 0.4 }),
  // 規則見 docs/技術規範.md 第 9 節第 138 條（標準 400 公尺田徑場：障礙賽水池 3.66 公尺見方、橫木高 0.914、橫木 0.127 見方）。
  waterJump: Object.freeze({ size: 3.66, rim: 0.2, lift: 0.04, water: 0x3e6d78, bar: 0.127, height: 0.914, leg: 0.08, stripes: 3, stripe: 0.2, footprint: 0.3 }),
  sign: Object.freeze({ width: 2.4, height: 0.4, panel: 1.1, bottom: 0.9, post: 0.05, depth: 0.04, panelColor: 0xf2f0ea, footprint: 0.2 }),
});

export const PROP_SPOTS = Object.freeze({
  fengchia: Object.freeze([
    spot("pitchGoal", [-47.4, 0], 0),
    spot("pitchGoal", [47.4, 0], 180),
    spot("finishPost", [84.39 / 2, -(36.5 - 1)]),
    spot("finishPost", [84.39 / 2, -(OUTER + 1)]),
    spot("cage", [64, -16], 160),
    spot("blockRack", [-24, -(OUTER + 2.5)], 90),
    spot("bin", [-40, -(OUTER + 2.5)]),
    spot("bin", [36, -(OUTER + 2.5)]),
    spot("bin", [25, OUTER + 4]),
    spot("fountain", [-36, -(OUTER + 2.5)], 90),
    spot("sign", [-45, -(OUTER + 2.5)], 90, { text: "田徑場使用須知" }),
  ]),
  meilun: Object.freeze([
    spot("finishPost", [84.39 / 2, -(36.5 - 1)]),
    spot("finishPost", [84.39 / 2, -(OUTER + 1)]),
    // 規則見 docs/技術規範.md 第 9 節第 138 條（鐵餅護籠開口在圈心前 7 公尺；障礙賽水池在彎道一道內側）。
    spot("cage", [-62, -18], 23, { wing: 7 }),
    spot("waterJump", [59.2, 29.4], 150),
    spot("judges", [84.39 / 2, -(OUTER + 1.5)], 90),
    spot("hurdleCart", [-45, -(OUTER + 3.5)], 90),
    spot("blockRack", [-39, -(OUTER + 3)], 90),
    spot("bin", [-18, -(OUTER + 3)]),
    spot("bin", [30, -(OUTER + 3)]),
    spot("bin", [4, OUTER + 5.5]),
    spot("fountain", [-12, -(OUTER + 3)], 90),
    spot("sign", [-51, -(OUTER + 3)], 90, { text: "美崙田徑場須知" }),
    // 見 docs/技術規範.md 第 9 節第 155 條「後直道垃圾桶、飲水機」（位置推測）。
    spot("bin", [-33, OUTER + 5.5]),
    spot("bin", [12.5, OUTER + 5.5]),
    spot("fountain", [10, OUTER + 5.5], -90),
    // 見 docs/技術規範.md 第 9 節第 155 條「海岸路公園垃圾桶」（長椅旁，位置推測）。
    spot("bin", [-57.5, OUTER + 29]),
    spot("bin", [32.5, OUTER + 29]),
  ]),
});
