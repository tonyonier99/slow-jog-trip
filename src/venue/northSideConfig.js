import { ROW_CLUTTER, ROW_RING } from "./xianRowConfig.js";
import { GATE_DRESS, HALL_DRESS, INNO_DRESS, YARD_DRESS } from "./xianCampusConfig.js";
import { TIN_LINE } from "./xianTinConfig.js";

const at = (x, z) => Object.freeze([x, z]);
const line = (...points) => Object.freeze(points.map(([x, z]) => at(x, z)));
const list = (...items) => Object.freeze(items.map((item) => (typeof item === "object" ? Object.freeze(item) : item)));
const f = (spec) => Object.freeze(spec);
const look = (tint, roughness, extra = {}) => f({ tint, roughness, metalness: 0, weather: null, ...extra });
const NORTH = Object.freeze([0, -1]);

export const NORTH_LOOK = f({
  northPaver: look(0xbab9b6, 0.92, { texture: "concrete_pavers", meters: 1.5, gain: 2.3, flat: true }),
  northBrick: look(0xb9aaa2, 0.92, { texture: "concrete_pavers", meters: 1.3, gain: 1.35, flat: true }),
  northSlab: look(0xb9bab9, 0.92, { texture: "concrete_wall_008", meters: 3.4, gain: 1.15, flat: true }),
  northWall: look(0xeeeeec, 0.9, { texture: "white_stucco_02", meters: 2.5, gain: 2.2, weather: "masonry" }),
  northKerb: look(0x8f8f8c, 0.9),
  northGrate: look(0x3c3e3f, 0.9),
  northCurb: look(0x55565a, 0.9),
  northTurq: look(0x2f9db8, 0.9),
  northOrange: look(0xd8482a, 0.9),
  northWhite: look(0xe9eaec, 0.9),
  northBlack: look(0x1f2022, 0.9),
  northYellow: look(0xe39a18, 0.9),
  northSteel: look(0xa7abad, 0.9),
  northBlue: look(0x2f86c6, 0.9),
  northGreen: look(0x1f7a58, 0.9),
  northBoard: look(0x85878b, 0.9),
  northConcrete: look(0xa09c94, 0.9),
  northGlass: look(0x3d484d, 0.9),
  northPale: look(0xa9c0bf, 0.9),
  northBeige: look(0xd9cf9c, 0.9),
  northPurple: look(0x77747a, 0.9),
  northCabin: look(0x9cc6de, 0.9),
  northEarth: look(0x5b4a3a, 0.9),
  northLeaf: look(0x4d6636, 0.9),
});

export const NORTH_SHADELESS = Object.freeze(["northPaver", "northBrick", "northSlab"]);

export const NORTH_KIT = f({
  walkLift: 0.058,
  gutterLift: 0.05,
  kerb: f({ width: 0.2, height: 0.13, look: "northKerb" }),
  grate: f({ size: Object.freeze([0.85, 0.02, 0.42]), lift: 0.052, look: "northGrate" }),
  tent: f({ half: 1.5, eave: 1.95, top: 2.55, pole: 0.03, valance: 0.22, look: "northWhite", poleLook: "northSteel" }),
  cone: f({ base: Object.freeze([0.36, 0.04, 0.36]), radius: 0.15, tip: 0.03, height: 0.68, sides: 8, look: "northOrange", band: f({ from: 0.32, height: 0.14, look: "northWhite" }) }),
  lamp: f({ height: 8.2, base: 0.13, top: 0.07, sides: 8, arm: 1.5, head: Object.freeze([0.7, 0.09, 0.24]), look: "northSteel" }),
  warning: f({ from: 0.75, count: 4, height: 0.24, grow: 0.015, looks: Object.freeze(["northYellow", "northBlack"]) }),
  rack: f({ width: 1.5, height: 0.62, bend: 0.16, tube: 0.05, look: "northSteel" }),
  flood: f({ height: 15, base: 0.16, top: 0.08, sides: 8, bar: 1.7, levels: Object.freeze([0, -0.95]), heads: 2, size: Object.freeze([0.55, 0.34, 0.2]), look: "northSteel", lampLook: "northWhite" }),
  vault: f({ size: Object.freeze([2.3, 0.3, 0.8]), look: "northKerb", stripes: 10 }),
  chevron: f({ size: Object.freeze([0.95, 0.95, 0.04]), lift: 2.2, stroke: 0.2, reach: 0.27 }),
  pot: f({ radius: 0.24, height: 0.36, sides: 8, look: "northConcrete", leaf: f({ radius: 0.3, height: 0.45, look: "northLeaf" }) }),
});

