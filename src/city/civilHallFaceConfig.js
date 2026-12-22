// 規則見 docs/技術規範.md 第 9 節第 178 條「第二輪」（土木水利館本體）：只放數字。x、z 是遊戲座標（往東、往南），y 是實際公尺。
const pair = (a, b) => Object.freeze([a, b]);
const list = (...items) => Object.freeze(items);
const f = (spec) => Object.freeze(spec);

export const CIVIL_COLORS = f({
  column: 0xe3dfd8, band: 0xdcc8ab, lintel: 0x74685a, box: 0xc5ac92, fascia: 0x9f9484, fasciaLine: 0x7d7364, soffit: 0x6f675c, mullion: 0xe9e6df,
  tower: 0xe6e5e2, towerCap: 0xb9b6b0, granite: 0x7a4538, porch: 0xd8ccc6, porchLine: 0xa3958f, annex: 0xc4c5c2, annexLine: 0x9d9e9b, pale: 0xd9d2b8, stone: 0x9b9995, paving: 0x84827f, wall: 0xc9c7c3, pipe: 0xe2e3e2,
  frame: 0xc6c7c3, roof: 0x8f8d86, slot: 0x2f3337, slotBar: 0x6a6d6e, cooler: 0xe0dfd8, grille: 0x4a4d50, door: 0x4a2c22, slat: 0x6e4030, slatPost: 0x4a2a1d, soil: 0x4c4a2e, board: 0x9c3a24, rail: 0x8c8f90,
  glass: list(0x7f8c85, 0x98a49b, 0x68736f, 0x8b9c84, 0xa9b1a9, 0x737f80), shade: list(0x4a5153, 0x5d6668, 0x8b9596, 0x555c5e), top: list(0x8a9396, 0xa4abad, 0x737b7e, 0xb7bcbc), hall: list(0x8f9464, 0x6d7450, 0x4a4f3c),
});

// 見第 178 條「第二輪：北面提亮」：北面終年背光，同一種材料分「背光色」與「受光色」兩個頂點色（藍色分量差 SUN_STEP），只有背光色乘 lift。
export const CIVIL_SUN_STEP = 3;
const LIFTED = list("column", "band", "lintel", "box", "fascia", "fasciaLine", "soffit", "mullion", "porch", "porchLine", "annex", "annexLine", "pale", "stone", "pipe", "cooler", "slat", "granite", "paving", "roof", "wall");
export const CIVIL_LIFTS = list(
  f({ tones: Object.freeze(LIFTED.map((name) => CIVIL_COLORS[name])), lift: 2.1 }),
  f({ tones: list(CIVIL_COLORS.tower, CIVIL_COLORS.towerCap), lift: 2.7 }),
);

export const CIVIL_FACES = f({
  near: pair(-237.6, -26.1),
  storeys: list(
    f({ glass: pair(1.1, 2.95), lintel: pair(2.95, 3.6), band: pair(3.6, 4.35) }),
    f({ glass: pair(4.35, 6.15), lintel: pair(6.15, 6.7), band: pair(6.7, 7.65) }),
    f({ glass: pair(7.65, 9.5), lintel: pair(9.5, 10.05), band: pair(10.05, 10.85) }),
    f({ glass: pair(10.85, 13.25) }),
  ),
  sill: pair(0.55, 1.1),
  foot: pair(0, 0.55),
  top: f({ spandrel: pair(13.25, 14.9), glass: pair(14.9, 16.9), fascia: pair(16.55, 18.15), out: 0.6, inner: 0.42, lines: list(17.0, 17.45, 17.85), line: 0.04, pitch: 0.87, mullion: 0.13, pier: 0.36 }),
  depth: f({ glass: -0.3, band: 0, lintel: -0.14, column: 0.3 }),
  column: 0.75,
  window: f({ pitch: 1.12, bar: 0.06, transom: 0.52 }),
  roof: f({ x: pair(-258.9, -204.0), y: 18.15 }),
  faces: f({
    wing: f({ axis: "z", at: -28.6, sign: -1, span: pair(-217.7, -206.2), columns: list(-206.58, -211.15, -215.3), eave: 0.95, side: pair(0, 2.2) }),
    main: f({ axis: "z", at: -26.5, sign: -1, pitch: 1.5, span: pair(-258.8, -221.9), columns: list(-226.0, -231.2, -236.4, -241.6, -246.8, -252.0, -257.2), eave: 1.0, side: pair(0, 0) }),
    east: f({ axis: "x", at: -206.2, sign: 1, pitch: 2.4, topPitch: 1.35, span: pair(-28.6, -1.3), columns: list(-28.2, -23.0, -17.7, -12.4, -7.1, -1.7), eave: 2.2, side: pair(0.95, 0.6), over: f({ from: -25.6, out: 1.4 }) }),
    south: f({ axis: "z", at: -1.3, sign: 1, pitch: 2.4, topPitch: 1.35, span: pair(-243.7, -206.2), columns: list(-206.58, -211.9, -217.2, -222.5, -227.8, -233.1, -238.4, -243.3), eave: 0.9, side: pair(0, 0) }),
    southWest: f({ plain: true, axis: "z", at: 0.05, sign: 1, pitch: 2.4, topPitch: 1.35, span: pair(-258.8, -252.7), columns: list(-258.4, -253.1), eave: 0.6, side: pair(0, 0) }),
    southBlock: f({ axis: "z", at: 6.45, sign: 1, pitch: 2.4, topPitch: 1.35, span: pair(-253.0, -243.4), columns: list(-252.6, -248.2, -243.8), eave: 0.6, side: pair(0, 0) }),
    southEast: f({ plain: true, axis: "x", at: -243.4, sign: 1, pitch: 2.4, topPitch: 1.35, span: pair(-1.3, 6.45), columns: list(6.05), eave: 0.6, side: pair(0, 0) }),
    southSide: f({ plain: true, axis: "x", at: -253.0, sign: -1, pitch: 2.4, topPitch: 1.35, span: pair(0.05, 6.45), columns: list(6.05), eave: 0.6, side: pair(0, 0) }),
    west: f({ plain: true, axis: "x", at: -259.6, sign: -1, pitch: 3.2, topPitch: 2.0, span: pair(-26.5, 0.05), columns: list(-26.1, -19.6, -13.1, -6.6, -0.3), eave: 0.4, side: pair(0, 0) }),
  }),
  cores: list(
    f({ x: pair(-217.7, -206.5), z: pair(-28.3, -1.6) }),
    f({ x: pair(-259.3, -217.6), z: pair(-26.2, -1.6) }),
    f({ x: pair(-259.3, -243.7), z: pair(-2, -0.25) }),
    f({ x: pair(-252.7, -243.7), z: pair(-1, 6.15) }),
  ),
  coolers: f({
    size: list(0.85, 0.56, 0.5),
    wing: list(pair(-210.3, 6.95), pair(-214.6, 6.8), pair(-210.4, 3.75), pair(-212.3, 3.85), pair(-214.7, 3.8)),
    main: list(pair(-229.8, 3.8), pair(-234.9, 10.1), pair(-239.9, 10.1), pair(-243.2, 10.1), pair(-248.9, 10.1), pair(-255.0, 10.1), pair(-255.6, 3.8)),
  }),
});

