// 規則見 docs/技術規範.md 第 9 節第 191 條：人文社會館、電子通訊館與兩棟之間的玻璃連接棟，只放數字。u、v 是館內座標（adminHallParts.js 的 placeOf），y 是實際公尺，t 是離牆面往外的距離。
const pair = (a, b) => Object.freeze([a, b]);
const list = (...items) => Object.freeze(items);
const f = (spec) => Object.freeze(spec);

// 見第 191 條「牆色」：背光（北、西）與受光（東、南）各一組，campusSkinConfig.js 認色後換底色、磚縫與提亮。
export const TWIN_COLORS = f({
  white: 0xdedcd7, whiteNorth: 0xe2e0db, brick: 0x8c4a40, brickNorth: 0x93504a, band: 0xb0644c, bandNorth: 0xb86a72, line: 0xe9e5dd, lineNorth: 0xece8e1,
  eave: 0xd4d5d4, eaveNorth: 0xd7d5cf, soffit: 0x9b9994, roof: 0x8d8b86, frame: 0xe6e3da, frameNorth: 0xefece3, plinth: 0x6f3733, plinthNorth: 0x773c39,
  post: 0xdfe0de, dark: 0x26292b, cooler: 0xc9c8c2, fan: 0x47494a, panel: 0xdad8d0, slab: 0xb3aeab, step: 0xb5a9a8, rail: 0xb9bdbf, tile: 0x9a3f38, yellow: 0xd9a52c,
  mullion: 0xcfd6d6, canopy: 0xb9c9c3, canopyUnder: 0xa6b8b1, rib: 0x4a5254, shelf: 0xc6cbca,
  glass: list(list(0x6d7a80, 0x59656b, 0x87949a, 0xb9b9b2, 0x4a5459), list(0x7f8b90, 0x68757b, 0x97a2a6, 0x59646a)),
  green: list(list(0x3f6660, 0x4b756d, 0x345550, 0x5b8279), list(0x2f4a48, 0x3a5754, 0x456560)),
  small: list(0x5f8580, 0x4f7570, 0x6f9490),
  vision: list(0x6f8fb4, 0x7d9cbd, 0x5f7fa4, 0x86a4bf),
  spandrel: list(0x93b7ae, 0xa1c2b9, 0x88ada4),
  door: list(0x59656a, 0x7a8486, 0x9aa09c, 0x4b5659),
});
const C = TWIN_COLORS;
// 見第 191 條「玻璃」：不套牆面顆粒的平滑面。
export const TWIN_GLASS = Object.freeze([...new Set([...C.glass.flat(), ...C.green.flat(), ...C.small, ...C.vision, ...C.spandrel, ...C.door, C.canopy, C.canopyUnder, C.dark])]);
const TILE = f({ size: pair(0.24, 0.07), joint: 0.004, grout: 0.84, tone: 0.05, offset: 0.5 });
const MOSAIC = f({ size: pair(0.11, 0.11), joint: 0.003, grout: 0.92, tone: 0.025, offset: 0 });
const skin = (tones, base, tile, lift) => f({ tones: Object.freeze(tones), base, tile, lift });
export const TWIN_SKINS = list(
  skin([C.white], 0xd8cfba, MOSAIC, 0.92),
  skin([C.whiteNorth], 0xdddad4, MOSAIC, 1.8),
  skin([C.brick, C.plinth], 0x764638, TILE, 0.52),
  skin([C.brickNorth, C.plinthNorth], 0x7d4a47, TILE, 1.3),
  skin([C.band], 0xa5694a, TILE, 0.76),
  skin([C.bandNorth], 0x94606a, TILE, 1.35),
  f({ tones: list(C.eaveNorth, C.frameNorth, C.lineNorth), lift: 1.7 }),
);

// 見第 191 條「樓高」：每層 3.45，四扇窗列的窗台與窗頂相對樓層；raise 是室內地坪比廣場高出的量（真實地形北低東高，遊戲地面是平的）。
export const TWIN = f({
  storey: 3.45, raise: 0.4, sill: 0.85, head: 2.6, lines: list(0.72, 1.55, 2.68), line: 0.07,
  eave: f({ out: 0.9, high: 1.25, gap: 0.1 }),
  window: f({ depth: 0.2, panes: 4, bar: 0.06, bay: 0.2, thick: 0.2, transom: 0.68 }),
  cooler: f({ size: list(0.85, 0.6, 0.34), gap: 0.05, fan: 0.22, drop: 0.5 }),
  slot: f({ wide: 0.95, y: pair(1.55, 2.62), depth: 0.15 }),
  balcony: f({ span: pair(5.9, 9.6), out: 1.3, y: pair(2.7, 4.5), groove: 0.9, door: pair(6.4, 8.6), pole: 0.09, count: 4 }),
  stairWindow: pair(9.9, 12.8),
  smallWindow: pair(3.2, 5.6),
  brickTop: f({ share: 0.3 }),
});