const strip = (outer, inner) => Object.freeze([...outer, ...[...inner].reverse()]);

const GATE_CURVE = line([-110.6, -107.3], [-112, -107.7], [-113.4, -108.4], [-115, -109.4], [-117, -110.15], [-119.4, -110.5]);
const HOARDING = line([-110.6, -107.05], [-112.1, -107.45], [-113.6, -108.2], [-115.8, -109.45]);
const APRON_KERB = line([-106.9, -107.4], [-107.3, -108.9], [-108.2, -110.0], [-109.6, -110.7], [-111.9, -111.0], [-116, -111.05], [-119.6, -111.0]);

const WALK_KERB = line([-97.4, -108.4], [-96.2, -109.8], [-94.6, -110.5], [-88, -110.4], [-55, -110.2], [-10, -110.5], [9, -111.6], [40, -113.5], [60, -114.2], [80, -114.7], [88, -115]);
const WALK_BACK = line([-97.4, -104.8], [8.9, -104.6], [9, -104.6], [45.5, -104.6], [45.6, -110.9], [88, -110.9]);
const GUTTER = 0.95;
const shifted = (points, by) => points.map(([x, z]) => at(x, z - by));

export const NORTH_CURVE_WALLS = list(
  { style: "northCurve", out: NORTH, line: GATE_CURVE },
  { style: "xianLow", out: NORTH, line: line([-127, -107.6], [-122.5, -109.2], [-119.4, -110.5]) },
);

const booth = f({ x: Object.freeze([-94, -88]), z: Object.freeze([-107.2, -104.4]), top: 2.5, base: 1.0, window: Object.freeze([-94, -90.6]), sash: 0.85, frame: 0.07, roof: f({ x: Object.freeze([-87.2, -95.6]), y: Object.freeze([2.65, 3.45]), over: 0.7, thick: 0.16 }) });
const cabin = f({ x: Object.freeze([29.5, 43.3]), z: Object.freeze([-102, -98.8]), top: 3.2, band: Object.freeze([0.9, 2.2]), roof: 0.12, frame: f({ y: 4.7, z: Object.freeze([-101.8, -98.9]), every: 4.6, size: 0.1 }) });

const gate = f({
  part: "gate",
  walks: list({ ring: strip(APRON_KERB, GATE_CURVE), look: "northBrick" }),
  kerbs: list(APRON_KERB),
  gutters: list(strip(shifted(APRON_KERB.slice(3), 0.95), APRON_KERB.slice(3))),
  grates: list(at(-112.6, -111.5), at(-117.4, -111.5)),
  hoarding: f({ line: HOARDING, y: Object.freeze([1.15, 1.82]), thick: 0.06, look: "northTurq" }),
  booth,
  tents: list(at(-98.6, -105.2)),
  cones: list(at(-97, -106.6), at(-98.9, -107), at(-100.6, -106.8), at(-102.6, -107)),
  tags: list({ at: at(-92.1, -110.55), y: 1.45, size: Object.freeze([0.5, 1.0, 0.05]), look: "northBlue" }),
});

