// 規則見 docs/技術規範.md 第 9 節第 41 條。
const at = (x, z) => Object.freeze([x, z]);
const span = (from, to) => Object.freeze([from, to]);
const line = (...points) => Object.freeze(points.map(([x, z]) => at(x, z)));

export const SCHOOL_PAINT = Object.freeze({
  texture: "white_stucco_02",
  meters: 2.5,
  roughness: 0.82,
  colors: Object.freeze({
    salmon: 0xe6c2b6,
    concrete: 0xbdbab2,
    white: 0xe9e8e3,
    metal: 0x5a5e62,
    glass: 0x34424c,
    roofGreen: 0xb9cdc2,
    poolPanel: 0x6f9cc0,
  }),
});

export const SCHOOL_BARS = Object.freeze({ color: 0xf0efea, pitch: 0.12, wire: 0.28, far: Object.freeze([0.25, 0.6]), opacity: 0.97, roughness: 0.55, metalness: 0.2, diagonal: false, bars: true });

export const GYM_HALL = Object.freeze({
  base: 0.6,
  plinth: 0.1,
  wall: 10,
  rise: 2.2,
  eave: 0.9,
  roofThick: 0.18,
  gutter: Object.freeze([0.28, 0.3]),
  ridge: Object.freeze([0.18, 0.5]),
  pilaster: Object.freeze({ every: 6.2, width: 0.6, out: 0.3 }),
  clerestory: Object.freeze({ low: 6.4, high: 8.6, inset: 1.2, out: 0.06, mullionEvery: 2, mullion: 0.09 }),
  windows: Object.freeze({ low: 1.3, high: 2.8, width: 3, out: 0.05, every: 6.2 }),
  doors: Object.freeze({ width: 3.2, height: 3.1, out: 0.06 }),
});

export const POOL_HALL = Object.freeze({
  wall: 1.2,
  wallThick: 0.25,
  eave: 6,
  rise: 2.6,
  bay: 14.5,
  out: 0.6,
  roofThick: 0.12,
  column: 0.3,
  columnEvery: 6,
  panel: Object.freeze({ low: 1.2, high: 5.9, out: 0.08 }),
  girt: Object.freeze({ at: 3.6, size: 0.14 }),
  valley: Object.freeze([0.4, 0.3]),
  annex: Object.freeze({ height: 7.2, band: Object.freeze([4.2, 5.6]), out: 0.05, cap: 0.2 }),
  shed: Object.freeze({ height: 4.2, fall: 0.6, out: 0.5, thick: 0.15, windows: Object.freeze({ low: 1.2, high: 2.5, width: 2.4, out: 0.05, every: 4.5 }) }),
});

export const SCHOOL_FENCE = Object.freeze({
  curb: Object.freeze([0.25, 0.5]),
  height: 1.8,
  postEvery: 2.5,
  post: 0.09,
  rail: 0.06,
  stopEvery: 1,
  radius: 0.35,
});

export const GATE_PILLAR = Object.freeze({
  size: Object.freeze([0.8, 2.6, 0.8]),
  cap: Object.freeze({ out: 0.08, thick: 0.18 }),
  plate: Object.freeze({ size: Object.freeze([0.62, 0.9, 0.04]), lift: 1.2 }),
  radius: 0.6,
});

export const GUARD_HUT = Object.freeze({ size: Object.freeze([3.2, 2.7]), base: 1, glass: 1.35, band: 0.45, roof: Object.freeze({ out: 0.3, thick: 0.18 }) });

export const PARKED_GATE = Object.freeze({ height: 1.5, tube: 0.07, clearance: 0.12, stile: 0.1, stand: Object.freeze([0.35, 1.7, 0.35]), stopEvery: 0.6, radius: 0.15 });

export const SCHOOL_FRONT = Object.freeze({
  meilun: Object.freeze({
    halls: Object.freeze([
      Object.freeze({ kind: "gym", at: at(127.8, -154.7), toward: at(165.8, -203.5), depth: 31.15 }),
      Object.freeze({ kind: "pool", at: at(175.1, -123.7), toward: at(108.4, -45.3), hall: Object.freeze({ x: span(6.7, 64.8), z: span(0, 27.8) }), annex: Object.freeze({ x: span(0, 6.7), z: span(0, 18.3) }), shed: Object.freeze({ x: span(64.8, 103), z: span(0, 13.4) }) }),
    ]),
    fences: Object.freeze([
      Object.freeze({ line: line([1.6, -133.6], [18.1, -155.8], [72.5, -223.9], [101.4, -260.8]) }),
      Object.freeze({ line: line([106.9, -267.8], [111.8, -274.1]) }),
      Object.freeze({ line: line([105.2, -34.3], [225.0, -163.1], [299.1, -243.2]) }),
    ]),
    huts: Object.freeze([Object.freeze({ at: at(102.9, -256.3), yaw: 2.478 })]),
    parked: Object.freeze([Object.freeze({ from: at(101.6, -259.7), to: at(96.8, -253.7) })]),
    pillars: Object.freeze([Object.freeze({ at: at(101.4, -260.8), yaw: 2.478, plate: true }), Object.freeze({ at: at(106.9, -267.8), yaw: 2.478, plate: false })]),
  }),
});

export const SCHOOL_REPLACES = Object.freeze({ meilun: Object.freeze(["體育館", "亞緻會館游泳池"]) });
