// 規則見 docs/技術規範.md 第 9 節第 189 條：行政大樓、行政二館專屬建模，只放數字。u、v 是館內座標（adminHallParts.js 的 placeOf），y 是實際公尺，t 是離牆面往外的距離。
const pair = (a, b) => Object.freeze([a, b]);
const list = (...items) => Object.freeze(items);
const f = (spec) => Object.freeze(spec);
const at = (count, first, every) => Object.freeze(Array.from({ length: count }, (_, index) => first + index * every));

// 見第 189 條「牆色」：背光的北面與受光面各一組，campusSkinConfig.js 認色後換底色與提亮。
export const ADMIN_COLORS = f({
  wall: 0xdcdad3, wallNorth: 0xe0ded7, pier: 0xd6d4cd, pierNorth: 0xe3e1da, reveal: 0xb9b6ae, sill: 0x8f8c86, soffit: 0xb3b0a8, fascia: 0xd9d7d1, fasciaNorth: 0xe5e3dc, coping: 0xa9abaa,
  frame: 0xe9e6dc, frameNorth: 0xf1eee4, roof: 0x9fb0bd, rib: 0x8799a7, deck: 0x8b8a86, riser: 0x2c2d2e, door: 0x4a2a20, doorGlass: 0x4c5558, lattice: 0xe7e4db, hole: 0x2f2d2a, pipe: 0x7f7d79, recess: 0x6f6d69, plinth: 0x9a968c, pale: 0xc7d6d6, step: 0xa09d96, canopy: 0xcfcdc6,
  glass: list(list(0x9db0ba, 0x8ba0ab, 0xb3c1c6), list(0x9fa6a8, 0x7d8a91, 0x59656c, 0xb5b7b3, 0x4a545a), list(0xb9c3c6, 0xa3b0b5, 0xcbd0ce)),
  wingGlass: list(list(0x8fa9ae, 0x9fb7ba), list(0x7f9ba1, 0x93adb1, 0x6f898f), list(0xa9bfc0, 0x97b0b3)),
});
export const ANNEX_COLORS = f({
  tile: 0x7d7065, tileNorth: 0x857a6f, mint: 0x9fc2a6, mintNorth: 0xa6c7ad, reveal: 0x5f564e, coping: 0xb4cdb9, frame: 0x8d918d, concrete: 0x8f8d86, concreteNorth: 0xa19f98, strip: 0xe8e6df, white: 0xe2e3df, hole: 0x24282a, dark: 0x1c1f20, doorFrame: 0x44574c, doorGlass: 0x59605e, roof: 0x8e8b85, cooler: 0xbdb9ae, fan: 0x4c4b48, bracket: 0x6b4a42, pot: 0xa8a49a, stone: 0xb0aea7, step: 0x95928b,
  glass: list(list(0x7f9391, 0x728584, 0x8c9c99), list(0x6b675f, 0x565450, 0x3f4241, 0x7d807d, 0x323637), list(0x4b504f, 0x64665f, 0x3e4443)),
});

// 見第 189 條「磚縫」。
const WASH = f({ size: pair(1.5, 1.2), joint: 0.006, grout: 0.93, tone: 0.015, offset: 0 });
const TILE = f({ size: pair(0.24, 0.07), joint: 0.004, grout: 0.8, tone: 0.07, offset: 0.5 });
const MINT_TILE = f({ size: pair(0.1, 0.1), joint: 0.003, grout: 0.88, tone: 0.03, offset: 0 });
const skin = (tones, base, tile, lift) => f({ tones: Object.freeze(tones), base, tile, lift });
const C = ADMIN_COLORS;
const X = ANNEX_COLORS;
export const ADMIN_SKINS = list(
  skin([C.wall, C.pier, C.fascia], 0xd2cab6, WASH, 0.9),
  skin([C.wallNorth, C.pierNorth, C.fasciaNorth], 0xdbd7cd, WASH, 1.75),
  f({ tones: list(C.frameNorth, C.lattice), lift: 1.7 }),
  skin([X.tile], 0x7a6750, TILE, 0.44),
  skin([X.tileNorth], 0x7c6e5e, TILE, 1.0),
  skin([X.mint], 0x9ebd85, MINT_TILE, 0.72),
  skin([X.mintNorth], 0x98b996, MINT_TILE, 1.1),
  f({ tones: list(X.white, X.concreteNorth), lift: 1.6 }),
);

