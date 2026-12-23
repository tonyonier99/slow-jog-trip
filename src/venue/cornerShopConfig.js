// 西門北側街角的兩棟老公寓與一樓店面。尺寸由 A01、A02、A04 反推，見 docs/技術規範.md 第 9 節第 225 條「北側街角」。
const at = (x, z) => Object.freeze([x, z]);
const span = (from, to) => Object.freeze([from, to]);
const list = (...items) => Object.freeze(items.map((item) => (typeof item === "object" ? Object.freeze(item) : item)));
const spec = (fields) => Object.freeze(fields);
const look = (tint, roughness, extra = {}) => spec({ tint, roughness, metalness: 0, weather: null, ...extra });
const matt = (tint) => look(tint, 0.85);

export const CORNER_LOOK = spec({
  cornerTile: look(0x92794a, 0.75, { texture: "tw_small_tile", meters: 0.8, gain: 1.35, weather: "masonry" }),
  cornerTin: look(0x7a2224, 0.6, { texture: "corrugated_iron", meters: 1.9, gain: 2.2 }),
  cornerPlaster: look(0xd9a8a0, 0.9, { texture: "white_stucco_02", meters: 2.6, gain: 1.15, weather: "masonry" }),
  ...Object.fromEntries(Object.entries({
    cornerAlu: 0xc3c6c6, cornerPale: 0xd7d5cc, cornerGrey: 0x8d9092, cornerDark: 0x26282b, cornerIron: 0x33363a, cornerBlack: 0x141517,
    cornerDim: 0x3a332c, cornerNight: 0x2a2521, cornerFloor: 0x6d675e, cornerSoffit: 0x5b554c, cornerBrown: 0x4c3a2b, cornerLedge: 0x6b665b,
    cornerOrange: 0xd8772f, cornerBlue: 0x2f6fd0, cornerRed: 0xcf3339, cornerSteel: 0x9a9da0, cornerWhite: 0xe8e6df, cornerColumn: 0xb9c2b2,
    cornerWood: 0x9a6a3c, cornerTeal: 0x1f6473, cornerCone: 0xe2492c, cornerNavy: 0x27408c, cornerCream: 0xd9d0b8, cornerYellow: 0xd9b13a, cornerGoods: 0xa98a5a, cornerGoods2: 0x7c8f6a, cornerGoods3: 0xb06a4a, cornerPurpleDark: 0x3c2b58, cornerTarp: 0x9a3a40, cornerNet: 0x3f7d66,
  }).map(([key, tint]) => [key, matt(tint)])),
});

export const CORNER_GLASS = spec({ tint: 0x8fa0a6, roughness: 0.2, metalness: 0 });
export const CORNER_GLASS_LOW = spec({ color: 0x46545b, roughness: 0.85, metalness: 0 });
// 貼地、窗裡、招牌面不投影。
export const CORNER_SHADELESS = list("cornerSign", "cornerGlass", "cornerFloor", "cornerDim", "cornerNight");

const WEST_X = -299.2;
const JOIN = 6.5;
const BEND = 11.6;
export const CORNER_RING = spec({ west: at(WEST_X, 221), bend: at(WEST_X + BEND, 221), east: at(-283.6, 217.9), north: at(-284.1, 202.4), back: at(-299.6, 203) });

export const CORNER_BODY = spec({
  roof: 17.9, parapet: 18.5, low: 4.42, join: JOIN, bend: BEND,
  cornice: spec({ out: 0.75, thick: 0.28, y: 17.75 }),
  // 兩棟交界那條凹縫。
  gap: spec({ width: 0.12, out: 0.05 }),
});

