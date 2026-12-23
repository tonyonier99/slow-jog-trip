import { CIVIL_COLORS, CIVIL_FACES, CIVIL_PIPES } from "./civilHallFaceConfig.js";
import { facesExtras, facesMass } from "./civilHallFaces.js";
import { frontExtras, porchMass, terraceMass, towerMass } from "./civilHallTower.js";
import { walkMass } from "../venue/civilWalk.js";
import { merge } from "./xuesiHallParts.js";

const spot = Object.freeze({ near: CIVIL_FACES.near, span: Object.freeze([0, 0]), fixed: true });
const world = (parts, extra = {}) => Object.freeze({ kind: "world", ...spot, ...parts, ...extra });
const [X, Z] = CIVIL_FACES.near;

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
