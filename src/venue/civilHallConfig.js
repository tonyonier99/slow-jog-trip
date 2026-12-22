// 規則見 docs/技術規範.md 第 9 節第 178 條「第二輪」（土木水利館樓前高台、北側木棧步道、樹與字牌；本體在 city/civilHallFaceConfig.js）。
import { CIVIL_TERRACE, CIVIL_TOWER } from "../city/civilHallFaceConfig.js";

const at = (x, z) => Object.freeze([x, z]);
const pair = (a, b) => Object.freeze([a, b]);
const line = (...points) => Object.freeze(points.map(([x, z]) => at(x, z)));
const list = (...items) => Object.freeze(items);
const f = (spec) => Object.freeze(spec);

export const CIVIL_WALK = f({
  deck: f({ x: pair(-262, -245), z: pair(-35.7, -30.7) }),
  curb: f({ width: 0.14, height: 0.1 }),
  north: f({ x: pair(-262, -248.6), z: pair(-39.4, -35.7), soil: 0.12 }),
  south: f({ x: pair(-262, -245), z: pair(-30.7, -29.35), soil: 0.12 }),
  arc: f({ x: pair(-260.4, -252.2), height: 0.82, power: 0.55, thick: 0.2, pieces: 14 }),
  wall: f({ x: pair(-262, -222.7), z: pair(-29.35, -29.15), heights: list(pair(-262, 0.95), pair(-243, 0.95), pair(-238, 0.6), pair(-222.7, 0.6)), soil: 0.12 }),
  back: pair(-29.15, -26.8),
  fence: f({ x: pair(-258.6, -222.6), z: -27.45, y: pair(0.35, 2.85), slats: 13, slat: 0.145, thick: 0.05, post: 0.1, every: 2.4 }),
  flowers: f({ beds: list(f({ x: pair(-261, -249.4), z: pair(-37.6, -35.95), count: 110 }), f({ x: pair(-261, -245.6), z: pair(-30.45, -29.5), count: 90 })), y: pair(0.5, 0.68), size: pair(0.07, 0.15), look: "mosRed" }),
});

const CIVIL_LEAF = 0xdfe8c4;
const T = CIVIL_TERRACE;
const TOWER_SOLID = line([-222.0, -31.0], [-217.6, -31.0], [-217.6, -28.3], [-222.0, -28.3]);
const tree = (x, z, kit, scale, extra = {}) => f({ at: at(x, z), kit, scale, ...extra });

export const CIVIL_HALL = f({
  view: 130,
  bedView: 42,
  name: f({ at: at(CIVIL_TOWER.centre, CIVIL_TOWER.pier.z), lift: CIVIL_TOWER.name.lift }),
  pads: f({ steps: T.steps, floor: T.floor, wing: T.wing, high: T.height }),
  solids: list(TOWER_SOLID),
  stops: list(
    line([-217.7, -31.45], [-215.4, -31.45], [-215.4, -33.2]),
    line([-210.15, -33.5], [-205.85, -33.25], [-205.85, -26.0]),
    line([-262, -35.7], [-248.6, -35.7], [-248.6, -39.4]),
    line([-262, -30.7], [-245, -30.7], [-245, -29.3], [-222.6, -29.3], [-222.6, -28.3]),
  ),
  terraceHedge: f({ line: line([-209.4, -33.75], [-206.2, -33.75]), scale: 0.55, lift: 0, tint: CIVIL_LEAF }),
  hedges: f({
    fern: f({ line: line([-261.5, -38.55], [-249.2, -38.55]), scale: 1.55, lift: 0, tint: CIVIL_LEAF }),
    flowerNorth: f({ line: line([-261.6, -36.5], [-249, -36.5]), scale: 0.78, lift: 0, tint: CIVIL_LEAF }),
    flowerSouth: f({ line: line([-261.6, -30.0], [-245.5, -30.0]), scale: 0.75, lift: 0, tint: CIVIL_LEAF }),
    shrub: f({ line: line([-261.6, -28.45], [-222.9, -28.45]), scale: 1.35, lift: 0, tint: CIVIL_LEAF }),
  }),
  trees: list(
    tree(-225.4, -39.0, "canopy", 1.45, { dim: 0.7, squash: 1.1 }),
    tree(-224.4, -33.4, "canopy", 1.2, { dim: 0.55, squash: 1.15 }),
    tree(-238.6, -36.9, "canopy", 1.05, { dim: 0.62 }),
    tree(-250.4, -37.3, "canopy", 1.1, { dim: 0.66 }),
    tree(-199.6, -31.6, "canopy", 1.6, { dim: 0.38, squash: 1.35 }),
    tree(-199.0, -19.6, "canopy", 1.75, { dim: 0.36, squash: 1.35 }),
    tree(-196.2, -40.8, "canopy", 1.9, { dim: 0.5, squash: 1 }),
  ),
  palms: f({
    royal: f({ from: at(-206.2, -36.2), to: at(-206.1, -36.3) }),
    fan: f({ from: at(-250.9, -30.05), to: at(-236.4, -30.05), count: 3, scale: 0.3 }),
  }),
});