const four = (s, low, high, extra = {}) => ({ s: span(...s), y: span(low, high), sashes: 4, transom: 0.62, ...extra });
const FLOORS = Object.freeze([[7.6, 9.0], [10.15, 11.65], [12.95, 14.4], [15.6, 17.0]]);
export const FRONT_WINDOWS = list(
  ...FLOORS.map(([low, high], floor) => four([7.05, 11.15], low, high, { transom: floor === 0 ? 0.6 : 0 })),
  ...FLOORS.flatMap(([low, high], floor) => [four([0.7, 2.6], low, high, { sashes: 2, transom: 0 }), four([3.4, 5.2], low, high, { sashes: 2, transom: floor % 2 ? 0.6 : 0 }), four([5.62, 6.38], low + 0.25, high, { sashes: 1, transom: 0 })]),
);
export const FRONT_GRILLES = list({ s: span(5.55, 6.45), y: span(7.7, 9.1), out: 0.3 }, { s: span(0.6, 2.7), y: span(10.05, 11.75), out: 0.4 }, { s: span(3.3, 5.3), y: span(12.85, 14.5), out: 0.4 });
export const FRONT_COOLERS = list([4.55, 6.95, 0.12], [2.7, 9.45, 0.12], [8.7, 9.42, 0.12], [9.6, 12.2, 0.12], [5.35, 12.15, 0.12], [1.2, 14.8, 0.12]);
// 斜面（從轉角往東北）：每層一扇直窗加一台冷氣。
export const SIDE_WINDOWS = list(...FLOORS.flatMap(([low, high]) => [four([1.0, 1.9], low, high, { sashes: 1, transom: 0 }), four([3.0, 4.2], low, high, { sashes: 2, transom: 0 })]));
export const SIDE_COOLERS = list([2.05, 7.7, 0.12], [2.0, 13.1, 0.12]);
export const EAST_WINDOWS = list(...FLOORS.flatMap(([low, high]) => [1.4, 4.6, 7.8, 11.4].map((s) => four([s, s + 1.9], low, high, { sashes: 2, transom: 0 }))));
export const EAST_GRILLES = list({ s: span(4.5, 6.6), y: span(7.5, 9.1), out: 0.4 }, { s: span(1.3, 3.4), y: span(10.05, 11.75), out: 0.4 });
export const EAST_COOLERS = list([3.5, 7.7, 0.12], [6.7, 10.3, 0.12], [9.9, 7.7, 0.12]);
export const EAST_DOORS = list({ s: span(1.9, 5.3), look: "cornerSteel" }, { s: span(5.9, 9.3), look: "cornerSteel" }, { s: span(10.0, 13.9), look: "cornerGrey" });
export const BACK_WINDOWS = list(...FLOORS.flatMap(([low, high]) => [2, 7, 12].map((s) => four([s, s + 1.6], low, high, { sashes: 2, transom: 0 }))));

// 二樓眼鏡行：白底窗帶、長招牌繞過轉角、方招牌、2F 牌；下面一圈深灰簷板。
export const OPTICAL = spec({
  long: spec({ s: span(7.0, 11.75), y: span(5.98, 7.18), t: span(0.05, 0.42) }),
  side: spec({ s: span(-0.12, 4.9), y: span(5.98, 7.18), t: span(0.05, 0.42) }),
  square: spec({ s: span(10.55, 11.95), y: span(4.5, 5.9), t: span(0.05, 0.36) }),
  plate: spec({ s: span(6.95, 7.65), y: span(4.52, 5.9), t: span(0.05, 0.3) }),
  window: spec({ s: span(7.75, 10.5), y: span(4.5, 5.9), sashes: 2 }),
  sideWindow: spec({ s: span(0.55, 3.2), y: span(4.55, 5.85), sashes: 2 }),
  ledge: spec({ y: span(3.92, 4.42), out: 0.55, lip: 0.07 }),
  lamps: spec({ every: 1.15, y: 7.42, out: 0.75 }),
});

// 一樓轉角店：條紋燈箱繞過轉角、敞開的店面、紅色自助洗衣箱、貨架。
export const MART = spec({
  stripe: spec({ from: 7.4, y: span(3.05, 3.76), out: 0.95 }),
  strut: spec({ y: span(3.76, 3.92), every: 1.3 }),
  tag: spec({ s: span(6.9, 7.36), y: span(2.72, 4.2), t: span(0.1, 0.7) }),
  opening: spec({ s: span(8.05, 11.6), y: span(0.09, 3.0), deep: 3.4 }),
  sideOpening: spec({ s: span(0, 3.55), y: span(0.09, 3.0), deep: 2.6 }),
  column: spec({ s: span(3.55, 5.06), y: span(0, 3.05) }),
  washer: spec({ s: span(10.35, 11.95), y: span(0.07, 2.66), t: span(-0.6, 0.35), drum: Object.freeze([11.05, 1.42, 0.58]) }),
  plate: spec({ s: span(9.3, 11.9), y: span(2.68, 2.98), t: span(0.75, 0.84) }),
  shelves: list({ s: span(8.2, 10.2), t: -1.1, rows: 5 }, { s: span(8.2, 10.9), t: -2.6, rows: 5 }),
  goods: Object.freeze(["cornerGoods", "cornerGoods2", "cornerGoods3", "cornerCream", "cornerRed", "cornerNavy"]),
});