const westWalk = f({
  part: "walk",
  walks: list({ ring: strip(WALK_KERB.slice(0, 7), [at(-97.4, -104.8), at(9, -104.8)]), look: "northPaver" }),
  kerbs: list(WALK_KERB.slice(0, 7)),
  gutters: list(strip(shifted(WALK_KERB.slice(2, 7), GUTTER), WALK_KERB.slice(2, 7))),
  grates: list(...[-86, -72, -56.8, -42, -28, -13.9, -8.6, 3].map((x) => at(x, -110.85))),
  lamps: list({ at: at(-64.5, -109.7) }, { at: at(1.4, -110.4) }),
  vaults: list(at(-51.7, -109.75)),
});

const eastWalk = f({
  part: "walk",
  walks: list(
    { ring: strip([...WALK_KERB.slice(6, 8), at(45.6, -113.7)], [at(9, -101.8), at(45.6, -101.8)]), look: "northPaver" },
    { ring: strip([at(45.6, -113.7), ...WALK_KERB.slice(8)], [at(45.6, -110.9), at(88, -110.9)]), look: "northSlab" },
  ),
  kerbs: list(WALK_KERB.slice(6)),
  gutters: list(strip(shifted(WALK_KERB.slice(6), GUTTER), WALK_KERB.slice(6))),
  grates: list(at(33.8, -113.6), at(42.6, -114.1), at(50, -114.35), at(77.5, -115.1), at(82.8, -115.3)),
  lamps: list({ at: at(28.7, -112.4) }),
  poles: list({ at: at(43, -113.1), height: 5.2, panel: Object.freeze([0.8, 0.05, 0.4]) }),
  racks: list(...[31.6, 34.6, 37.6, 40.4].map((x) => at(x, -112.65 - (x - 31.6) * 0.06))),
  floods: list(at(40.7, -97.2), at(29, -96)),
  cabin,
  board: f({ x: Object.freeze([44.6, 46]), z: Object.freeze([-112.24, -111]), y: Object.freeze([5, 11.6]), look: "northBoard" }),
  signPole: f({ at: at(88.3, -114.4), height: 0, radius: 0.17 }),
});

const corner = f({
  part: "corner",
  slab: f({ x: Object.freeze([-277.3, -276.7]), z: Object.freeze([-102.5, -97.4]), top: 17.5, look: "northBeige" }),
  tower: f({ core: f({ x: Object.freeze([-276.7, -273.9]), z: Object.freeze([-102.3, -97.4]), look: "northConcrete" }), x: Object.freeze([-274.9, -273.8]), z: Object.freeze([-104.9, -104.5]), top: 16.6, glass: "northPale", bar: "northSteel", every: 0.55, floors: 1.3, size: 0.05 }),
  ledges: f({ x: Object.freeze([-277.1, -273.9]), z: Object.freeze([-104.5, -102.3]), ys: Object.freeze([4.1, 8, 11.9]) }),
  wall: f({ x: Object.freeze([-285.5, -277.2]), z: -97.55, top: 16, look: "northPurple" }),
  balconies: f({ x: Object.freeze([-282.9, -277.3]), z: Object.freeze([-99.3, -97.6]), ys: Object.freeze([4.1, 8, 11.9, 15.6]), slab: 0.32, look: "northKerb" }),
  rail: f({ height: 1.05, every: 0.24, bar: 0.025, cap: 0.06, look: "northWhite" }),
  door: f({ x: Object.freeze([-280.4, -277.9]), y: Object.freeze([0.1, 2.9]), bars: 4, look: "northBlack", frame: "northSteel" }),
  plaza: f({ ring: line([-281.3, -109.4], [-287.8, -104.9], [-287.2, -97.6], [-273.4, -97.6], [-273.4, -109.2], [-276.6, -109.5]), look: "mosaicLight", edge: line([-276.8, -109.6], [-281.3, -109.4], [-287.8, -104.9], [-287.2, -98.4]), kerb: f({ width: 0.32, height: 0.24, look: "northCurb" }), strips: list(...[-104.6, -102.4, -100.2].map((z) => Object.freeze([at(-287.2, z), at(-277.6, z - 0.9)])), Object.freeze([at(-284.6, -106.8), at(-283.9, -97.9)]), Object.freeze([at(-280.6, -109), at(-280.2, -97.9)])), strip: 0.24 }),
  apron: line([-276.6, -109.6], [-289.6, -109.4], [-289.9, -103], [-287.6, -103], [-287.8, -104.9], [-281.3, -109.4]),
  tubs: list({ at: at(-285.9, -103.4), trunk: f({ height: 1.35, lean: 0.35 }) }, { at: at(-283.6, -107.0), trunk: null }),
  tub: f({ radius: 0.46, height: 0.52, sides: 12, look: "northConcrete", trunk: 0.09, trunkLook: "northEarth" }),
  pots: list(...[-277.9, -278.6].flatMap((x) => [at(x, -102.9), at(x, -101.4)]), at(-281.6, -98.9), at(-283.2, -98.9), at(-284.6, -98.9)),
  mirror: f({ at: at(-287.3, -108.6), height: 2.35, radius: 0.36, yaw: Math.PI / 2 }),
  signPole: f({ at: at(-285.9, -109.6), height: 6.2, plate: f({ key: null, y: 3.7 }), ring: f({ y: 2.95, radius: 0.3 }) }),
});

