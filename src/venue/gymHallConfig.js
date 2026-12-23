// 規則見 docs/技術規範.md 第 9 節第 192 條「體育館」：數字由 B74、A38、A39、A37、r03、r04 反推，單位公尺、世界座標。
import { QUALITY } from "../quality.js";

const f = Object.freeze;
const pts = (...points) => f(points.map((point) => f(point)));
const paint = (color) => `paint:${color.toString(16)}`;

export const FINE = QUALITY.id === "high";

export const GYM_LOOKS = f({
  stained: "skinStained",
  glass: "skinCurtain",
  dark: "skinShopfront",
  net: "gridRail",
  steel: paint(0xb9bfc0),
  // 水泥一律用同一種帶水痕的清水混凝土，見 docs/技術規範.md 第 9 節第 228 條「體育館水泥」。
  cream: "skinStained",
  pale: "skinStained",
  tan: "skinStained",
  pier: paint(0x958d7e),
  frost: paint(0xa9b9bb),
  mullion: paint(0xc9d0d0),
  shade: paint(0x34373a),
  mist: paint(0x86999c),
  louver: paint(0xa9adae),
  panel: paint(0xa8a9a4),
  slat: paint(0x65696c),
  frame: paint(0x6d7684),
  roof: paint(0xa7afb0),
  soffit: paint(0x9aa5a0),
  rim: paint(0x8b9795),
  wood: paint(0x5f3f2c),
  board: paint(0x24262c),
});

const GRID = f({ first: -90.4, step: 7.7 });
const columnsAt = (from, to) => f(Array.from({ length: 14 }, (_, index) => GRID.first + GRID.step * index).filter((x) => x >= from && x <= to));

export const GYM_CORE = f({ x: f([-88.5, -14]), z: f([-101, -53.5]), low: 15 });

export const GYM_ROOF = f({
  crown: f({ x: -50, y: 23.7, drop: 4.8, half: 42 }),
  south: pts([-94.3, -55.5], [-84, -52], [-72, -49.4], [-60, -47.7], [-49, -47.2], [-38, -47.7], [-26, -49.3], [-10, -53]),
  north: pts([-94.5, -102.2], [-83, -104.4], [-72, -106], [-60, -106.9], [-49, -107.1], [-38, -106.9], [-26, -106], [-10, -103.5]),
  westBow: 1.8,
  cols: FINE ? 24 : 12,
  rows: FINE ? 8 : 4,
  lattice: f({ width: 1.7, every: 2.55, rib: f([0.1, 0.22]), beam: f([0.26, 0.3]), mid: f([0.08, 0.1]) }),
  thick: 0.45,
  lights: f({ xs: f([-34, -42, -50, -58, -66]), z: f([-94, -61]), width: 1.3, lift: 0.08 }),
});

export const GYM_SOUTH = f({
  span: f([-68, -27]),
  face: -49,
  hall: f({ z: -53.5, x: f([-88, -20]), low: 15, sash: 2.2, sashFrom: 15.4, every: 1.1, bar: 0.07, pier: f([1.0, 0.35]) }),
  piers: columnsAt(-86, -24),
  columns: f({ at: columnsAt(-76, -28), z: -49.6, radius: 0.36, top: 7.6 }),
  slabs: f([
    f({ look: "stained", y: f([12.9, 13.9]), z: -49, deep: 4.5 }),
    f({ look: "steel", y: f([14.0, 14.75]), z: -49.35, deep: 0.12 }),
    f({ look: "pale", y: f([8.4, 9.2]), z: -49, deep: 4.5 }),
    f({ look: "tan", y: f([7.5, 8.4]), z: -49.9, deep: 1.2 }),
    f({ look: "pale", y: f([4.1, 5.3]), z: -49.1, deep: 4 }),
  ]),
  rails: f([f({ y: f([14.75, 15.7]), z: -49.35 }), f({ y: f([9.2, 11.1]), z: -49.15 })]),
  walls: f([f({ y: f([9.2, 12.9]), z: -53.4, look: "dark" }), f({ y: f([5.3, 7.5]), z: -51.6, look: "dark" }), f({ y: f([0, 4.1]), z: -53, look: "dark" })]),
  bars: f({ z: -51.55, y: f([5.3, 7.5]), every: 1.28, width: 0.07 }),
  braces: f({ xs: f([-63.5, -52]), run: 1.6, size: f([0.16, 0.22]) }),
  panels: f([f([-74.6, -69.5]), f([-66.6, -65.2]), f([-58.6, -57]), f([-51, -47.5]), f([-43.2, -42.2])]),
  bay: f({ x: f([-44.5, -35]), z: -47.9, base: f([8.5, 9.7]), glass: f([9.7, 12.9]), top: f([12.9, 14.3]), rows: f([11.75]), every: 1.6, bar: 0.09, column: f([-36, -48.6, 0.46]) }),
  side: f({ x: f([-35, -27]), z: -50.4, bands: f([f([9.2, 11.6]), f([13.9, 15.5])]), every: 1.3, bar: 0.09 }),
  awning: f({ x: f([-42.6, -37.4]), z: f([-51.6, -49.3]), y: f([15.9, 14.9]), count: 5, size: f([0.1, 0.08]) }),
});

