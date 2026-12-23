// 規則見 docs/技術規範.md 第 9 節第 193 條：科學與航太館專屬建模，只放數字。u 往東、v 往南（原點是西北角，館內座標），y 是實際公尺，t 是離牆面往外的距離。
const pair = (a, b) => Object.freeze([a, b]);
const list = (...items) => Object.freeze(items);
const f = (spec) => Object.freeze(spec);

// 見第 193 條「顏色」：受光的南、東、西面與背光的北面各一組，campusSkinConfig.js 認色後換底色與提亮。
export const SCI_COLORS = f({
  wall: 0x9c9fa1, column: 0xa1a4a6, sill: 0xa6a9ab, soffit: 0x6b6e71, reveal: 0x85888b, header: 0xb3b5b5, bare: 0xa3a6a8, bareWest: 0xa7a9ad, bareEast: 0xa0a2a4, joint: 0x7b7e81, jointEast: 0x36383a, tile: 0x8f918e, tileWall: 0x93959a,
  steel: 0x4b5157, steelLit: 0x5d646b, lining: 0x3c4146, tube: 0x565c61, louver: 0x14181b, louverGap: 0x15181a, mullion: 0x5f666b, hole: 0x23282c,
  sign: 0xd9dad6, signEdge: 0xcdcecb, signJoint: 0x9d9e9b, vent: 0x44494d, ventLip: 0x6d7276,
  brace: 0x9b9b95, beam: 0x8b8b86, infill: 0x565f60, infillLine: 0x24292a, guard: 0x34393b, deck: 0x5d6163, edge: 0x43484b, under: 0x303436, gallery: 0x1f2527, galleryPane: 0x2c3436, rail: 0x4a5053,
  tower: 0x394143, towerBar: 0x59615f, towerBand: 0x414947, canopy: 0x9dbdb4, frame: 0x3b4145, floor: 0x9a9b97, ribbonWall: 0xb7b9b6, bridge: 0x2d3336,
  south: list(list(0x59656d, 0x6d7a81, 0x47525a, 0x808b90), list(0x8d9290, 0xa7aaa5, 0x6f7678, 0x5b6469)),
  slit: list(0x3d474d, 0x525e65, 0x2f383d),
  dark: list(0x2b302d, 0x353b37, 0x262b29, 0x414842),
  sky: list(0x5c6f7a, 0x465760, 0x3a4850, 0x6d818b),
});

const skin = (tones, base, tile, lift) => f({ tones: Object.freeze(tones), base, tile, lift });
const FORM = f({ face: "form", size: pair(1.8, 1.2), joint: 0.008, grout: 0.9, tone: 0.02, offset: 0 });
const LONG_TILE = f({ size: pair(0.6, 0.1), joint: 0.008, grout: 0.8, tone: 0.03, offset: 0 });
const SQUARE_TILE = f({ size: pair(0.3, 0.3), joint: 0.014, grout: 0.7, tone: 0.04, offset: 0 });
const C = SCI_COLORS;
export const SCI_SKINS = list(
  skin([C.wall, C.column, C.sill, C.bare], 0xa09d93, FORM, 0.6),
  skin([C.bareWest], 0xa3a5aa, FORM, 1.35),
  skin([C.bareEast], 0x9a9a99, FORM, 0.3),
  skin([C.tileWall], 0x9a907c, SQUARE_TILE, 0.38),
  skin([C.sign, C.signEdge], 0xd2d1cb, LONG_TILE, 1.75),
  f({ tones: list(C.steelLit), lift: 0.42 }),
  f({ tones: list(C.header), lift: 0.7 }),
  f({ tones: list(C.brace, C.beam, C.infill, C.ribbonWall), lift: 1.6 }),
  f({ tones: list(...C.dark, C.deck, C.edge, C.towerBand), lift: 2.1 }),
  f({ tones: list(C.canopy), lift: 2.4 }),
);

const EACH = 3.6;
const NORTH_WEST = pair(-39.5, 285.7);
const SOUTH = 14.3;
const LONG = 62;
const levels = (count, first) => Object.freeze(Array.from({ length: count }, (_, index) => first + index * EACH));

