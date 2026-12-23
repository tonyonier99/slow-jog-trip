// 摩斯門北段的兩階平台、人行道、花台與門旁第一間；店面在 mosShopsConfig.js。座標系：原點在北段臨街面靠校門的角，x 往北為負、z 往文華路為正（跟 mosGateConfig.js 差一個 frame）。
// 規則見 docs/技術規範.md 第 9 節第 164 條「第三輪」。
const at = (x, z) => Object.freeze([x, z]);
const pair = (a, b) => Object.freeze([a, b]);

export const MOS_NORTH = Object.freeze({
  frame: Object.freeze({ at: at(-5.3, 3.02), turn: 0.0166 }),
  length: 53,
  back: -2.3,
  top: 4.75,
  floor: 0.3,
  look: "mosPaver",
  // 見 docs/技術規範.md 第 9 節第 224 條「平台與人行道」。
  platform: Object.freeze({ x: pair(-53, 0), z: 0.25, tread: 0.75, rise: 0.15 }),
  link: Object.freeze({ x: -3.05, lap: 0.15, run: 0.45, count: 3, z: pair(-1.6, 1.02) }),
  walk: Object.freeze({ x: pair(-53, -8.3), z: pair(1.0, 3.35), y: 0.04 }),
  drain: Object.freeze({ x: pair(-23.1, -21.3), z: pair(2.42, 3.12), bars: 20, rim: 0.03, y: 0.046 }),
  planter: Object.freeze({ x: pair(-53, -8.3), z: pair(3.35, 4.25), height: 0.86, rim: 0.2, round: 0.07, wave: 0.42, period: 8.6, part: 0.45, soil: 0.68, look: "mosWashed" }),
  // 見 docs/技術規範.md 第 9 節第 224 條「門旁第一間」。
  kiosk: Object.freeze({
    x: pair(-6.4, 0), z: -1.5, skin: 0.14, depth: 0.8,
    hole: Object.freeze({ x: pair(-5.55, -1.42), y: pair(2.3, 4.2) }),
    shelf: Object.freeze({ x: pair(-3.9, -1.6), y: pair(2.95, 3.95), z: pair(-2.1, -1.85), levels: 2, seed: 41 }),
    ledge: Object.freeze({ x: pair(-4.6, -1.5), y: pair(2.32, 2.62), z: pair(-1.75, -1.5), levels: 1, seed: 44 }),
    beam: pair(4.2, 4.42),
  }),
});