export const GYM_DRUM = f({
  at: f([-19, -65.5]),
  radius: 15,
  sides: FINE ? 36 : 20,
  bands: f([
    f({ look: "cream", out: 0.1, y: f([8.2, 9.3]) }),
    f({ look: "frost", out: -0.5, y: f([9.3, 12.3]), bars: 1.5 }),
    f({ look: "cream", out: 0.1, y: f([12.3, 13.5]) }),
    f({ look: "frost", out: -0.6, y: f([13.5, 16.8]), bars: 1.5 }),
    f({ look: "cream", out: 0.12, y: f([16.8, 18.5]) }),
    f({ look: "frost", out: -0.35, y: f([18.5, 21]), bars: 1.5 }),
    f({ look: "steel", out: 0.3, y: f([21, 21.3]) }),
    f({ look: "stained", out: 0.05, y: f([21.3, 22.8]) }),
  ]),
  lobby: f({ radius: 11.5, look: "glass", top: 8.2 }),
  columns: f({ from: -1.3, to: 2.1, count: 8, radius: 0.42, inset: 1.1, look: "steel" }),
  plinth: f({ high: 1.0, radius: 15.6, steps: 6, tread: 0.34, look: "pale", sides: FINE ? 26 : 20 }),
  pods: f({ at: f([-4.6, -62.5]), radius: 1.7, levels: f([11.2, 15, 19.2]), rings: 3, gap: 0.75, height: 0.1, segments: 8, look: "steel" }),
});

export const GYM_NORTH = f({
  span: f([-79, 8.7]),
  face: -105.2,
  wall: -103,
  columns: f({ at: f([...columnsAt(-91, -28), ...columnsAt(-7, 9)]), z: -104.2, radius: 0.5, top: 6.1 }),
  beam: f({ y: f([6, 6.9]), z: -105.2 }),
  bands: f([
    f(["panel", 6.9, 8]), f(["louver", 8, 9.3]), f(["frost", 9.3, 10.6]), f(["panel", 10.6, 11.6]), f(["louver", 11.6, 13]), f(["panel", 13, 14.4]), f(["louver", 14.4, 15.8]), f(["frost", 15.8, 17.2]), f(["stained", 17.2, 19]),
  ]),
  slats: f({ every: 0.26, proud: 0.05, height: 0.07 }),
  sill: f({ y: f([0, 2.5]), out: 0.25, slope: f([1.0, 1.55]), slopeOut: 1 }),
  glass: f({ y: f([2.5, 6]), panes: 5, rows: f([3.35, 4.2]), bar: 0.07 }),
  solid: f({ from: -12.9, strips: f([f([0.9, 1.5]), f([2.5, 3.3]), f([5.1, 6])]) }),
  entry: f({ x: f([-22.8, -12.9]), z: -105.7, post: 0.75, floors: f([0.2, 2.35, 4.85, 7.35, 9.7]), glass: 1.95, top: 12, bays: 2, board: f([f([-21.4, -18.4]), f([0.35, 2.0])]), wood: f([f([-12.9, -11.3]), f([0.2, 3])]) }),
  sideWindows: f([f([2.6, 4.2]), f([9.4, 10.5]), f([15.9, 17.1])]),
  east: f({ x: 8.7, z: f([-105.2, -72.6]) }),
});

export const GYM_WEST = f({
  face: -92,
  z: f([-101.2, -64]),
  crown: f({ y: f([17.2, 20.3]), low: f([16.6, 17.2]) }),
  slabs: f([f({ y: f([12.6, 13.9]), x: -93.2 }), f({ y: f([8.4, 9.6]), x: -94 })]),
  rails: f([f([13.9, 15]), f([9.6, 10.7])]),
  back: f({ x: -88.6, spans: f([f([13.9, 16.6]), f([9.6, 12.6])]) }),
  // 見第 228 條「樓梯底下」：下半水泥牆、中段細橫條百葉、上段深色玻璃。
  grille: f({ x: -90.4, y: f([3.3, 6.3]), every: 0.24, height: 0.085, wall: f([0, 0.9]), glass: f([f([0.9, 3.1]), f([6.3, 8.4])]), beam: f([3.0, 3.35]), pane: 1.9, bar: 0.07 }),
  railing: f({ every: 1.45, post: 0.055, bars: f([0.08, 0.32, 0.56, 0.8]), bar: 0.035 }),
  columns: f({ zs: f([-100, -92.5, -85, -77.5, -70]), x: -92.6, radius: 0.5, top: 8.4 }),
  corner: f({ z: f([-101.4, -98.2]), east: -78.6, x: -93, low: f([9.6, 12.6]), high: f([13.9, 17.2]), every: 1.9, bar: 0.1 }),
});

