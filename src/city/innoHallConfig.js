// 規則見 docs/技術規範.md 第 9 節第 196 條「逢甲智慧創新港」（世界座標；B40、B39 反推）。
const pair = (a, b) => Object.freeze([a, b]);
const at = (x, z) => Object.freeze([x, z]);
const list = (...items) => Object.freeze(items.map((item) => (typeof item === "object" ? Object.freeze(item) : item)));
const f = (spec) => Object.freeze(spec);

export const INNO_COLORS = f({ brick: 0xd3aca2, side: 0xcf938c, column: 0xd9d5cd, trim: 0xcfc3b2, glass: 0x3b454b, pale: 0x6f7d80, frame: 0x23272a, light: 0xd2cec4, reveal: 0xa98078, tile: 0xb9743f, fascia: 0xe2ded5, wood: 0x4a2c24, dark: 0x25211f, roof: 0x9b9a95, plaque: 0x9ea3a3, unit: 0xe4e2dc, duct: 0xeeebe4 });

const WEST = 45.6;
const BAY = 3.5;
const bayAt = (index) => WEST + BAY * index;

export const INNO = f({
  near: at(66, -111),
  ring: list([WEST + 0.2, -110.8], [WEST + 0.2, -103.2], [73.6, -103.2], [73.6, -90], [87.4, -90], [87.4, -110.8]),
  bay: BAY,
  bayAt,
  main: f({ x: pair(WEST, 87.6), z: pair(-111, -103) }),
  wing: f({ x: pair(73.4, 87.6), z: pair(-103, -89.8) }),
  y: f({ band: pair(2.95, 3.4), jetty: 7.1, sill: 8.75, head: 10.4, top: 11.2 }),
  jetty: f({ out: 0.95, reveal: 0.42, window: 1.3, arch: 0.3, soffit: 0.02 }),
  column: f({ width: 0.55, out: 0.42 }),
  upper: f({ y: pair(4.6, 6.4), half: 0.85, cols: 3, rows: list(0.62) }),
  lower: f({ y: pair(1.3, 2.75), half: 0.95, cols: 4, rows: list(0.72) }),
  lowUpper: f({ y: pair(4.15, 5.2), half: 0.95, cols: 4, rows: list() }),
  sill: f({ thick: 0.14, wide: 0.14, out: 0.22 }),
  // 由西往東 12 個開間；照片只看得到東邊 10 個，西邊兩個照同一套（推測）。
  uppers: list(0, 1, 3, 5, 6),
  lows: list(2),
  lowers: list(0, 4, 5),
  units: f({ bay: 4, slits: list(pair(0.55, 0.95), pair(2.55, 2.95)), y: pair(4.65, 6.5), spots: list(0.4, 2.3), size: f({ wide: 0.85, y: pair(3.75, 4.5), out: pair(0.05, 0.4) }) }),
  awnings: list({ bay: 3, from: 0.35, to: 3.1, door: pair(1.3, 2.7) }, { bay: 0, from: 0.35, to: 3.1, door: pair(1.3, 2.7) }),
  awning: f({ low: 2.75, high: 3.35, out: 1.25, lip: 0.13 }),
  entry: f({ x: pair(bayAt(7), bayAt(9)), y: 3.0, canopy: f({ low: 3.05, high: 4.15, out: 1.9, lip: 0.16, over: 0.35 }), glass: f({ x: pair(bayAt(7) + 0.35, bayAt(9) - 1.75), y: pair(4.25, 6.15), cols: 14, rows: list(0.34, 0.67) }), doors: list(pair(bayAt(7) + 0.4, bayAt(7) + 3.6), pair(bayAt(8) + 0.95, bayAt(9) - 0.45)), pier: pair(bayAt(8) + 0.2, bayAt(8) + 0.8) }),
  east: f({ bays: list(9, 10, 11), high: pair(4.2, 6.2), low: pair(0.9, 2.85), cols: 5, rows: list(0.34, 0.67), inset: 0.4 }),
  screen: f({ x: pair(bayAt(9) + 0.4, 87.4), out: 1.15, y: pair(0.15, 2.3), slats: 11, slat: 0.15 }),
  plaque: f({ x: pair(bayAt(6) + 1.0, bayAt(6) + 2.7), y: pair(1.05, 1.65) }),
  eastFace: f({ from: -110.2, to: -90.4, count: 6 }),
  southFace: f({ upper: list(pair(76.2, 77.3), pair(84.2, 85.6)), top: list(pair(76.6, 77.7), pair(84.6, 85.9)), ys: list(pair(4.3, 5.7), pair(8.5, 9.9)), duct: f({ x: pair(78.1, 78.8), y: pair(3.3, 10.6), out: 0.35 }) }),
  plain: f({ ys: list(pair(1.1, 2.5), pair(4.5, 5.9), pair(8.4, 9.8)), half: 0.8, cols: 2 }),
  fence: f({ x: 88.75, z: pair(-110.4, -81), y: pair(0.2, 3.1), slats: 13, slat: 0.17, post: 0.1, every: 2.9 }),
  tank: f({ x: pair(76, 79.5), y: pair(11.2, 13.4), z: pair(-101, -97) }),
  hedges: list({ line: list(at(bayAt(4) + 0.4, -112.1), at(bayAt(7) - 0.3, -112.1)), scale: 0.62, lift: 0 }, { line: list(at(bayAt(1) + 0.2, -112.1), at(bayAt(3) - 0.2, -112.1)), scale: 0.8, lift: 0 }),
  scooters: list(list(at(82.6, -114.2), at(74.2, -114.2)), list(at(72.2, -114.2), at(64.6, -114.2))),
});
