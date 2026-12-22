// 摩斯門北段一樓的六間店面、兩階平台、方磚人行道與花台。座標系：原點在北段臨街面靠校門的角，x 往北為負、z 往文華路為正（跟 mosGateConfig.js 差一個 frame）。
// 規則見 docs/技術規範.md 第 9 節第 164 條「第三輪」。
const at = (x, z) => Object.freeze([x, z]);
const pair = (a, b) => Object.freeze([a, b]);
const list = (...items) => Object.freeze(items.map((item) => (typeof item === "object" ? Object.freeze(item) : item)));

export const MOS_NORTH = Object.freeze({
  frame: Object.freeze({ at: at(-5.3, 3.02), turn: 0.0166 }),
  length: 53,
  back: -2.3,
  face: -0.9,
  top: 4.75,
  platform: Object.freeze({ x: pair(-53, 0), z: 0.7, tread: 0.45, rise: 0.15, count: 2 }),
  link: Object.freeze({ x: -3.05, lap: 0.15, run: 0.45, count: 3, z: pair(-1.6, 1.26) }),
  floor: 0.3,
  pier: 0.32,
  opening: 3.35,
  sign: pair(3.45, 4.45),
  kiosk: Object.freeze({ x: pair(-6.7, 0), z: -1.6, hole: Object.freeze({ x: pair(-5.7, -1.3), y: pair(1.9, 4.1) }), shelf: Object.freeze({ y: pair(2.7, 2.78), rise: 0.55, every: 0.42 }) }),
  shops: list(
    { x: pair(-17.5, -6.7), trim: "mosStone", sign: "mosInk", frame: "mosCream", doors: 9, low: 0.55, shelves: pair(1.0, 2.9), goods: list("mosCream", "mosAmber", "mosTeal", "mosShopRed", "mosWood") },
    { x: pair(-23.2, -17.5), trim: "mosTeal", sign: "mosInk", frame: "mosTeal", counter: "mosWood", board: true, goods: list("mosAmber", "mosShopRed", "mosCream") },
    { x: pair(-29.7, -23.2), trim: "mosShopRed", sign: "mosShopRed", frame: "mosCream", doors: 3, low: 0.3, machines: pair(-28.9, -24.4), goods: list("mosPink", "mosCream", "mosShopRed") },
    { x: pair(-37.4, -29.7), trim: "mosWood", sign: "mosCream", frame: "mosWood", doors: 5, low: 0.8, awning: list("mosForest", "mosCream"), goods: list("mosWood", "mosCream", "mosAmber") },
    { x: pair(-45.2, -37.4), trim: "mosCream", sign: "mosAmber", frame: "mosSteel", counter: "mosCream", board: true, goods: list("mosForest", "mosAmber", "mosCream", "mosPink") },
    { x: pair(-53, -45.2), trim: "mosForest", sign: "mosForest", frame: "mosInk", doors: 6, low: 0.5, awning: list("mosShopRed", "mosCream"), goods: list("mosTeal", "mosCream", "mosShopRed") },
  ),
  goods: Object.freeze({ width: 0.36, gap: 0.1, tall: pair(0.22, 0.46), deep: 0.25, rows: 3 }),
  counter: Object.freeze({ z: pair(-1.35, -0.85), height: 1.05, top: 0.06 }),
  board: Object.freeze({ y: pair(2.35, 3.05), z: -1.2, count: 4, gap: 0.12 }),
  awning: Object.freeze({ y: pair(3.3, 2.85), z: pair(-0.86, 0.35), stripe: 0.45 }),
  machine: Object.freeze({ size: Object.freeze([0.66, 0.78, 0.5]), rows: 2, gap: 0.06, z: -0.55 }),
  fan: Object.freeze({ at: at(-16.2, -0.2), radius: 0.38, base: 0.22, head: 0.32, lift: 1.25 }),
  aFrames: list({ at: at(-22.0, 0.25), look: "mosAmber" }, { at: at(-31.2, 0.2), look: "mosCream" }, { at: at(-43.4, 0.25), look: "mosShopRed" }),
  aFrame: Object.freeze({ width: 0.62, height: 1.25, spread: 0.26 }),
  blades: list({ x: -17.4, look: "mosShopRed" }, { x: -29.6, look: "mosCream" }, { x: -45.1, look: "mosAmber" }),
  blade: Object.freeze({ y: pair(3.35, 4.65), z: pair(-0.7, -0.05), thick: 0.14 }),
  totems: list({ at: at(-22.6, 3.75), look: "mosTeal", foot: "mosCream", y: pair(0.7, 2.5) }, { at: at(-7.9, 2.15), look: "mosForest", foot: "mosCream", y: pair(0.7, 2.6) }),
  totem: Object.freeze({ width: 0.75, thick: 0.24, share: 0.3 }),
  walk: Object.freeze({ x: pair(-53, -8.3), z: pair(1.15, 3.35), y: 0.04 }),
  planter: Object.freeze({ x: pair(-53, -8.3), z: pair(3.35, 4.25), height: 0.75, rim: 0.16, wave: 0.28, period: 8.6, part: 0.9, soil: 0.6 }),
  tiles: Object.freeze({ size: pair(0.28, 0.28), lowSize: pair(0.5, 0.5), gap: 0.014, shares: list(0.42, 0.2), seed: 31, hash: Object.freeze([127.1, 311.7, 43758.5453]) }),
});