export const GYM_BULGE = f({
  path: pts([-92.6, -68.5], [-94.4, -66], [-95.4, -62.5], [-95.4, -59], [-94.4, -55.6], [-92.2, -52.9], [-89, -51], [-85, -49.9], [-79, -49.2], [-73.5, -48.8], [-68, -48.8]),
  inside: f([-88.5, -53.5]),
  rings: f({ from: 9.5, to: 17.1, count: FINE ? 10 : 7, height: 0.16, swell: 0.6, look: "steel" }),
  uprights: f({ size: 0.09, levels: 4 }),
  slabs: f([f([8.4, 9.2]), f([13, 13.7])]),
  slabInset: 1.0,
  drums: f({ at: pts([-92.6, -61.5], [-90.6, -55.2], [-82.5, -52.3], [-75.5, -51.8]), radius: 0.5, top: 17, look: "pale" }),
});

export const GYM_STAIRS = f({
  width: 2,
  riser: 0.17,
  waist: 0.28,
  rail: f({ height: 1.05, cap: 0.06, post: 0.05, every: 1.5 }),
  flights: f([
    // 見 docs/技術規範.md 第 9 節第 206 條「體育館西北角」：A33、A34、A36 樓梯比原本再往北 10 公尺，梯頂平台繞過樓角。
    f({ from: f([-96, 4.4, -100.2]), to: f([-96, 9, -107.5]), across: f([1, 0]) }),
    f({ from: f([-96, 0, -89.8]), to: f([-96, 4.4, -97.4]), across: f([1, 0]) }),
    f({ from: f([-87.6, 0, -47.7]), to: f([-79.4, 4.7, -47.7]), across: f([0, 1]) }),
  ]),
  landings: f([f({ x: f([-97, -95]), z: f([-100.2, -97.4]), y: 4.4 }), f({ x: f([-97, -89.6]), z: f([-109.2, -107.5]), y: 9 }), f({ x: f([-93.4, -89.6]), z: f([-107.5, -101.6]), y: 9 }), f({ x: f([-79.4, -76]), z: f([-48.7, -46.7]), y: 4.7 })]),
  posts: pts([-96, -98.8, 4.2, 0.4], [-95.8, -108.2, 8.7, 0.5]),
});

export const GYM_PLANTERS = f([
  f({ line: pts([-67, -49], [-45, -49]), out: f([0, 1]), y: 13.9, seed: 7919 }),
]);

export const GYM_SOLIDS = f({
  body: pts([-90.4, -101.2], [-79, -104.6], [8.7, -104.6], [8.7, -72.6], [-24, -72.6], [-24, -49.2], [-79, -49.2], [-90.4, -52.5]),
  stairs: f([pts([-97.1, -97.4], [-94.9, -97.4], [-94.9, -89.8], [-97.1, -89.8]), pts([-87.8, -48.8], [-76, -48.8], [-76, -46.6], [-87.8, -46.6]), ...[[-95.8, -108.2, 0.5], [-96, -98.8, 0.4]].map(([x, z, half]) => pts([x - half, z - half], [x + half, z - half], [x + half, z + half], [x - half, z + half])), ...[-88.55, -82.05].map((z) => pts([-99.1, z - 0.15], [-93.1, z - 0.15], [-93.1, z + 0.15], [-99.1, z + 0.15])), pts([-98.4, -80.6], [-98, -80.6], [-98, -79.6], [-98.4, -79.6])]),
  drumSides: 24,
  // 周邊樹與綠籬擺放時讓開的範圍：固定不跟著模型改，樹的清單順序才不會變（清單一變，全校樹的大小與朝向都會重排）。見第 192 條「碰撞」。
  planting: f({ rings: f([pts([-97.48, -106.71], [-9.84, -104.39], [-11.34, -47.57], [-98.98, -49.89]), pts([-9.84, -104.39], [9.39, -103.88], [8.22, -59.99], [-11, -60.5]), pts([2.58, -60.14], [7.82, -60], [7.68, -54.78], [2.45, -54.92])]), drum: f({ at: f([-11, -60.5]), radius: 11, sides: 20 }) }),
});
