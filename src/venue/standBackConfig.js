// 規則與換算見 docs/技術規範.md 第 9 節第 197 條。座標是看台局部座標：x 往西南為正、z 往民權路為正，z=11.5 是背牆面。
const span = (from, to) => Object.freeze({ from, to });
const list = (...items) => Object.freeze(items);

const BAY = 4.69;
const WING = span(21.6, 35.2);
const PANEL_WIDE = WING.to - WING.from;
const WING_MIDDLE = (WING.from + WING.to) / 2;

export const STAND_ROOF = Object.freeze({
  half: 23.5,
  back: Object.freeze({ z: 13.5, low: 8.22, high: 9.6 }),
  front: Object.freeze({ z: 3.3, low: 9.08, high: 9.42 }),
  top: "concrete",
  under: "column",
  rib: Object.freeze({ width: 0.32, back: 0.55, front: 0.12 }),
  cross: Object.freeze({ shares: list(0.3, 0.62), size: list(0.24, 0.3) }),
});

export const STAND_BACK = Object.freeze({
  face: 11.5,
  wingFace: 11.5,
  wallTop: 5.97,
  wall: "wallWhite",
  trim: "wallWhite",
  bay: BAY,
  coping: Object.freeze({ height: 0.12, proud: 0.1, material: "archDark" }),
  columns: Object.freeze({ count: 10, width: 0.92, proud: 0.42, back: 1.1, material: "pinkColumn" }),
  // 上層只有正中三跨與它西南邊那一跨封起來，其他跨是空的，看得到天空（D01、D02、D04）。
  upper: Object.freeze({ low: 5.97, high: 8.35, from: -7, to: 11.7, thick: 0.25, back: 0.9 }),
  portico: Object.freeze({ half: 10.6, low: 2.72, height: 1.5, reach: 2.64, soffit: 0.05 }),
  // 平台含踏階的擋點範圍（edgePlace.js）。
  steps: Object.freeze({ count: 4, rise: 0.175, tread: 0.35, podium: 4.1, half: 4.8, deck: 8.2 }),
  ramp: Object.freeze({ reach: 6.4, width: 2.2, kerb: list(0.16, 0.22) }),
  lettering: Object.freeze({ text: "花蓮縣美崙田徑場", ground: null, ink: 0xc79a3c, size: list(11.4, 1.0), shift: -0.75, lift: 0.8, gap: 0.05, shadow: Object.freeze({ ink: 0x4a3a22, drop: list(0.035, -0.04), gap: 0.02 }) }),
  shutter: Object.freeze({ material: "shutterWarm", width: 3.4, height: 1.95, proud: 0.05, housing: list(0.3, 0.28) }),
  portholes: Object.freeze({ xs: list(-5.9, -3.4, 3.4, 5.9), radius: 0.4, ring: 0.14, depth: 0.12, lift: 1.7, sides: 20, bar: 0.035 }),
  sign: Object.freeze({ x: 4.6, size: list(0.8, 1.6, 0.1) }),
  mural: Object.freeze({ low: 4.24, high: 7.42, half: 5.6, frame: 0.14, proud: 0.55 }),
  windows: Object.freeze({
    xs: list(-19.7, -17.5, -15, -12.9, -10.4, -8.3, 10.6, 14.2, 17.3),
    size: list(1.2, 1.72),
    lift: 1.18,
    bars: 5,
    bar: 0.035,
    frame: 0.08,
    proud: 0.05,
  }),
  wing: Object.freeze({
    windows: list(26.6, 29.2),
    size: list(1.25, 1.1),
    lift: 1.32,
    shutter: Object.freeze({ x: 22.5, size: list(1.5, 2.1), gap: 0.22 }),
    meters: Object.freeze({ xs: list(30.75, 31.45), size: list(0.62, 1.1, 0.16), lift: 1.15, color: 0xd9dbd8 }),
    door: Object.freeze({ x: 33.4, size: list(1.75, 1.8), level: 0.7, rise: 0.175, tread: 0.3, deck: 0.9, frame: 0.07, wall: list(0.3, 0.5) }),
    poster: Object.freeze({ x: 34.75, size: list(0.55, 1.1), lift: 1.35 }),
  }),
  pipe: Object.freeze({ x: 12.35, size: 0.1, color: 0x8d8a84 }),
  // 東北翼下半截是平滑的灰板、直縫，牆腳幾個白色通風口，前面一道直條鐵欄（D01）。
  cladding: Object.freeze({ height: 2.72, proud: 0.04, color: 0x8d9493, seam: 0x5f6462, every: 1.7, seamWidth: 0.04, vents: list(-33.4, -26.2, -24.7, -22.6), vent: list(1.15, 0.5), ventLift: 0.32, ventColor: 0xe4e6e3 }),
  fence: Object.freeze({ from: -35.4, to: -21.4, z: 13.2, height: 1.05, every: 0.2, bar: 0.03, rail: 0.045, post: 0.06, postEvery: 2.4 }),
  banners: list(
    Object.freeze({ text: "活力飛揚・精彩花蓮", x: WING_MIDDLE, shift: 0.95, words: list(8.95, 1.12) }),
    Object.freeze({ text: "活力飛揚・精彩花蓮", x: -WING_MIDDLE, shift: 0.95, words: list(8.95, 1.12) }),
  ),
  bannerLook: Object.freeze({
    size: list(PANEL_WIDE - 0.1, 3.02),
    low: 2.78,
    proud: 0.07,
    face: 0x9fb2ca,
    ink: 0x2b559e,
    lift: 1.44,
    layer: 0.006,
    // 色塊只有三角形與長條，照照片的位置與顏色；人物不畫（第 9 條）。每塊是 [沿看板比例, 高度比例] 的多邊形三點或四點。
    shapes: list(
      Object.freeze({ color: 0xb9c7d6, points: list(list(0, 0.62), list(1, 0.3), list(1, 1), list(0, 1)) }),
      Object.freeze({ color: 0x7fa9d8, points: list(list(0.16, 0.1), list(0.42, 0.06), list(0.34, 0.13), list(0.2, 0.18)) }),
      Object.freeze({ color: 0xd3dade, points: list(list(0.72, 0), list(1, 0), list(1, 0.3), list(0.86, 0.18)) }),
      Object.freeze({ color: 0xc2473f, points: list(list(0, 0.08), list(0.035, 0.45), list(0, 0.86)) }),
      Object.freeze({ color: 0xe9c566, points: list(list(0.055, 0.3), list(0.1, 0.52), list(0.145, 0.3), list(0.1, 0.08)) }),
      Object.freeze({ color: 0xc2473f, points: list(list(0.9, 0.86), list(0.965, 0.9), list(0.935, 0.46)) }),
      Object.freeze({ color: 0xe8d391, points: list(list(0.968, 0.86), list(0.995, 0.7), list(0.945, 0.46)) }),
      Object.freeze({ color: 0x8fb2d8, points: list(list(0.975, 0.5), list(1, 0.62), list(1, 0.26)) }),
    ),
  }),
  planters: list(span(12.2, 21), Object.freeze({ from: 23.6, to: 32, scale: 1.15 }), span(-21, -14.8), span(-35.2, -21.6)),
  planter: Object.freeze({ depth: 1, height: 0.22, rim: 0.1, shrubEvery: 1.05, shrubScale: 0.62, tints: list(0x6f8a45, 0x7f9350, 0x5c7a38) }),
});
