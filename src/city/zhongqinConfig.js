// 規則見 docs/技術規範.md 第 9 節第 187 條（忠勤樓本體、廣場、北側小館專屬建模）：只放數字。x、z 是遊戲座標（往東、往南），y 是實際公尺。
const pair = (a, b) => Object.freeze([a, b]);
const list = (...items) => Object.freeze(items);
const f = (spec) => Object.freeze(spec);

export const ZQ_COLORS = f({
  wall: 0xd2d4d6, warm: 0xd9d6d0, joint: 0xa3a5a6, reveal: 0xa9abad, soffit: 0x9b9a96, under: 0xb08a63, coping: 0x9fa1a2, roof: 0x8f8f8b, stain: 0xb9b6ad, conduit: 0xc3ab74,
  pale: list(0xaeb9be, 0x9da9af, 0xbdc6c9, 0x8c999f, 0xa6b1b6), dark: list(0x3d464c, 0x4a545a, 0x59646b, 0x353d42), shop: list(0x57665f, 0x6d6a55, 0x47524f, 0x7a7560), deep: 0x33383b,
  frame: 0xe0e3e4, cooler: 0xd5d5cf, fan: 0x4b4d4e, corbel: 0xbdbebd, column: 0xe2e3e2, slab: 0xd9dad8, step: 0xb4b1ab, brick: 0x7d4a3e, rail: 0xb7bbbd,
  hallGlass: list(0x1d2629, 0x232d30, 0x182022, 0x2a3639), hallFrame: 0x20272a, hallTeal: 0x35504f, hallWood: 0x2b2a28, hallRoof: 0x3a3f42, disc: 0xb7c6cd, plinth: 0x8e8f8c,
  court: 0x6a7071, courtTop: 0x7f8485, gate: 0x474c46, soil: 0x4b4136, tank: 0xc3c7c9,
  pole: 0x23211f, lampCup: 0x4a4744, flag: 0x1c1650,
});

const row = (top, high) => pair(top - high, top);
const TOPS = list(5.05, 8.95, 12.9, 16.85, 20.75, 24.6, 28.45, 32.3);
export const ZQ_ROWS = f({ wide: Object.freeze(TOPS.slice(1, 6).map((top) => row(top, 2.35))), tall: Object.freeze(TOPS.slice(6).map((top) => row(top, 2.6))), ground: row(TOPS[0], 2.2), tops: TOPS });

