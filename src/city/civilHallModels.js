// 規則見 docs/技術規範.md 第 9 節第 178 條「第二輪」（土木水利館專屬建模：直接用遊戲座標的零件，併進大樓本身的網格，不多繪製次數）。
import { CIVIL_COLORS, CIVIL_FACES, CIVIL_PIPES } from "./civilHallFaceConfig.js";
import { facesExtras, facesMass } from "./civilHallFaces.js";
import { frontExtras, porchMass, terraceMass, towerMass } from "./civilHallTower.js";
import { walkMass } from "../venue/civilWalk.js";
import { merge } from "./xuesiHallParts.js";

const spot = Object.freeze({ near: CIVIL_FACES.near, span: Object.freeze([0, 0]), fixed: true });
const world = (parts, extra = {}) => Object.freeze({ kind: "world", ...spot, ...parts, ...extra });
const [X, Z] = CIVIL_FACES.near;

// struts 的座標是沿牆距離、高度、離牆距離；near 就在北牆上，直接用 x、z 差換算。
function slopePipe() {
  const { from, to, size } = CIVIL_PIPES.slope;
  const local = ([x, y, z]) => Object.freeze([X - x, y, Z - z]);
  return Object.freeze({ kind: "struts", ...spot, struts: Object.freeze([Object.freeze({ from: local(from), to: local(to) })]), size, color: CIVIL_COLORS.pipe, fullOnly: true });
}

export const CIVIL_HALL_MODELS = Object.freeze([
  world(merge(facesMass(), towerMass(), porchMass(), terraceMass(), walkMass())),
  world(merge(facesExtras(), frontExtras()), { fullOnly: true }),
  slopePipe(),
]);