const NORTH_APRON = line([-158.2, -117.9], [-130, -118.6], [-108.5, -119.15], [-105.2, -119.5], [-103.8, -120.4], [-103.3, -121.8], [-103.3, -141]);
const TIN_APRON = line([-97, -134], [-97, -122.4], [-95.9, -121.05], [-94, -120.35], [-54.9, -119.75]);
const xianBody = f({
  part: "xianBody",
  walks: list(
    { ring: strip(NORTH_APRON, line([-158.2, -119.3], [-106.25, -121.55], [-106.6, -141])), look: "northSlab" },
    { ring: strip(TIN_APRON, line([-93.5, -134], [-93.5, -122.85], [-54.9, -122.85])), look: "northSlab" },
  ),
  grates: list(at(-104.3, -120.7), at(-118, -118.9), at(-141, -118.4), at(-95.2, -121.8), at(-80, -120.6)),
  masts: list({ at: at(-107.6, -119.6), height: 4.4, reach: Object.freeze([2.4, 1.0]), radius: 0.1 }),
});
const [ROW_X, ROW_Z] = [ROW_RING.corner[0] - ROW_RING.west[0], ROW_RING.corner[1] - ROW_RING.west[1]];
const ROW_LONG = Math.hypot(ROW_X, ROW_Z);
const [DIR_X, DIR_Z] = [ROW_X / ROW_LONG, ROW_Z / ROW_LONG];
const offRow = (s, t) => at(ROW_RING.west[0] + DIR_X * s - DIR_Z * t, ROW_RING.west[1] + DIR_Z * s + DIR_X * t);
const ROW_HEDGES = Object.freeze(ROW_CLUTTER.planters.map(({ s, t }) => f({ line: Object.freeze([offRow(s[0] + 0.1, (t[0] + t[1]) / 2), offRow(s[1] - 0.1, (t[0] + t[1]) / 2)]), tint: 0x73874f, box: f({ width: t[1] - t[0], height: 0.42, lift: 0.36 }) })));
const xianDetails = f({ part: "xianDetails", spots: list(at(-120, -119.5)) });
const XIAN_SOLIDS = Object.freeze([
  Object.freeze([ROW_RING.west, ROW_RING.corner, ROW_RING.north, ROW_RING.back]),
  Object.freeze([TIN_LINE.from, TIN_LINE.to, at(TIN_LINE.to[0], TIN_LINE.to[1] - TIN_LINE.deep), at(TIN_LINE.from[0], TIN_LINE.from[1] - TIN_LINE.deep)]),
  line([-134.6, -119.9], [-129.8, -120.05], [-129.8, -118.25], [-134.6, -118.15]),
]);

