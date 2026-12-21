// 規則見 docs/技術規範.md 第 9 節第 178 條（土木水利館專屬建模）。
const at = (x, z) => Object.freeze([x, z]);
const pair = (a, b) => Object.freeze([a, b]);
const ring = (...points) => Object.freeze(points.map(([x, z]) => at(x, z)));

const MAIN = at(-237.65, -26.0);
const WING = at(-211.3, -31.4);
const EAST = at(-206.1, -16.4);
const TOWER = Object.freeze({ span: pair(-21.3, -17.3), east: pair(-21.3, -19.9), slot: pair(-19.9, -18.7), west: pair(-18.7, -17.3) });
const SILLS = Object.freeze([4.2, 7.8, 11.4, 15.0]);
const SLATS = Object.freeze(Array.from({ length: 8 }, (_, index) => 0.2 + index * 0.28));

export const CIVIL_HALL = Object.freeze({
  anchors: Object.freeze({ main: MAIN, wing: WING, east: EAST }),
  colors: Object.freeze({ tower: 0xe8e7e1, wall: 0xd3d2cc, ledge: 0xc9c8c2, glass: 0x4e5a62, door: 0x6b3d2e, doorGlass: 0x2a2d2f, step: 0xb5b3ad, slat: 0x7b4b33, tank: 0xc3c7c9, tankLeg: 0x6d7072 }),
  tower: Object.freeze({
    ...TOWER,
    body: Object.freeze({ y: pair(0, 21.2), out: pair(0, 5.2) }),
    piers: Object.freeze({ y: pair(0, 22.4), out: pair(0, 5.9) }),
    glass: Object.freeze({ y: pair(2.9, 20.6), out: pair(5.2, 5.26), rows: 6, bar: 0.1 }),
    door: Object.freeze({ frame: pair(0, 2.6), glass: pair(0, 2.4), inset: 0.2, out: pair(5.2, 5.3), glassOut: pair(5.3, 5.34) }),
    steps: Object.freeze({ span: pair(-21.6, -17.0), count: 3, rise: 0.15, run: 0.34, from: 5.9 }),
  }),
  lit: Object.freeze({ at: at(-218.35, -25.82), yaw: Math.PI - 0.0092, look: "civilWhite", tint: 0xf3f2ed, roughness: 0.85, glow: 0.25, proud: 0.04, strips: Object.freeze([pair(2.6, 2.9), pair(20.6, 21.2)]) }),
  wingRoof: Object.freeze({ span: pair(-6.3, 5.3), y: pair(18.1, 18.6), out: pair(-0.5, 1.2) }),
  cornerRoof: Object.freeze({ span: pair(11.5, 16.0), y: pair(18.1, 18.6), out: pair(-0.5, 1.2) }),
  eave: Object.freeze({ span: pair(-17.3, 21.75), y: pair(18.0, 19.0), out: pair(0, 0.45) }),
  sills: Object.freeze({ levels: SILLS, thick: 0.18, out: pair(0, 0.3), main: pair(-17.3, 21.7), wing: pair(-5.0, 5.0) }),
  fence: Object.freeze({ span: pair(3.35, 21.15), levels: SLATS, thick: 0.15, out: pair(0.28, 0.34) }),
  tanks: Object.freeze([Object.freeze({ s: 12, t: -6 }), Object.freeze({ s: -14, t: -7 })]),
  tank: Object.freeze({ y: 18.6, size: Object.freeze([2.4, 1.5, 2.4]), legs: 0.7, leg: 0.14 }),
  name: Object.freeze({ at: at(-217.05, -31.95), lift: 16.6 }),
  ground: Object.freeze({
    view: 120,
    planter: ring([-258.4, -26.6], [-258.4, -29.4], [-241.5, -29.4], [-241.5, -26.6]),
    planterLook: "boardFace",
  }),
  pad: Object.freeze({ at: at(-218.3, -32.41), yaw: 0, x: pair(-2.3, 2.3), z: pair(-0.51, 0.51), low: 0, high: 0.45, steps: 3, lowSide: -1 }),
  solid: ring([-220.35, -31.9], [-216.35, -31.9], [-216.35, -26.0], [-220.35, -26.0]),
  trees: Object.freeze([
    Object.freeze({ at: at(-223, -35.5), kit: "canopy", scale: 1.5 }),
    Object.freeze({ at: at(-195, -37.5), kit: "canopy", scale: 2.0, squash: 1.9 }),
    Object.freeze({ at: at(-199.5, -26), kit: "canopy", scale: 2.5, squash: 1.8 }),
    Object.freeze({ at: at(-200.5, -16.5), kit: "canopy", scale: 2.4, squash: 1.8 }),
    Object.freeze({ at: at(-199.5, -7), kit: "canopy", scale: 2.5, squash: 1.8 }),
  ]),
});