export const ZQ = f({
  near: pair(-228, 205.4),
  roof: 34.9,
  reveal: 0.32,
  // 西棟：四開間；x 是外牆面。
  west: f({
    x: pair(-257.8, -240), z: pair(168.7, 188.7), bays: list(pair(169.8, 173.5), pair(174.4, 178.1), pair(179.0, 182.9), pair(183.7, 187.5)),
    split: f({ gap: 0.55, count: 2 }), conduits: list(6.55, 22.05),
    north: f({ slits: pair(-251.4, -249.8) }),
  }),
  slab: f({ x: pair(-240, -217.8), z: pair(177.5, 188.7), bays: list(pair(-238.6, -234.4), pair(-233.2, -229), pair(-227.8, -223.6), pair(-222.4, -218.6)) }),
  // 北面圓弧：外框折線（政府建物圖資，授權見 footprintConfig.js）。
  arc: f({ line: list(pair(-240.2, 167.9), pair(-236.8, 166.7), pair(-233.4, 165.9), pair(-228.5, 165.3), pair(-223.9, 165.7), pair(-220.1, 166.5), pair(-217.8, 167.4)), top: 28.6, base: 4.4, depth: 0.35, back: 170.6 }),
  east: f({
    x: pair(-217.8, -199.8), z: pair(167.2, 189.0), bays: list(pair(-217.0, -212.2), pair(-211.3, -206.8)), panel: pair(-206.0, -203.8), single: pair(-202.8, -200.6),
  }),
  annex: f({ x: pair(-199.8, -193.9), z: pair(167.2, 183.0), roof: 9.9, north: pair(-196.9, -195.1), bays: list(pair(168.6, 172.0), pair(172.8, 176.2), pair(177.4, 181.8)), rows: list(row(4.9, 2.7), row(8.7, 2.2)), brick: f({ x: pair(-195.4, -195.0), z: pair(183.0, 189.2), top: 3.4 }) }),
  // 西側樓梯塔與兩座高塔。
  stair: f({
    outer: f({ x: pair(-257.2, -251.7), z: pair(190.8, 195.4) }),
    proud: f({ x: pair(-258.2, -251.7), z: pair(195.4, 199.7) }),
    cap: f({ x: pair(-258.6, -251.4), z: pair(195.0, 200.0), y: pair(34.9, 37.2) }),
    link: f({ x: pair(-254.5, -251.7), z: pair(188.7, 190.8), windows: pair(-254.0, -252.2), balcony: 19.5 }),
    westSlit: pair(194.1, 194.8), northSlit: pair(-257.7, -256.9), southSlit: pair(-257.9, -257.0),
    slitTops: list(7.3, 11.2, 15.1, 19.0, 22.9, 26.7, 30.4), slitHigh: 2.1, eye: f({ z: pair(196.9, 198.4), y: pair(32.1, 34.4) }),
  }),
  towerWest: f({ x: pair(-251.7, -245.7), z: pair(188.7, 199.7), roof: 37.2, house: f({ x: pair(-251.5, -246.0), z: pair(191.5, 199.65), top: 40.6 }) }),
  towerEast: f({ x: pair(-211.9, -197.4), z: pair(189.0, 198.3), roof: 37.2, house: f({ x: pair(-211.6, -204.0), z: pair(190.0, 198.25), top: 40.6 }), bays: list(pair(-210.9, -208.4), pair(-207.4, -205.9), pair(-205.0, -203.4)) }),
  // 南端兩座七層角塔：u 從外側往內量，dir 是往內的方向。
  corners: list(
    f({ from: -256.3, dir: 1, z: pair(199.7, 207.1), open: true }),
    f({ from: -202.3, dir: -1, z: pair(198.3, 205.6), open: false }),
  ),
  corner: f({
    bay: pair(0, 4.0), inner: pair(4.0, 9.9), low: 27.7, high: 31.0, soffit: 5.75, slab: 0.35,
    opening: pair(0.55, 3.75), windowTop: 24.9, windowHigh: 1.9, balconyTops: list(21.0, 17.1, 13.2, 9.3), balconyHigh: 2.1, guard: 1.0, deep: 1.3,
    slot: f({ u: pair(4.7, 5.7), y: pair(26.4, 28.5) }), slim: f({ u: pair(6.7, 7.2), y: pair(25.0, 27.3) }), pier: pair(7.35, 7.6),
    side: f({ u: pair(7.8, 9.5), tops: list(27.3, 23.4, 19.5, 15.6, 11.7, 7.8), high: 2.1 }),
    band: f({ s: pair(0.45, 6.4), y: pair(24.3, 26.3) }), notches: f({ s: pair(5.5, 6.45), tops: list(21.9, 17.9), high: 2.0 }), slits: f({ s: pair(0.08, 0.68), tops: list(17.8, 14.1, 10.0), high: 2.0 }),
    tank: f({ u: pair(4.6, 7.2), s: pair(1.5, 6.4), y: pair(31.0, 32.6) }), column: 0.75,
  }),
  front: f({ x: pair(-246.4, -211.9), z: pair(183.0, 205.4), roof: 25.4, every: 4.31, pier: 0.5, reveal: 1.0, rows: list(row(7.9, 2.4), row(11.8, 2.4), row(15.7, 2.4), row(19.6, 2.4), row(22.7, 1.9)), lobby: pair(1.3, 4.9) }),
  portico: f({ columns: list(-233.0, -231.2, -227.4, -223.3, -219.3, -217.4, -212.8, -209.2), half: 0.3, z: 208.7, beam: pair(6.1, 6.6), roof: pair(10.2, 11.0), x: pair(-234.2, -208.4), front: 209.3 }),
  terrace: f({ x: pair(-257.4, -208.2), back: 199.7, front: 209.5, height: 1.2, steps: f({ count: 8, rise: 0.15, run: 0.3, x: pair(-256.6, -209.0) }), rails: list(-256.4, -240.6, -224.8, -209.2) }),
});

export const ZQ_HALL = f({
  x: pair(-233.4, -225.5), z: pair(149.3, 163.9), sill: 0.4, eave: pair(10.3, 9.0), back: 7.0, over: 0.7, thick: 0.24, mullion: 2.43, bar: 0.1, mid: 4.5,
  disc: f({ z: 160.2, y: 4.65, radius: 3.45, hole: 0.82, sides: 28, out: 0.16 }), teal: pair(149.7, 155.4), tealY: pair(0.6, 4.3),
  lattice: f({ x: pair(-228.2, -226.9), ys: list(pair(6.4, 7.6), pair(2.2, 3.4)) }), fins: f({ x: pair(-232.6, -229.4), y: pair(3.0, 6.6), count: 9 }), plinth: f({ out: 0.9, height: 0.38, step: 0.5 }),
});

export const ZQ_COURT = f({
  ramp: f({ x: pair(-210.1, -205.9), z: pair(149.6, 161.4), wall: 0.28, top: pair(1.15, 1.0) }),
  gate: f({ y: pair(0, 2.3), post: 0.5, top: 3.0, coolers: list(-209.2, -207.9, -206.8) }),
  moat: f({ z: 157.4, x: pair(-205.6, -193.8), top: 1.2, thick: 0.28 }),
  curb: f({ height: 0.32, width: 0.45, line: list(pair(-205.4, 150.2), pair(-203.2, 150.0), pair(-199.8, 151.4), pair(-196.2, 154.0), pair(-193.8, 157.0)) }),
});

export const ZQ_POLES = f({ height: 3.9, radius: 0.09, cup: f({ low: 0.06, high: 0.34, rise: 0.32 }), sides: 8, flag: f({ width: 0.85, drop: 1.75, top: 3.55, gap: 0.12 }), at: list(f({ at: pair(-210.4, 234.9), yaw: 0.35 }), f({ at: pair(-206.6, 225.4), yaw: 0.2 }), f({ at: pair(-222.6, 224.8), yaw: 0.3 }), f({ at: pair(-190.4, 234.8), yaw: 0.35 })) });