export const NORTH_SIDE_STOPS = f({
  gate: list(at(-92, -110.4)),
  corner: list(at(-285.9, -103.4), at(-283.6, -107.0), at(-287.3, -108.6), at(-285.9, -109.6)),
  east: list(at(28.7, -112.4), at(43, -113.1), at(88.3, -114.4), at(40.7, -97.2), at(29, -96)),
  west: list(at(-64.5, -109.7), at(1.4, -110.4)),
});

const rect = ({ x: [x0, x1], z: [z0, z1] }) => line([x0, z0], [x1, z0], [x1, z1], [x0, z1]);

export const NORTH_SITES = list(
  { northSides: list(xianBody, xianDetails, gate, f({ part: "gateDress", spots: GATE_DRESS.spots })), walls: NORTH_CURVE_WALLS, solids: list(...XIAN_SOLIDS, rect(booth)), stops: list(at(-107.6, -119.6), ...NORTH_SIDE_STOPS.gate) },
  { view: 55, hedges: ROW_HEDGES },
  { view: 125, northSides: list(westWalk, f({ part: "hallDress", spots: HALL_DRESS.spots })), stops: NORTH_SIDE_STOPS.west },
  { view: 120, northSides: list(eastWalk, f({ part: "yardDress", spots: YARD_DRESS.spots }), f({ part: "innoDress", spots: INNO_DRESS.spots })), solids: list(rect(cabin)), stops: NORTH_SIDE_STOPS.east, plates: list({ key: "northRoad", at: at(88.3, -114.4), yaw: Math.PI }, { key: "northInno", at: at(44.59, -111.62), yaw: -Math.PI / 2 }) },
  { view: 130, northSides: list(corner), solids: list(rect({ x: [-277.3, -273.8], z: [-104.9, -97.4] })), stops: NORTH_SIDE_STOPS.corner, plates: list({ key: "northName", at: at(-277.3, -100.2), yaw: -Math.PI / 2 }) },
);

export const NORTH_LETTERS = f({
  northName: f({ text: "逢甲大學", upright: true, rtl: false, size: Object.freeze([1.15, 4.8]), lift: 12.4, across: 0, gap: 0.03, ink: 0x5c573f }),
  northInno: f({ text: "逢甲智慧創新港", upright: true, rtl: false, size: Object.freeze([1.1, 6.3]), lift: 8.3, across: 0, gap: 0.02, ink: 0xe9e9e6, ground: 0x85878b, roughness: 0.7, metalness: 0 }),
  northRoad: f({ text: "凱旋七路", upright: true, rtl: false, size: Object.freeze([0.5, 1.5]), lift: 4.6, across: 0, gap: 0.22, ink: 0xf2f2ee, ground: 0x1f7a58, roughness: 0.7, metalness: 0 }),
});

