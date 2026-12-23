import { box, frustum, metricGrid, posed, post } from "../city/landmarkParts.js";
import { QUALITY } from "../quality.js";
import { GREY_HALL as HALL } from "./greyHallConfig.js";

// 規則見 docs/技術規範.md 第 9 節第 214 條「第二輪：深灰樓」。
const LOW = QUALITY.id === "low";
const mid = ([a, b]) => (a + b) / 2;
const size = ([a, b]) => b - a;
const block = (material, x, y, z) => box(material, [size(x), size(y), size(z)], [mid(x), y[0], mid(z)]);

function inner([from, to], every) {
  const count = Math.max(1, Math.round((to - from) / every));
  return Array.from({ length: count - 1 }, (_, index) => from + ((to - from) * (index + 1)) / count);
}

function glazing(x, y, z, glass) {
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

// 斜屋簷：斜面、底面與前緣，外低內高。
function skirtPieces({ x, low, high, out, back }) {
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
  const { low, top, solid, terrace, setback, windows, y } = upper;
  return [
    block(wall, solid, [low, top], [0, depth]),
    block(wall, terrace, [low, top], [setback, depth]),
    ...battens(solid, [low, top], 0, windows),
    ...windows.flatMap((x) => glazing(x, y, 0, HALL.lit)),
    ...glazing([terrace[0] + 0.4, terrace[1] - 0.6], [low + 0.35, top - 0.5], setback, HALL.glass),
    block(HALL.batten.material, deck.x, deck.y, deck.z),
  ];
}

function loftFloor() {
  const { wall, loft } = HALL;
  const side = glazing([1.5, loft.depth - 1.5], loft.y, 0, HALL.lit).map((item) => posed(item, { yaw: Math.PI / 2, at: [loft.x[0], 0, loft.depth] }));
  return [block(wall, loft.x, [loft.low, loft.top], [0, loft.depth]), ...battens(loft.x, [loft.low, loft.top], 0, loft.windows), ...loft.windows.flatMap((x) => glazing(x, loft.y, 0, HALL.lit)), ...side];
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
  return [...groundFloor(), ...upperFloor(), ...loftFloor(), ...HALL.skirts.flatMap(skirtPieces), ...parasolPieces(), ...frontPieces()];
}