const F1 = 3.6;
const BAY = 3.0;
const HALF = 30.8;
// 見第 189 條「開間」：由中線往兩側——中央量體半寬 6.25、6 個 3 公尺開間、3.5 公尺實牆、端開間。
const bays = (from, count) => at(count, from, BAY);
const RIGHT = bays(HALF + 6.25, 6);
const LEFT = bays(HALF - 6.25 - 6 * BAY, 6);
const holesOf = (starts) => Object.freeze(starts.map((start) => pair(start + 0.24, start + BAY - 0.2)));
const END_WEST = pair(0.35, 2.75);
const END_EAST = pair(58.85, 61.25);

export const ADMIN = f({
  name: "行政大樓",
  place: f({ origin: pair(-249.3, 250.4), tilt: 0.0241 }),
  size: pair(61.6, 19.8),
  storeys: 3,
  floor: F1,
  window: f({ y: pair(1.2, 3.4), cols: list(0, 0.25, 0.75, 1), rows: list(0, 0.25, 0.78, 1), depth: 0.26, bar: 0.09 }),
  sill: f({ drop: 0.09, out: 0.07 }),
  north: f({ holes: Object.freeze([END_WEST, ...holesOf(LEFT), ...holesOf(RIGHT), END_EAST]), piers: Object.freeze([...LEFT, LEFT[5] + BAY, ...RIGHT, RIGHT[5] + BAY, 3.05, 58.55]), pier: f({ width: 0.4, out: 0.3 }), pipes: list(LEFT[2] + 0.28, RIGHT[3] + 0.28) }),
  south: f({ holes: Object.freeze([END_WEST, ...holesOf(LEFT), ...holesOf(at(4, HALF - 6.25, 3.125)), ...holesOf(RIGHT), END_EAST]), piers: Object.freeze([...LEFT, ...at(5, HALF - 6.25, 3.125), ...RIGHT.slice(1), RIGHT[5] + BAY, 3.05, 58.55]) }),
  east: f({ holes: list(pair(0.55, 3.35)), pier: pair(3.55, 4.2), end: 8.6, pipe: 8.45, back: 1.2, slot: pair(8.75, 9.85) }),
  // 見第 189 條「西端」：A07（2023）西端中央大門、兩側小窗、兩角各一扇寬窗；樓上看不到，照一樓窗位重複（推測）。
  west: f({ holes: list(pair(0.8, 3.7), pair(7.0, 8.4), pair(11.5, 12.8), pair(16.2, 19.1)), door: pair(8.9, 11.0), head: 3.0, canopy: f({ span: pair(8.5, 11.4), y: pair(3.15, 3.35), out: 1.3 }), step: f({ span: pair(8.5, 11.4), out: 1.2, high: 0.15 }) }),
  eave: f({ y: pair(10.55, 11.8), out: 0.55, cap: 0.08 }),
  roof: f({ base: 11.75, ridge: 15.4, run: 9.9, inset: 0.5, ribs: 1.5 }),
  block: f({ span: pair(HALF - 6.25, HALF + 6.25), out: 1.5, back: 7, low: 3.95, top: 13.3, slits: list(pair(HALF - 5.45, HALF - 4.45), pair(HALF + 4.45, HALF + 5.45)), rows: list(pair(4.5, 7.0), pair(8.35, 10.6)), foot: f({ width: 0.55, deep: 1.5 }) }),
  bay: f({ centre: HALF, half: 2.95, bulge: 1.25, windows: 7, share: 0.78, low: 4.4, rows: list(pair(4.8, 7.0), pair(8.4, 10.7)), depth: 0.14, coping: 0.12 }),
  porch: f({ centre: HALF, columns: list(-6.6, -3.3, 3.3, 6.6), column: f({ width: 0.44, deep: 0.8, front: 6.35, base: 0.22 }), roof: f({ half: 7.05, out: 7.05, y: pair(3.95, 4.38), rim: 0.09, rimOut: 0.08, soffit: 0.35 }), deck: f({ half: 7.05, out: 6.75, high: 0.3, stepOut: 7.1, step: 0.15 }), inner: f({ at: list(-3.05, 3.05), width: 0.34, deep: 0.34, t: 1.1 }) }),
  gate: f({ half: 2.05, head: 3.1, leaves: 4, lattice: pair(2.15, 2.85), latticeY: pair(0.3, 3.2), cells: pair(4, 14), windows: pair(3.75, 6.0) }),
  // 見第 189 條「東側新建量體」：B69 反推（南北深度沒有照片，接到主樓南牆）。
  wing: f({
    u: pair(61.6, 66.2), v: pair(10.0, 19.8), top: 11.8, line: 0.12, lines: list(3.35, 6.6, 9.95), bar: 0.07, depth: 0.12,
    narrow: pair(0.45 + 1.9, 0.45 + 2.6), wide: pair(0.5, 2.15), rows: list(pair(3.75, 6.25), pair(6.95, 9.65)), low: pair(0.12, 3.1), door: pair(0.62, 1.8), doorHead: 3.0,
    east: f({ posts: list(0.15, 3.3, 6.5, 9.65), post: 0.26, out: 0.4, panes: 2 }),
  }),
});

