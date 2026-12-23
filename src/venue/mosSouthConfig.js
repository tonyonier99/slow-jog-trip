// 摩斯門南段（咖啡店那側）的架空層、弧形量體、二樓陽台、擋土牆與植栽帶；座標同 mosGateConfig.js（x 往南、z 往文華路）。
// 規則見 docs/技術規範.md 第 9 節第 164 條「第三輪」。
const at = (x, z) => Object.freeze([x, z]);
const pair = (a, b) => Object.freeze([a, b]);
const list = (...items) => Object.freeze(items.map((item) => Object.freeze(item)));

export const MOS_SOUTH = Object.freeze({
  back: -6.5,
  end: 51.5,
  soffit: 4.3,
  deck: Object.freeze({ x: pair(15.5, 27.5), z: pair(0, 4.3) }),
  hall: Object.freeze({ x: pair(5, 27.5) }),
  drum: Object.freeze({
    ring: list(at(5.0, -6.5), at(5.0, -3.2), at(5.5, -1.5), at(6.8, -0.1), at(8.7, 0.6), at(10.8, 0.6), at(12.4, -0.2), at(13.3, -1.6), at(13.5, -3.4), at(13.5, -6.5)),
    glazed: pair(1, 4), window: pair(1.5, 3.3), inset: 0.04, bar: 0.06, split: 3,
  }),
  volume: Object.freeze({
    ring: list(at(7.8, 0), at(7.8, 2.3), at(8.5, 3.0), at(9.5, 3.3), at(16.1, 3.3), at(17.3, 2.8), at(18.2, 1.8), at(18.6, 0.6), at(18.6, 0)),
    y: pair(4.42, 9.4), lip: 0.12, joints: list(6.0, 7.7), joint: 0.03,
  }),
  balcony: Object.freeze({ x: pair(12.4, 15.6), z: pair(3.3, 4.35), y: pair(4.95, 5.2), rail: 1.05, every: 0.2, bar: 0.045, niche: Object.freeze({ x: pair(12.5, 14.3), y: pair(5.2, 7.9) }) }),
  sideWindow: Object.freeze({ z: pair(0.9, 1.9), y: pair(6.4, 8.2), frame: 0.08 }),
  pillars: list({ at: at(16.4, -0.2) }, { at: at(16.4, -4.9) }),
  pillar: Object.freeze({ radius: 0.34, sides: 18 }),
  walls: list(
    { look: "mosTile", x: pair(4.7, 7.8), y: pair(4.3, 11.4), z: pair(-6.5, 0) },
    { look: "mosPier", x: pair(7.8, 18.6), y: pair(4.42, 11.4), z: pair(-6.5, -0.02) },
    { look: "mosBridge", x: pair(5.0, 7.8), y: pair(4.3, 5.5), z: pair(0, 1.3) },
    { look: "mosBridge", x: pair(4.7, 7.8), y: pair(7.9, 8.45), z: pair(0, 3.2) },
    { look: "mosPier", x: pair(18.6, 37), y: pair(4.75, 11.2), z: pair(-6.5, -1.8) },
    { look: "mosPier", x: pair(18.6, 37), y: pair(4.3, 4.75), z: pair(-6.5, 1.7) },
    { look: "mosPier", x: pair(18.6, 37), y: pair(8.9, 9.2), z: pair(-1.8, 1.9) },
    { look: "mosPier", x: pair(37, 51.5), y: pair(4.3, 9.2), z: pair(-6.5, -0.6) },
    { look: "mosPier", x: pair(37, 51.5), y: pair(9.2, 11.2), z: pair(-6.5, -2.4) },
    { look: "mosPier", x: pair(25.7, 37), y: pair(0, 4.3), z: pair(-6.5, 1.0) },
    { look: "mosPier", x: pair(36.6, 51.5), y: pair(4.3, 4.6), z: pair(-0.6, 2.4) },
  ),
  ceiling: Object.freeze({ x: pair(4.9, 25.7), y: pair(4.24, 4.31), z: pair(-6.4, 0.1) }),
  strips: list({ x: pair(8.2, 18.2), z: pair(0.6, 0.72) }, { x: pair(8.2, 18.2), z: pair(-3.2, -3.08) }),
  strip: pair(4.19, 4.24),
  terrace: Object.freeze({ x: pair(18.7, 36.9), z: 1.6, y: 4.75, height: 1.0, every: 0.32, bar: 0.045 }),
  upper: list({ x: pair(20.0, 23.6), y: pair(5.4, 7.9), z: -1.78, cols: 4 }, { x: pair(26.5, 30.1), y: pair(5.4, 7.9), z: -1.78, cols: 4 }, { x: pair(32.5, 35.6), y: pair(5.4, 7.9), z: -1.78, cols: 3 }, { x: pair(39.5, 49.5), y: pair(5.6, 7.9), z: -0.58, cols: 8 }),
  cafe: Object.freeze({ x: pair(19.8, 25.7), z: pair(-6.5, 1.0) }),
  rear: Object.freeze({ x: pair(13.5, 19.8), y: pair(0.7, 4.3), z: -6.42, window: Object.freeze({ x: pair(14.1, 19.3), y: pair(1.5, 3.6), cols: 6 }) }),
  // 見 docs/技術規範.md 第 9 節第 224 條「有洞白牆」。
  holes: Object.freeze({ z: 1.02, size: 0.1, at: list(at(27.14, 3.72), at(29.54, 3.8), at(28.77, 3.13), at(29.06, 3.13), at(30.17, 3.14), at(27.91, 2.71), at(28.5, 2.44), at(27.48, 2.04), at(26.44, 1.84), at(32.41, 3.43), at(32.84, 2.77), at(33.04, 1.88), at(31.03, 3.37), at(30.85, 1.8)) }),
  south: Object.freeze({ floor: Object.freeze({ x: pair(37, 51.5), z: pair(-6.5, 4.3) }), glass: Object.freeze({ x: pair(37.4, 51.1), y: pair(0.8, 3.9), z: -1.9, cols: 9 }), posts: list(at(37.6, 2.2), at(44.3, 2.2), at(51.0, 2.2)), fence: Object.freeze({ x: pair(37, 51.4), z: 4.42, y: 1.5, height: 0.75, every: 0.36, bar: 0.05 }), parasol: list(at(41, 1.6), at(47.6, 1.6)) }),
  parasol: Object.freeze({ radius: 1.35, rise: 0.5, low: 2.6, pole: 0.03, sides: 8 }),
  retaining: Object.freeze({ x: pair(15.5, 51.5), z: pair(4.3, 4.55), height: 1.5 }),
  cheek: Object.freeze({ x: pair(15.4, 15.65), z: pair(4.3, 6.9), h: pair(1.5, 0.3) }),
  strip2: Object.freeze({ x: pair(15.65, 51.5), kerb: pair(6.55, 6.75), height: 0.35, soil: 0.24 }),
  bed: Object.freeze({ x: pair(27.6, 36.9), z: pair(1.0, 4.3), top: 1.35 }),
  tubs: list(at(23.1, 5.5), at(33.0, 5.5), at(43.5, 5.5)),
  tub: Object.freeze({ radius: 0.92, height: 1.25, sides: 20 }),
  hedges: list({ x: pair(16.6, 21.6), z: 5.6, scale: 0.6 }, { x: pair(24.6, 31.6), z: 5.6, scale: 0.6 }, { x: pair(34.4, 50.8), z: 5.6, scale: 0.6 }, { x: pair(28.2, 36.3), z: 3.6, scale: 0.55 }),
  hedgeLift: 0.786,
  hedgeTint: 0xc4d0a0,
  totem: Object.freeze({ at: at(35.4, 5.0), radius: 0.07, height: 5.4, blocks: list({ look: "mosInk", size: pair(1.0, 0.75), y: 4.7 }, { look: "mosShopRed", size: pair(0.85, 0.7), y: 3.9 }) }),
  lamp: Object.freeze({ at: at(27.0, 6.1), radius: 0.08, height: 7.2, arm: 1.5, foot: 0.5, mirror: Object.freeze({ y: 2.05, radius: 0.4 }) }),
  plinth: Object.freeze({ x: pair(4.3, 8.5), z: pair(4.05, 6.35), top: 0.72 }),
  shrub: Object.freeze({ trunk: list([7.7, 1.45, 5.3], [7.75, 1.95, 5.35], [7.45, 2.4, 5.25]), radius: 0.06, crown: Object.freeze({ x: pair(7.1, 7.95), z: 5.3, scale: 0.8, lift: 2.112 }) }),
});