const GREEN = "green";
const RED_WIDTH = 0.13;
export const NORTH_PAINT = f({
  redWidth: RED_WIDTH,
  red: list(
    line([-107.2, -111.5], [-109.8, -112.15], [-119.6, -112.1]),
    line([-94.2, -111.55], [-55, -111.3], [-10, -111.6], [9, -112.7], [40, -114.6], [60, -115.3], [80, -115.8], [88, -116.1]),
    line([-290.9, -108], [-289.6, -109.2], [-286.4, -110.0], [-277, -110.3]),
    line([-158, -117.75], [-130, -118.5], [-108.5, -119.0], [-105, -119.35], [-103.5, -120.3], [-103.1, -121.8], [-103.1, -140]),
    line([-97.2, -140], [-97.2, -122.4], [-96, -120.9], [-94, -120.2], [-60, -119.75]),
    line([-291, -118], [-289.5, -115.6], [-286, -115.0], [-279, -115.4]),
  ),
  crossings: list(
    { from: at(-107.25, -112.5), to: at(-107.25, -119), width: 3.6, tone: GREEN },
    { from: at(-93.2, -112.5), to: at(-93.2, -119.7), width: 3.6, tone: GREEN },
    { from: at(-103.3, -121.9), to: at(-97.1, -121.9), width: 2.6, tone: null },
    { from: at(-285.4, -110.5), to: at(-285.4, -114.9), width: 4.2, tone: null },
  ),
  cars: list(
    { from: at(-126, -110.05), to: at(-196, -109.8), pitch: 6.3, filled: Object.freeze([0, 1, 2, 4, 5, 6, 7, 8, 10]) },
  ),
  slowSize: Object.freeze([1.5, 3.4]),
  slowPen: f({ font: '"PingFang TC", "Heiti TC", "Noto Sans CJK TC", sans-serif', aspect: 1 }),
  slow: list({ at: at(-121, -114.0), yaw: -Math.PI / 2 }, { at: at(-121.2, -116.2), yaw: Math.PI / 2 }),
});

const POLE_SPOTS = Object.freeze([[-272, -116.3], [-243, -116.6], [-214, -117.1], [-185, -117.5], [-156, -117.9], [-109.3, -119.15], [-89.3, -122.2], [-64, -119.9], [-35, -119.9], [-7, -120.8], [21, -121.8], [49, -122.8], [77, -123.7]].map(([x, z]) => at(x, z)));
const slot = (...numbers) => Object.freeze(numbers);
const POLE_SLOTS = list(slot(-1.05, 10.3), slot(-0.4, 10.3), slot(0.4, 10.3), slot(1.05, 10.3), slot(-0.9, 9.0, 0.045, 1.1), slot(-0.3, 9.0, 0.045, 1.2), slot(0.9, 9.0, 0.045, 1.1), slot(0.1, 7.8, 0.06, 1.2), slot(-0.12, 7.3, 0.085, 1.2), slot(0.15, 7.0, 0.05, 1.4));
const LANE_SLOTS = list(slot(-0.6, 10.3), slot(0, 10.3), slot(0.6, 10.3), slot(0.1, 7.1, 0.07, 1.6));

export const NORTH_STREET = f({
  paintSkip: list(Object.freeze([-300, -122, 92, -108]), Object.freeze([-108, -134, -92, -122])),
  absent: list(at(-140, -130), at(-105.8, -135), at(-90, -127), at(-75, -128), at(-85.2, -125), at(-64.6, -128), at(-59.5, -127.5)),
  poleLines: list(
    { road: "西安街", points: list(...POLE_SPOTS), slots: POLE_SLOTS, sag: 0.75, rich: true, transformers: Object.freeze([1, 3, 5, 8, 10]) },
    { road: "西安街277巷口", points: list(at(-109.3, -119.15), at(-102.7, -146.7)), slots: LANE_SLOTS, sag: 0.6, ghost: true },
    { road: "西安街277巷口跨街", points: list(at(-102.7, -146.7), at(-96.1, -109.2)), slots: list(Object.freeze([0, 10.4])), sag: 0.5, ghost: true },
  ),
  road: f({ start: at(-293.2, -112.1), next: at(-226.3, -111.4), laneWidth: 7.4, line: line([-293.2, -112.1], [-284, -112.7], [-226.3, -113.2], [-160, -114.1], [-106.8, -115.5], [-99.9, -115.7], [-94.5, -115.7], [-49.9, -115.5], [87.3, -120.2], [89.8, -120.2], [92.6, -120.5]) }),
  ownCrossings: list(at(-106.8, -115.5), at(-94.5, -115.7), at(-100.2, -121.9), at(-99.1, -108.2)),
  poleFree: list(Object.freeze([-114, -125, -86, -104]), Object.freeze([-90, -113, 92, -104])),
  lampSkip: list(...["西安街", "凱旋七路", "凱旋八街"].map((name) => f({ name, rect: Object.freeze([82, -124, 96, -108]) }))),
  signals: list({ point: at(87.3, -120.2), posts: list({ at: at(88.3, -114.4), yaw: Math.PI / 2 }) }, { added: true, posts: list({ at: at(-92, -110.4), yaw: Math.PI / 2 }) }),
});