const PITCH = 3.22;
const CENTRE = 21.03;
const EAST_BAYS = list(0, 4.5, 8.6, 11.07, ...at(6, 15.04, 3.97));
const WEST_BAYS = list(0, 4.5, 8.6, ...at(7, 8.6 + 3.757, 3.757));

export const ANNEX = f({
  name: "行政二館",
  place: f({ origin: pair(-172.8, 249.7), tilt: 0.0205 }),
  size: pair(39.1, 34.9),
  tail: f({ u: pair(11.2, 26.4), v: pair(34.6, 47.6) }),
  floors: list(0.98, 4.46, 8.12, 11.7),
  heads: list(3.1, 6.75, 10.35, 13.9),
  top: 15.1,
  coping: f({ y: pair(14.75, 15.15), out: 0.35 }),
  pier: f({ width: 0.38, out: 0.3, top: 14.75, side: 0.46 }),
  window: f({ cols: list(0, 0.25, 0.5, 0.75, 1), rows: list(0, 0.27, 0.7, 1), depth: 0.42, bar: 0.06, heavy: 0.13, plain: 0.05 }),
  north: f({
    west: list(0, PITCH, 2 * PITCH, 3 * PITCH, 4 * PITCH), east: list(CENTRE + 8.15, CENTRE + 8.15 + PITCH, CENTRE + 8.15 + 2 * PITCH, 39.1),
    beside: list(pair(12.88, 16.0), pair(26.06, 29.18)),
  }),
  eastBays: EAST_BAYS,
  westBays: WEST_BAYS,
  tailBays: f({ side: list(0, 4.33, 8.67, 13), south: list(0, 3.8, 7.6, 11.4, 15.2) }),
  south: f({ west: list(0, 3.73, 7.47, 11.2), east: list(26.4, 30.6, 34.9, 39.1) }),
  screen: f({ centre: CENTRE, half: 3.4, y: pair(3.95, 15.55), out: 0.75, border: pair(0.5, 0.42), cols: 7, rows: 11, strip: 0.26, lip: 0.14, deep: 0.16, holes: 3, hole: 0.074, arm: 0.03 }),
  porch: f({ centre: CENTRE, half: 5.3, y: pair(3.2, 3.92), out: 3.0, strip: f({ y: pair(3.1, 3.2), inset: 0.2 }), wall: 5.0, lattice: pair(1.7, 3.05), latticeY: pair(0.35, 3.0), cells: pair(4, 7), door: 1.2, deck: f({ out: 2.9, high: 0.3, stepOut: 3.25, step: 0.15 }), posts: f({ at: list(-5.05, 5.05), t: 2.7, size: 0.36, high: 1.75, base: pair(0.72, 0.38) }) }),
  // 見第 189 條「東面小門」：B62 第三開間是 2.47 公尺寬的樓梯間，一樓深色內凹門、灰色平板雨庇、二樓以上小窗。
  gate: f({ bay: 2, canopy: f({ span: pair(8.25, 11.45), y: pair(3.4, 3.85), out: 1.35 }), cheek: 0.3, deep: 0.9, slit: f({ low: 0.95, high: 2.25, inset: 0.35 }), step: f({ out: 0.7, high: 0.15 }) }),
  cooler: f({
    size: list(0.86, 0.62, 0.34), gap: 0.06, fan: 0.23, lift: -0.72,
    // 每筆：[離牆角的距離, 樓層（0＝二樓窗台下）]
    north: list(list(6.1, 0), list(7.2, 0), list(9.0, 0), list(10.4, 0), list(11.8, 0), list(13.6, 0), list(27.6, 0), list(28.6, 0), list(31.4, 0), list(34.0, 0), list(35.2, 0), list(37.4, 0), list(8.9, 1), list(5.6, 1)),
    east: list(list(12.3, 0), list(16.2, 0), list(17.3, 0), list(18.4, 0), list(20.6, 0), list(21.7, 0), list(28.2, 0), list(32.0, 0), list(12.0, 1), list(24.4, 1), list(29.8, 1)),
    west: list(list(5.6, 0), list(9.6, 0), list(13.4, 0), list(14.6, 0), list(18.0, 0), list(21.4, 0), list(25.8, 0), list(29.2, 0), list(33.4, 0), list(16.8, 1)),
  }),
});
