import { box, frustum, metricGrid, posed, post } from "../city/landmarkParts.js";
import { QUALITY } from "../quality.js";
import { GREY_HALL as HALL } from "./greyHallConfig.js";
import { greyLanePieces } from "./greyHallLane.js";

const LOW = QUALITY.id === "low";
const mid = ([a, b]) => (a + b) / 2;
const size = ([a, b]) => b - a;
export const block = (material, x, y, z) => box(material, [size(x), size(y), size(z)], [mid(x), y[0], mid(z)]);

function inner([from, to], every) {
  const count = Math.max(1, Math.round((to - from) / every));
  return Array.from({ length: count - 1 }, (_, index) => from + ((to - from) * (index + 1)) / count);
}

export function glazing(x, y, z, glass) {
  const { width, deep, every, material } = HALL.sash;
  const front = [z - deep, z];
  const bars = inner(x, LOW ? every * 2 : every).map((at) => block(material, [at - width / 2, at + width / 2], y, front));
  const rims = LOW ? [] : [y[0], y[1] - width].map((low) => block(material, x, [low, low + width], front));
  return [block(glass, x, y, [z - deep / 2, z + 0.02]), ...bars, ...rims];
}

function battens(x, y, z, holes) {
  if (LOW) return [];
  const { every, width, out, material } = HALL.batten;
  return inner(x, every).filter((at) => holes.every(([a, b]) => at < a || at > b)).map((at) => block(material, [at - width / 2, at + width / 2], y, [z - out, z]));
}

export function skirtPieces({ x, low, high, out, back }) {
  const { material, soffit, lip } = HALL.skirt;
  const slope = metricGrid(material, [[[x[0], low + lip, -out], [x[1], low + lip, -out]], [[x[0], high, back], [x[1], high, back]]], [0, 1, -1]);
  const under = metricGrid(soffit, [[[x[0], low, -out], [x[1], low, -out]], [[x[0], low, back], [x[1], low, back]]], [0, -1, 0]);
  const ends = [[x[0], -1], [x[1], 1]].map(([at, side]) => metricGrid(material, [[[at, low, -out], [at, low, back]], [[at, low + lip, -out], [at, high, back]]], [side, 0, 0]));
  return [slope, under, ...ends, block(material, x, [low, low + lip], [-out - 0.04, -out])];
}

function groundFloor() {
  const { length, depth, wall, ground } = HALL;
  return [
    block(wall, [0, length], [0, ground.top], [0, depth]),
    ...battens([0, length], [0, 3.2], 0, ground.glazed),
    ...ground.glazed.flatMap((x, index) => glazing(x, ground.y, 0, index % 2 === 0 ? HALL.glass : HALL.lit)),
  ];
}

function upperFloor() {
  const { depth, wall, upper, deck } = HALL;
  const { low, top, terrace, setback, wing } = upper;
  return [
    block(wall, terrace, [low, top], [setback, depth]),
    ...glazing([wing.x[1], terrace[1] - 0.6], [low + 0.35, top - 0.5], setback, HALL.glass),
    block(wall, wing.x, [low, top], wing.z),
    ...glazing([wing.x[0] + 0.3, wing.x[1] - 0.3], [low + 0.35, top - 0.3], wing.z[0], HALL.glass),
    block(HALL.batten.material, deck.x, deck.y, deck.z),
  ];
}

function loftFloor() {
  const { wall, loft } = HALL;
  const front = [...battens(loft.x, [loft.low, loft.top], 0, loft.windows), ...loft.windows.flatMap((x) => glazing(x, loft.y, 0, HALL.lit))].map((item) => posed(item, { yaw: 0, at: [0, 0, loft.z[0]] }));
  const side = glazing([1.5, size(loft.z) - 1.5], loft.y, 0, HALL.lit).map((item) => posed(item, { yaw: Math.PI / 2, at: [loft.x[0], 0, loft.z[1]] }));
  return [block(wall, loft.x, [loft.low, loft.top], loft.z), ...front, ...side];
}

function parasolPieces() {
  if (LOW) return [];
  const { xs, z, foot, pole, rise, half, material, poleMaterial } = HALL.parasols;
  return xs.flatMap((x) => [post(poleMaterial, 0.03, pole, [x, foot, z], 6), frustum(material, [half * 2, half * 2], [0.1, 0.1], rise, [x, foot + pole, z])]);
}

function frontPieces() {
  const { terraceWall: wall, plaza } = HALL;
  return [block(plaza.material, plaza.x, [0, plaza.lift], plaza.z), ...wall.runs.map((x) => block(wall.material, x, [0, wall.height], [wall.z, wall.z + wall.thick]))];
}

export function greyHallPieces() {
  return [...groundFloor(), ...upperFloor(), ...loftFloor(), ...greyLanePieces(), ...HALL.skirts.flatMap(skirtPieces), ...parasolPieces(), ...frontPieces()];
}
