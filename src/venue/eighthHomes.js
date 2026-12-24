import { box } from "../city/landmarkParts.js";
import { QUALITY } from "../quality.js";
import { EIGHTH_FLATS, EIGHTH_TOWER } from "./eighthHomesConfig.js";
import { roofPieces, wallPieces } from "./laneHomes.js";

const LOW = QUALITY.id === "low";
const mid = ([a, b]) => (a + b) / 2;
const size = ([a, b]) => b - a;
const block = (material, x, y, z) => box(material, [size(x), size(y), size(z)], [mid(x), y[0], mid(z)]);
const shell = (home) => [...home.walls.flatMap(wallPieces), ...roofPieces(home)];

function shaftPieces(x) {
  const { out, y, cap } = EIGHTH_TOWER.shaft;
  const boxes = y.map((reach) => block("hospMaroon", x, reach, [-out, 0]));
  if (LOW) return boxes;
  return [...boxes, ...y.map(([, high]) => block("hospMaroon", [x[0] - 0.15, x[1] + 0.15], [high, high + cap.high], [-cap.out, 0]))];
}

export const eighthTowerPieces = () => [...shell(EIGHTH_TOWER), ...EIGHTH_TOWER.shafts.flatMap(shaftPieces)];

function flatDetails() {
  const { ribs, ledges, columns, soffit, recess, floor, next, ring } = EIGHTH_FLATS;
  const whole = [0, ring[1][0]];
  const posts = columns.xs.map((x) => block("flatBrick", [x - columns.size / 2, x + columns.size / 2], [0, soffit], [0, columns.size]));
  const base = [block("concrete", whole, [0, floor], [-0.1, recess]), block("flatShade", whole, [soffit, soffit + 0.1], [0.1, recess]), block("flatBrick", next.x, [0, next.high], next.z)];
  if (LOW) return [...posts, ...base];
  const upright = ribs.xs.map((x) => block("flatRib", [x - ribs.wide / 2, x + ribs.wide / 2], ribs.y, [-ribs.out, 0]));
  return [...posts, ...base, ...upright, ...ledges.ys.map((y) => block("flatRib", whole, [y, y + ledges.high], [-ledges.out, 0]))];
}

export const eighthFlatsPieces = () => (LOW ? [] : [...shell(EIGHTH_FLATS), ...flatDetails()]);
