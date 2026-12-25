const span = (from, to) => Object.freeze({ from, to });
const list = (...items) => Object.freeze(items);

const BAY = 4.69;
const WING = span(21.4, 35.1);
const PANEL_WIDE = WING.to - WING.from;
const WING_MIDDLE = (WING.from + WING.to) / 2;

export const STAND_ROOF = Object.freeze({
  half: 22.4,
  back: Object.freeze({ z: 13.5, low: 9.25, high: 10.5 }),
  front: Object.freeze({ z: 2.6, low: 11.4, high: 11.95 }),
  top: "islandKerb",
  under: "column",
  rib: Object.freeze({ width: 0.32, back: 0.55, front: 0.12 }),
  cross: Object.freeze({ shares: list(0.3, 0.62), size: list(0.24, 0.3) }),
});

export const STAND_BACK = Object.freeze({
  face: 11.5,
  wingFace: 11.5,
  wallTop: 6.6,
  wall: "facadeTile",
  trim: "wallWhite",
  bay: BAY,
  coping: Object.freeze({ height: 0.12, proud: 0.1, material: "archDark" }),
  columns: Object.freeze({ count: 10, width: 0.72, proud: 0.42, back: 1.1, material: "pinkColumn" }),
  upper: Object.freeze({ low: 6.6, high: 9.7, from: -7.03, to: 7.03, thick: 3.4, back: 1.9 }),
  portico: Object.freeze({ half: 8.95, low: 3.3, height: 1.58, reach: 2.64, soffit: 0.05 }),
  steps: Object.freeze({ count: 5, rise: 0.18, tread: 0.34, podium: 4.1, half: 5, deck: 7.1 }),
  ramps: list(Object.freeze({ side: -1, reach: 15, width: 2.2, wall: Object.freeze({ thick: 0.14, high: 0.62, low: 0.95, color: 0xaeb1b0 }) }), Object.freeze({ side: 1, reach: 4.6, width: 2.2, kerb: list(0.16, 0.22) })),
  lettering: Object.freeze({ text: "花蓮縣美崙田徑場", ground: null, ink: 0xc79a3c, stroke: 0.035, size: list(10.6, 1.06), shift: -0.3, lift: 0.84, gap: 0.05, shadow: Object.freeze({ ink: 0x4a3a22, drop: list(0.035, -0.04), gap: 0.02 }) }),
  shutter: Object.freeze({ material: "shutter", width: 3.86, height: 2.35, proud: 0.05, housing: list(0.3, 0.28) }),
  portholes: Object.freeze({ xs: list(-5.9, -3.32, 3.6, 6.1), radius: 0.4, ring: 0.14, depth: 0.12, lift: 1.78, sides: 20, bar: 0.035 }),
  vending: Object.freeze({ x: 5.65, z: 14.2, size: list(1.06, 1.86, 0.78), body: 0xd9dbd8, front: "glassDark", window: Object.freeze({ size: list(0.78, 0.72, 0.02), lift: 0.98, shift: -0.05 }), tray: Object.freeze({ size: list(0.7, 0.2, 0.02), lift: 0.22 }) }),
  mural: Object.freeze({ low: 5.1, high: 8.45, half: 5.7, frame: 0.14, proud: 0.55 }),
  windows: Object.freeze({
    xs: list(-20.1, -17.6, -15.3, -12.8, -10.7, -8.1, 8.2, 10.7, 14.05, 17.5),
    size: list(1.24, 1.66),
    lift: 1.95,
    bars: 5,
    bar: 0.035,
    frame: 0.08,
    proud: 0.05,
  }),
  wing: Object.freeze({
    windows: list(26.3, 29),
    size: list(1.25, 1.02),
    lift: 2.04,
    shutter: Object.freeze({ x: 22, size: list(1.7, 1.85), level: 1.05, gap: 0.22 }),
    meters: Object.freeze({ xs: list(30.05, 30.75), size: list(0.64, 1.5, 0.2), lift: 1.2, color: 0xd9dbd8 }),
    door: Object.freeze({ x: 33.25, size: list(1.66, 2.05), level: 1.05, frame: 0.07 }),
    stair: Object.freeze({ xs: list(22, 33.25), wide: 2, rise: 0.175, tread: 0.3, deck: 0.7, cheek: 0.22, lip: 0.45, color: 0xe9ebec }),
    poster: Object.freeze({ x: 34.6, size: list(0.6, 0.85), lift: 2.2 }),
  }),
  pipe: Object.freeze({ x: 12.35, size: 0.1, color: 0x8d8a84 }),
  cladding: Object.freeze({ height: 3.26, proud: 0.04, color: 0x8d9493, seam: 0x5f6462, every: 1.7, seamWidth: 0.04, vents: list(-33.4, -26.2, -24.7, -22.6), vent: list(1.15, 0.5), ventLift: 0.75, ventColor: 0xe4e6e3 }),
  fence: Object.freeze({ from: -35.4, to: -21.4, z: 13.2, height: 1.05, every: 0.2, bar: 0.03, rail: 0.045, post: 0.06, postEvery: 2.4 }),
  banners: list(
    Object.freeze({ text: "活力飛揚・精彩花蓮", x: WING_MIDDLE, shift: 0.95, words: list(9, 1.16) }),
    Object.freeze({ text: "活力飛揚・精彩花蓮", x: -WING_MIDDLE, shift: 0.95, words: list(9, 1.16) }),
  ),
  bannerLook: Object.freeze({
    size: list(PANEL_WIDE - 0.1, 3.2),
    low: 3.32,
    proud: 0.07,
    stroke: 0.05,
    face: 0xdbe3ec,
    ink: 0x2b559e,
    lift: 1.62,
    layer: 0.006,
    shapes: list(
      Object.freeze({ color: 0xe6ebf0, points: list(list(0, 0.62), list(1, 0.3), list(1, 1), list(0, 1)) }),
      Object.freeze({ color: 0x7fa9d8, points: list(list(0.16, 0.1), list(0.42, 0.06), list(0.34, 0.13), list(0.2, 0.18)) }),
      Object.freeze({ color: 0xd3dade, points: list(list(0.72, 0), list(1, 0), list(1, 0.3), list(0.86, 0.18)) }),
      Object.freeze({ color: 0xc2473f, points: list(list(0, 0.08), list(0.035, 0.45), list(0, 0.86)) }),
      Object.freeze({ color: 0xe9c566, points: list(list(0.055, 0.3), list(0.1, 0.52), list(0.145, 0.3), list(0.1, 0.08)) }),
      Object.freeze({ color: 0xc2473f, points: list(list(0.9, 0.86), list(0.965, 0.9), list(0.935, 0.46)) }),
      Object.freeze({ color: 0xe8d391, points: list(list(0.968, 0.86), list(0.995, 0.7), list(0.945, 0.46)) }),
      Object.freeze({ color: 0x8fb2d8, points: list(list(0.975, 0.5), list(1, 0.62), list(1, 0.26)) }),
    ),
  }),
  planters: list(span(12.2, 20.6), Object.freeze({ from: 23.4, to: 31.8, scale: 1.05 }), span(-35.2, -22.6)),
  clumps: list(list(-6.9, -5.2, 4.9, 0.95), list(5.3, 8.6, 4.9, 0.95), list(36, 36.9, 1.2, 0.7)),
  planter: Object.freeze({ depth: 1, height: 0.22, rim: 0.1, shrubEvery: 1.05, shrubScale: 0.62, tints: list(0x6f8a45, 0x7f9350, 0x5c7a38) }),
});