// 中間的夾縫：綠布簾、鐵架、白板、鐵管。
export const GAP = spec({
  cloth: spec({ s: span(6.95, 8.1), y: span(0.86, 2.86), t: 0.72 }),
  low: spec({ s: span(5.68, 6.8), y: span(1.38, 2.28), t: 0.5 }),
  board: spec({ s: span(5.85, 6.75), y: span(0.09, 1.3), t: span(0.2, 0.32) }),
  pipes: list(6.62, 6.71, 6.8, 6.86), pipe: 0.045,
  stand: spec({ s: span(7.0, 8.0), y: span(0.5, 0.72), t: span(0.55, 0.62) }),
  poster: spec({ s: span(6.05, 6.6), y: span(1.32, 2.36), t: 0.9 }),
});

// 左邊的手機殼店：藍底橘框招牌、深色玻璃、橘柱、彎角海報柱；上面粉紅牆掛出租布條。
export const CASE_SHOP = spec({
  board: spec({ s: span(-0.02, 5.9), y: span(2.92, 3.98), t: span(0.1, 0.62) }),
  frame: spec({ look: "cornerOrange", width: 0.09 }),
  soffit: spec({ s: span(0, 5.05), y: span(2.36, 2.88), t: span(-0.1, 0.12) }),
  openings: list({ s: span(0.25, 3.2), y: span(0.12, 2.36) }, { s: span(3.55, 5.0), y: span(0.12, 2.36) }),
  deep: 2.4,
  post: spec({ s: span(3.2, 3.55), y: span(0.08, 2.36), t: span(-0.15, 0.1) }),
  pillar: spec({ s: span(5.02, 5.64), y: span(0.07, 2.84), t: span(0, 0.42) }),
  pink: spec({ s: span(0, 6.42), y: span(4.0, 6.42), t: 0.1 }),
  lease: spec({ s: span(2.55, 5.95), y: span(4.72, 5.88), t: 0.16 }),
  phone: spec({ s: span(2.3, 5.2), y: span(4.42, 4.74), t: 0.18 }),
  cooler: Object.freeze([4.98, 4.12, 0.14]),
  ladder: spec({ s: span(6.05, 6.4), y: span(4.1, 6.3), t: 0.24, every: 0.3 }),
  cables: list(spec({ from: Object.freeze([0, 4.06, 0.3]), to: Object.freeze([6.7, 4.35, 0.2]) }), spec({ from: Object.freeze([6.7, 6.6, 0.2]), to: Object.freeze([0, 6.75, 0.15]) }), spec({ from: Object.freeze([6.75, 7.4, 0.2]), to: Object.freeze([11.5, 7.35, 0.15]) })),
});

// 交界的電線管束。
export const RISER = spec({ s: 6.68, out: 0.32, rods: list([0, 0, 0.055, 13.2], [0.11, 0.05, 0.04, 12.4], [-0.09, 0.07, 0.03, 9.6], [0.04, 0.13, 0.03, 7.4]), clamps: list(2.6, 4.6, 6.9, 9.2, 11.6), box: spec({ s: span(6.5, 6.86), y: span(4.9, 5.5), t: span(0.3, 0.5) }) });

const ring = (...points) => Object.freeze(points.map(([x, z]) => at(x, z)));
export const CORNER_SOLIDS = list(ring([-299.6, 203], [-299.2, 221.6], [-287.4, 221.6], [-283.2, 218.2], [-284.0, 202.4]));
// 第三筆是 z −158～−116 的一層鐵架外框：A28 拍到的是一攤一攤的鐵皮店，沒有連續雨棚。
export const CORNER_ABSENT = list(at(-288.5, 212), at(-296, 212), at(-290, -138));
// 斜面前一排機車（A01、A02），掛進 scooterRowConfig.js 的 lines。
export const CORNER_SCOOTERS = spec({ line: list(at(-287.0, 222.7), at(-283.0, 219.45)), turn: Math.PI / 2, tight: true });