const SCOOTER_TINTS = Object.freeze([0x17181a, 0x17181a, 0x17181a, 0x1f2023, 0x1f2023, 0x2b2d30, 0x2b2d30, 0x45484c, 0x6a6e73, 0xa9adb0, 0xe9e9e6, 0xe9e9e6, 0xe9e9e6, 0xe9e9e6, 0x8f2620, 0x2b5da3]);
const row = (points, extra = {}) => f({ line: line(...points), turn: Math.PI / 2, tight: true, pitch: 0.7, tints: SCOOTER_TINTS, ...extra });
export const NORTH_SCOOTERS = list(
  row([[-274, -111.05], [-262, -110.05], [-240, -109.75], [-198, -109.45]]),
  row([[-126.4, -109.9], [-120, -112.0]]),
  row([[-87, -108.75], [-23, -108.6]], { pitch: 0.68 }),
  row([[-21.6, -108.7], [7, -109.2]], { pitch: 0.68 }),
  row([[30, -111.4], [44.6, -112.1]]),
  row([[30, -109.3], [44.6, -109.8]], { coarse: 2, fineEvery: 0, model: "scooter" }),
  row([[30, -107.2], [44.6, -107.5]], { coarse: 2, fineEvery: 0, model: "scooter" }),
  row([[76.6, -113.1], [47, -112.5]], { pitch: 0.85 }),
  row([[82.2, -113.2], [79.0, -113.2]], { pitch: 0.95 }),
);
export const STORE_SCOOTERS = list(row([[-115.2, -120.1], [-110.6, -120.25]], { pitch: 0.75 }));

export const NORTH_KEEP_CLEAR = list({ x: -282.5, z: -103, r: 7.5 }, { x: -100.5, z: -107, r: 7 }, { x: -113, z: -109.5, r: 5 });

const tree = (x, z, kit, scale, dim, extra = {}) => f({ at: at(x, z), kit, scale, dim, free: true, boxed: true, ...extra });
export const NORTH_RAIN_TREE = tree(-118.7, -106.4, "spread", 1.14, 0.3);
const BACK_ROW = Object.freeze([[-108.6, 1.25], [-117.6, 1.35], [-126.6, 1.3], [-135.4, 1.4], [-144.4, 1.25], [-153.4, 1.35]]);
export const NORTH_TREES = list(
  tree(-119.0, -106.2, "banyan", 0.95, 0.34, { squash: 1.2 }),
  ...BACK_ROW.map(([x, scale], index) => tree(x, -91.6 - (index % 3) * 1.1, "round", scale, 0.5)),
  tree(-106.6, -97.2, "round", 0.95, 0.5),
  tree(-132.5, -105.6, "round", 1.25, 0.5),
  tree(-150, -104.8, "round", 1.0, 0.45),
  tree(-165.5, -104.8, "banyan", 1.0, 0.42),
  tree(-171.5, -103.6, "round", 1.0, 0.42),
  tree(-185.6, -104.6, "banyan", 1.2, 0.38),
  tree(-191, -103.8, "round", 1.2, 0.38),
  tree(-199, -104.6, "banyan", 1.0, 0.4),
  tree(-215, -104.8, "banyan", 1.15, 0.38),
  tree(-224.6, -105, "round", 1.35, 0.36),
  tree(-236, -104.8, "banyan", 1.05, 0.38),
  tree(-270.8, -104.8, "canopy", 1.7, 0.55),
  tree(-270.7, -104.7, "round", 1.35, 0.55),
);
