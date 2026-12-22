// 文華創意中心朝校內那一面與南端；座標同 mosGateConfig.js（x 往南、z 往文華路為正，校內是負的 z）。
// 規則見 docs/技術規範.md 第 9 節第 196 條。
const at = (x, z) => Object.freeze([x, z]);
const pair = (a, b) => Object.freeze([a, b]);
const list = (...items) => Object.freeze(items.map((item) => (typeof item === "object" ? Object.freeze(item) : item)));
const f = (spec) => Object.freeze(spec);

const FACE = -9.8;
const BODY = -6.5;
const FLOOR = 4.7;

export const MOS_CAMPUS = f({
  looks: f({ concrete: "mosCampusWall", wall: "mosOldWall", dark: "mosTile", steel: "mosSteelPale", frame: "mosSteel", roof: "mosCampusGlass" }),
  slope: f({ x: pair(-5, 12.4), z: pair(-17.5, BODY), lines: list(-1.4, 3.2, 7.8), cross: list(-9.8, -13.6), line: 0.1, skin: 0.012, wall: f({ x: pair(12.4, 12.75), z: pair(-17.2, -7), h: pair(0.5, 1.8) }) }),
  box: f({
    x: pair(-0.3, 12.2), y: pair(4.3, 10.15), z: pair(FACE, -5), coping: pair(0.12, 0.06),
    joints: f({ rows: list(5.5, 6.7, 7.9, 9.1), cols: 9, width: 0.035 }),
    holes: f({ y: 4.78, size: 0.11, xs: list(0.5, 1.25, 10.5, 11.4) }),
    shadow: f({ thick: 0.05, inset: 0.25 }),
  }),
  piers: list({ x: pair(11.5, 12.2), z: pair(-7.9, -7.2) }),
  north: f({
    x: pair(-10.8, -0.3), slabs: list(pair(4.3, FLOOR), pair(8.5, 9.3)), z: pair(FACE, -5),
    store: f({ x: pair(-10.8, -5.05), y: pair(0, 4.4), z: pair(-12.1, -5) }),
    landing: f({ x: pair(-10.8, -5.65), z: pair(-14.2, FACE), y: pair(4.4, FLOOR) }),
    glass: f({ x: pair(-10.7, -0.35), y: pair(FLOOR, 8.5), z: -7.2, cols: 7, rows: list(0.72) }),
    upper: f({ x: pair(-10.8, -0.3), y: pair(9.3, 10.9), z: pair(-7.2, -7) }),
    fascia: f({ x: pair(-10.8, -5.4), y: pair(10.4, 11.5), z: pair(FACE, -7) }),
    rails: list({ x: pair(-5.6, -0.4), z: -9.7, y: FLOOR, height: 1.1, every: 0.32, bar: 0.05 }, { x: pair(-10.7, -0.4), z: -9.7, y: 9.3, height: 1.1, every: 0.65, bar: 0.05 }),
    landingRail: f({ x: pair(-10.7, -5.65), z: -14.1, y: FLOOR, height: 1.1, every: 0.32, bar: 0.05 }),
    sheet: f({ x: pair(-10.7, -0.4), y: pair(9.45, 10.25), z: -9.68 }),
  }),
  stair: f({ x: pair(2.2, -5.65), z: pair(-14.2, -12.2), base: 0.5, top: FLOOR, steps: 25, rail: 1.0, bar: 0.05, every: 0.35, arch: f({ centre: -7.3, radius: 3.2, rise: 3.35, parts: 12 }), end: -10.8, wall: 0.25, stringer: 0.18 }),
  canopy: f({ x: pair(-5.6, 57), z: pair(-12.4, -6.6), low: 10.85, slope: 0.14, ribs: 31, rib: pair(0.1, 0.22), purlins: list(-6.7, -8.6, -10.5), purlin: pair(0.14, 0.24), edge: pair(0.12, 0.2), thick: 0.02, south: f({ x: pair(37.4, 57), z: -2.6 }) }),
  deck: f({ x: pair(12.2, 51.5), y: pair(3.85, 5.0), z: pair(FACE, BODY), rail: f({ x: pair(15.4, 51.4), z: -9.7, y: 5.0, height: 1.05, every: 0.6, bar: 0.05 }), posts: list(20, 28, 36, 44, 50.8), room: f({ x: pair(29.9, 52.3), z: pair(-8.65, -6.1), thick: 0.12, y: pair(0.9, 3.2), windows: list(pair(31.5, 36.2), pair(38, 42.7), pair(45.4, 50.1)) }), post: f({ z: -9.2, radius: 0.26, sides: 12 }) }),
  bay: f({ glass: f({ x: pair(12.25, 15.3), y: pair(5.0, 8.65), z: -8.3, cols: 3 }), wall: pair(15.3, 15.6), roof: f({ x: pair(12.2, 17.2), y: pair(8.65, 9.9), z: pair(FACE, BODY) }) }),
  windows: list({ x: pair(17.8, 24.2), y: pair(5.05, 8.3), cols: 5 }, { x: pair(26, 34), y: pair(5.05, 8.3), cols: 6 }, { x: pair(38, 49.8), y: pair(5.05, 8.3), cols: 9 }),
  drumWindow: f({ x: pair(5.6, 13.1), y: pair(1.75, 4.0), z: -6.56, cols: 6, rows: list(0.7) }),
  windowZ: -6.54,
  planter: f({ x: pair(14.4, 28), z: pair(-10.9, -9.9), height: 0.95, rim: 0.14, soil: 0.8, back: f({ x: pair(13.2, 15.2), y: pair(0, 2.5), z: pair(-9.4, -9.2) }) }),
  south: f({
    ramp: f({ x: pair(52.3, 57.6), mouth: pair(-14.9, -10.3), hood: f({ x: pair(45, 52.3), z: pair(-15.6, -9.9), y: 1.35 }), door: 0.75, curb: f({ width: 0.3, h: pair(0.75, 0.15) }), skin: 0.02, bar: f({ y: pair(0.95, 1.13), z: pair(-13.6, -11.6) }) }),
    roof: f({ x: pair(51.5, 55.4), y: pair(8.75, 9.75), z: pair(-8.6, -2.4) }),
    floor: f({ x: pair(51.5, 55.4), y: pair(4.4, FLOOR), z: pair(-8.6, -5.4) }),
    flight: f({ x: pair(53.5, 55.3), from: 1.6, to: -5.4, base: 0, top: FLOOR, steps: 27, wall: 1.0 }),
    columns: list(at(55.0, -8.2), at(52.6, -8.2)),
    column: f({ radius: 0.24, sides: 12 }),
    planter: f({ x: pair(51.6, 55.8), y: pair(0, 1.15), z: pair(-9.7, -5.6) }),
    braces: list({ from: Object.freeze([55, 6.9, -8.2]), to: Object.freeze([55, 8.8, -3.4]) }),
    arch: f({ foot: at(55.6, -25.6), height: 6.4, reach: 2.6, parts: 9, width: 0.55, thick: 0.16 }),
  }),
  hedges: list({ from: at(15.0, -10.4), to: at(27.4, -10.4), scale: 0.8, lift: 0.75 }),
  hedgeTint: 0xc4d0a0,
  stops: f({ every: 0.55, radius: 0.28 }),
});