// 第三面「外掛的灰白量體」：B19 三樓那一段（x −236.4～−226.8）、A26 二三樓那一段（x −253～−244）。
export const CIVIL_ANNEX = list(
  f({ x: pair(-236.7, -226.4), y: pair(6.65, 10.0), out: 0.85, rows: list(pair(8.0, 9.75)), windows: 11 }),
  f({ x: pair(-253.0, -243.9), y: pair(3.3, 10.0), out: 0.9, rows: list(pair(4.85, 6.35), pair(8.1, 9.7)), windows: 9 }),
);
export const CIVIL_ANNEX_WINDOW = f({ share: 0.62, transom: 0.5, joints: 2.3 });

export const CIVIL_TOWER = f({
  centre: -219.8,
  back: -28.3,
  front: -31.0,
  fin: f({ outerBack: 2.2, outerFront: 1.5, innerFront: 1.2, innerBack: 1.0, low: 18.6, high: 20.74 }),
  recess: f({ z: -30.15, half: 1.1, y: pair(0, 19.85) }),
  pier: f({ half: 0.5, z: -30.55, y: pair(2.05, 19.85) }),
  cap: f({ y: pair(19.3, 19.85), z: -30.3 }),
  slot: f({ from: 0.5, to: 1.08, y: pair(2.05, 19.3), rows: 16, bar: 0.07 }),
  base: f({ half: 1.15, z: -30.62, y: pair(0, 2.05) }),
  body: f({ x: pair(-222.0, -217.6), z: pair(-28.3, -24.4), top: 18.75 }),
  name: f({ lift: 12.2 }),
});

export const CIVIL_PORCH = f({
  slab: f({ x: pair(-216.9, -210.75), y: pair(2.92, 3.72), z: pair(-30.3, -28.6) }),
  joint: 0.72,
  column: f({ x: pair(-211.4, -210.9), z: pair(-29.0, -28.55), y: pair(0.9, 2.92) }),
  door: f({ x: pair(-214.2, -213.0), y: pair(0.9, 2.7) }),
  hall: pair(-216.6, -211.4),
  board: f({ x: pair(-212.9, -212.3), y: pair(1.5, 2.6) }),
});

export const CIVIL_TERRACE = f({
  height: 0.9,
  floor: f({ x: pair(-217.7, -205.9), z: pair(-31.4, -28.4) }),
  wing: f({ x: pair(-210.2, -205.9), z: pair(-33.2, -31.4) }),
  steps: f({ x: pair(-215.3, -210.2), z: pair(-33.2, -31.4), count: 6 }),
  cheek: f({ x: pair(-215.55, -215.3), z: pair(-33.2, -31.4), top: 1.05 }),
  pillar: f({ x: pair(-210.45, -209.85), z: pair(-33.75, -33.15), top: 2.0, cap: 0.08 }),
  rail: f({ low: 1.15, high: 1.45, bar: 0.05, post: 0.05, every: 1.4 }),
});

export const CIVIL_PIPES = f({
  uprights: list(-253.35, -253.7, -254.05, -242.9),
  size: 0.16, out: 0.95, y: pair(3.0, 16.4),
  slope: f({ from: list(-253.6, 7.2, -27.75), to: list(-243.6, 5.9, -27.75), size: 0.3 }),
  tall: f({ x: -241.2, y: pair(0, 18.0), size: 0.34, out: 1.1 }),
});