export const SCI = f({
  name: "科學與航太館",
  place: f({ origin: NORTH_WEST, tilt: 0 }),
  size: pair(LONG, SOUTH),
  each: EACH,
  top: 37.9,
  coping: 0.14,
  // 見第 193 條「平面」：西北玻璃塔、中段往南退的內凹、字牆、東北門廳。
  tower: f({ u: pair(0, 10.5), v: pair(0.7, 6.4) }),
  notch: f({ u: pair(10.5, 31.5), v: 6.7 }),
  signWall: f({ u: pair(31.5, 49) }),
  lobby: f({ u: pair(49, LONG), v: 2.4 }),
  // 見第 193 條「南面」：一開間 8.22、柱寬 0.87、每層開口高 2.88，橫樑 0.72；開口底第一道 5.2。
  south: f({
    first: 9.3, bay: 8.22, bays: 6, column: 0.87, west: 1.5, end: 50.8,
    rows: levels(9, 5.2), open: 2.88, deep: 1.35, braces: list(1, 4),
    ground: f({ y: pair(0.5, 4.3), step: pair(4.45, 0.12) }),
    window: f({ low: 1.0, high: 2.2, back: 1.3, cols: list(0, 0.13, 0.25, 0.36, 0.5, 0.64, 0.75, 0.87, 1) }),
    parapet: f({ high: 0.95, out: -0.75 }),
    balcony: f({ half: 1.3, pier: 0.28, high: 1.02, out: pair(-0.75, -0.06), slats: 6 }),
    shelf: f({ y: 2.32, thick: 0.12, out: pair(-1.05, -0.45), hangers: list(0.32, 0.68), hanger: 0.1 }),
    chevron: f({ size: 0.36, out: -0.42, foot: 0.3, tip: 0.55, plate: pair(1.5, 0.42), lining: 0.12 }),
  }),
  // 見第 193 條「東南角」。
  corner: f({
    tile: pair(50.8, 56.2), fin: pair(56.2, 56.85), slot: pair(56.85, 60.8), block: pair(60.8, LONG), deep: 1.35,
    pinhole: f({ s: pair(54.0, 55.4), low: 1.3, high: 2.05 }),
    slab: f({ thick: 0.75, out: pair(-1.35, -0.35), rail: 1.0 }),
  }),
  joints: f({ every: EACH, first: 1.6, thick: 0.05, uprights: 4.6 }),
  gallery: f({ rows: levels(10, 0), slab: 0.42, out: 1.15, rail: 1.05, posts: 1.9, bar: 0.05, panes: 2.3, soffit: 0.12 }),
  chevron: f({ rows: levels(10, 0), beam: 0.55, out: 0.28, size: 0.34, foot: 0.62, tip: 0.72, plate: pair(1.5, 0.42), guard: f({ half: 1.45, high: 1.15 }), lines: 3 }),
  sign: f({
    name: 4.75,
    // 見第 193 條「字牆」：離東北角的距離與高度照維基照 r24 的像素換算。
    vents: list(pair(2.5, 3.2), pair(5.85, 6.8)), span: pair(10.9, 15.2), slats: 6,
    windows: f({ low: 7.9, high: 9.55, shade: f({ y: 9.0, out: 0.55, thick: 0.07 }) }),
    big: f({ span: pair(5.0, 8.9), y: pair(11.6, 14.0), cols: 6, rows: 4 }),
    every: EACH, crease: 9.2,
  }),
  lobbyFace: f({
    glass: pair(0.3, 7.3), cols: 9, rows: list(0, 0.36, 0.55, 0.78, 1), door: pair(0.42, 0.72),
    rows2: levels(8, 8.4), band: 1.15, sash: 2.35, shade: f({ at: 1.75, out: 0.7, thick: 0.08 }),
    canopy: f({ span: pair(1.0, 9.6), out: 3.0, y: pair(5.7, 6.9), ribs: 6, rib: 0.09 }),
    beam: f({ span: pair(0.4, 13.0), t: 2.35, y: pair(7.45, 7.75), posts: list(9.6, 12.8), post: 0.26 }),
    step: f({ high: 0.3, out: 1.5, low: 0.15, lowOut: 1.9 }),
  }),
  porchBox: f({ name: "科學與航太館門廊", u: pair(58.8, 61.9), v: pair(0.1, 2.35), high: 7.45, cols: 3, rows: 8 }),
  towerFace: f({ band: 0.5, bars: list(0.34, 0.67), upright: 2.85, canopy: f({ v: pair(-1.5, 4.6), y: list(4.9, 5.6, 6.3, 7.0), out: 2.3, thick: 0.07, deep: 0.35 }) }),
  // 見第 193 條「空橋」。
  bridge: f({ x: pair(LONG, 68.5), v: pair(3.4, 5.6), y: pair(5.6, 8.9), slab: 0.35, panes: 3 }),
});
