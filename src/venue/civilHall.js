import { CIVIL_HALL } from "./civilHallConfig.js";

// 規則見 docs/技術規範.md 第 9 節第 178 條（土木水利館專屬建模：零件是頂點色方塊，併進大樓本身的網格，照實際公尺不換算）。
const H = CIVIL_HALL;
const C = H.colors;
const T = H.tower;
const NORTH = Math.PI;
const fixed = (spec) => Object.freeze({ ...spec, fixed: true });
const panel = (near, span, y, out, color) => fixed({ kind: "panel", near, span, y, out, color });

function towerModels() {
  const near = H.anchors.main;
  const { door } = T;
  const inner = [T.slot[0] + door.inset, T.slot[1] - door.inset];
  return [
    panel(near, T.span, T.body.y, T.body.out, C.tower),
    panel(near, T.east, T.piers.y, T.piers.out, C.tower),
    panel(near, T.west, T.piers.y, T.piers.out, C.tower),
    fixed({ kind: "grid", near, span: T.slot, y: T.glass.y, out: T.glass.out, glass: C.glass, barColor: C.tower, bar: T.glass.bar, cols: 1, rows: T.glass.rows }),
    panel(near, T.slot, door.frame, door.out, C.door),
    panel(near, inner, door.glass, door.glassOut, C.doorGlass),
    fixed({ kind: "steps", near, ...T.steps, color: C.step }),
  ];
}

function roofModels() {
  const { anchors, wingRoof, cornerRoof, eave, tank } = H;
  return [
    panel(anchors.wing, wingRoof.span, wingRoof.y, wingRoof.out, C.wall),
    panel(anchors.east, cornerRoof.span, cornerRoof.y, cornerRoof.out, C.wall),
    panel(anchors.main, eave.span, eave.y, eave.out, C.wall),
    ...H.tanks.map(({ s, t }) => fixed({ kind: "tank", near: anchors.main, span: [s, s], t, y: tank.y, size: tank.size, legs: tank.legs, leg: tank.leg, color: C.tank, legColor: C.tankLeg, fullOnly: true })),
  ];
}

function bandModels() {
  const { anchors, sills, fence } = H;
  const ledges = (near, span) => fixed({ kind: "ledges", near, span, levels: sills.levels, thick: sills.thick, out: sills.out, color: C.ledge, fullOnly: true });
  return [
    ledges(anchors.main, sills.main),
    ledges(anchors.wing, sills.wing),
    fixed({ kind: "ledges", near: anchors.main, span: fence.span, levels: fence.levels, thick: fence.thick, out: fence.out, color: C.slat }),
  ];
}

export const civilHallModels = () => Object.freeze([...towerModels(), ...roofModels(), ...bandModels()]);

const TOWER_MID = (T.span[0] + T.span[1]) / 2;

function litCube([s0, s1], [y0, y1], depth) {
  const { look, proud } = H.lit;
  const deep = depth + proud;
  return Object.freeze({ material: look, size: [s1 - s0 + 2 * proud, y1 - y0 + proud, deep], from: [(s0 + s1) / 2 - TOWER_MID, y0, deep / 2] });
}

function towerCubes() {
  const { at, yaw, strips } = H.lit;
  const parts = [
    litCube(T.east, T.piers.y, T.piers.out[1]),
    litCube(T.west, T.piers.y, T.piers.out[1]),
    ...strips.map((y) => litCube(T.slot, y, T.body.out[1])),
  ];
  return Object.freeze([Object.freeze({ at, yaw, parts: Object.freeze(parts) })]);
}

export function civilGroundSite() {
  const { ground, name } = H;
  return Object.freeze({
    view: ground.view,
    cubes: towerCubes(),
    plates: Object.freeze([Object.freeze({ key: "civilName", at: name.at, yaw: NORTH })]),
    planters: Object.freeze([Object.freeze({ ring: ground.planter, look: ground.planterLook })]),
  });
}

export const civilStepPad = () => H.pad;
export const civilTowerSolid = () => H.solid;
export const civilTrees = () => H.trees;