export const COMMS = f({
  name: "電子通訊館",
  place: f({ origin: pair(39.9, 113.1), tilt: 0.0346 }),
  size: pair(49.13, 20.3),
  storeys: 5,
  back: 15.4,
  blocks: f({ west: pair(0, 11.1), east: pair(38.3, 49.13) }),
  north: f({ from: 3.9, bay: 4.46, bays: 10, red: pair(3, 10), redRows: 3 }),
  south: f({ from: 11.1, bay: 4.533, bays: 6, bandRows: 2 }),
  brickRows: 3,
  slots: list(0.35, 3.8, 5.8, 9.4),
  end: "east",
  // 每筆：[窗列（0 是一樓）, 開間]
  coolers: list(...[0, 1, 2, 4, 6, 7, 9].map((bay) => pair(3, bay)), ...[0, 1, 2, 5, 8].map((bay) => pair(2, bay)), ...[0, 1, 3, 4, 7].map((bay) => pair(4, bay)), ...[0, 2, 5, 6].map((bay) => pair(1, bay))),
  roofBox: f({ u: pair(38.6, 48.9), v: pair(9.4, 19.9), high: 1.55 }),
});

export const HUMANITIES = f({
  name: "人文社會館",
  place: f({ origin: pair(-14.6, 113), tilt: 0.02664 }),
  size: pair(46.6, 20.2),
  storeys: 4,
  back: 15.8,
  blocks: f({ west: pair(0, 11), east: pair(37.4, 49.4) }),
  north: f({ from: 0.9, bay: 4.6, bays: 9, red: pair(0, 6), redRows: 2 }),
  south: f({ from: 11, bay: 4.4, bays: 6, bandRows: 2 }),
  brickRows: 2,
  slots: list(0.6, 3.6, 6.4, 9.4),
  end: "west",
  coolers: list(...[1, 4, 6, 7].map((bay) => pair(0, bay)), ...[0, 2, 3, 5, 8].map((bay) => pair(1, bay)), ...[1, 3, 4, 6, 7].map((bay) => pair(2, bay)), ...[0, 2, 5, 8].map((bay) => pair(3, bay))),
  roofBox: f({ u: pair(24, 37), v: pair(4.5, 9), high: 2.2 }),
  // 見第 191 條「人文南面玻璃量體」。
  glassBlock: f({ bays: 3, pier: 0.5, rows: list(pair(0.9, 3.35), pair(4.25, 6.75), pair(7.65, 10.1)), top: 10.85, coping: 0.12, depth: 0.28, cols: list(0, 0.25, 0.75, 1), split: list(0, 0.36, 0.72, 1), bar: 0.08, shelf: 0.16 }),
});

// 見第 191 條「南面白色鋼架」：立在內凹牆前、跟兩端量體齊平。
export const TWIN_FRAME = f({ size: 0.24, beam: pair(6.75, 7.05), inset: 0.2 });

// 見第 191 條「連接棟與入口」（人文館內座標）。
export const TWIN_LINK = f({
  u: pair(46.6, 54.45), v: pair(3.75, 17.65), top: 15.0,
  tower: f({ y: pair(4.6, 15.6), cols: 6, rows: 10, bar: 0.07 }),
  transom: pair(3.65, 4.6),
  floor: 1.2,
  door: f({ span: pair(47.55, 53.35), head: 3.5, leaves: 6, bar: 0.12, depth: 0.25 }),
  cheek: f({ wide: 0.55, reach: 2.6 }),
  deck: f({ u: pair(46.65, 55.15), front: -0.37 }),
  steps: f({ u: pair(46.9, 54.6), count: 8, rise: 0.15, run: 0.3 }),
  canopy: f({ centre: 50.7, half: 5.7, front: -2.3, back: 3.7, ridge: pair(6.05, 4.95), side: pair(5.0, 4.05), cols: 4, rows: 4, rib: 0.09, edge: 0.1 }),
  portal: f({ u: pair(49.6, 54.2), y: pair(0, 4.3), frame: 0.35, out: 0.5 }),
});

// 見第 191 條「坡道」（電通館內座標）：沿電通北牆往東下，1:12。
export const TWIN_RAMP = f({ u: pair(0.6, 15.0), v: pair(-1.8, -0.18), edge: 0.35, high: 1.2, rail: f({ high: 0.9, bars: list(0.9, 0.65, 0.4, 0.18), bar: 0.045, every: 1.55 }) });
