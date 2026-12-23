import { box } from "../city/landmarkParts.js";
import { QUALITY } from "../quality.js";
import { TEAL_HALL as HALL } from "./tealHallConfig.js";

const LOW = QUALITY.id === "low";
const mid = ([a, b]) => (a + b) / 2;
const size = ([a, b]) => b - a;
const block = (material, x, y, z) => box(material, [size(x), size(y), size(z)], [mid(x), y[0], mid(z)]);

const SIDES = Object.freeze([
  Object.freeze({ length: HALL.length, at: (s, t) => [s, [-t[1], -t[0]]] }),
  Object.freeze({ length: HALL.depth, at: (s, t) => [[HALL.length + t[0], HALL.length + t[1]], s] }),
  Object.freeze({ length: HALL.length, at: (s, t) => [s, [HALL.depth + t[0], HALL.depth + t[1]]] }),
  Object.freeze({ length: HALL.depth, at: (s, t) => [[-t[1], -t[0]], s] }),
]);

function onSide({ at }, material, s, y, t) {
  const [x, z] = at(s, t);
  return block(material, x, y, z);
}

function marks(length, every) {
  const count = Math.max(1, Math.round(length / every));
  return Array.from({ length: count + 1 }, (_, index) => (length * index) / count);
}

const centred = (at, wide, length) => {
  const middle = Math.min(length - wide / 2, Math.max(wide / 2, at));
  return [middle - wide / 2, middle + wide / 2];
};

function glassSide(side) {
  const { y, inset, every, lowEvery, transom, post, pier, pierEvery, tones } = HALL.glass;
  const stops = marks(side.length, LOW ? lowEvery : every);
  const panes = stops.slice(1).map((to, index) => onSide(side, tones[index % tones.length], [stops[index], to], y, [-inset - 0.04, -inset]));
  const posts = stops.map((at, index) => {
    const [wide, deep] = index % pierEvery === 0 ? pier : post;
    return onSide(side, "tealPost", centred(at, wide, side.length), y, [-inset, deep - inset]);
  });
  const rails = LOW ? [] : [transom, y[0]].map((low) => onSide(side, "tealPost", [0, side.length], [low, low + post[0]], [-inset, post[1] - inset]));
  return [...panes, ...posts, ...rails];
}

function wallSide(side) {
  const { top, seams, seam, sill } = HALL.wall;
  if (LOW) return [];
  const lines = seams.map((low) => onSide(side, "tealSeam", [0, side.length], [low, low + seam[0]], [0, seam[1]]));
  return [...lines, onSide(side, "tealWall", [0, side.length], [top, top + sill[0]], [-HALL.glass.inset, sill[1]])];
}

function bandSide(side) {
  const { band, eave } = HALL;
  const reach = [-band.out, side.length + band.out];
  const strip = onSide(side, band.material, reach, band.y, [band.out - band.thick, band.out]);
  const lip = onSide(side, eave.material, [-eave.out, side.length + eave.out], eave.y, [-HALL.glass.inset, eave.out]);
  return [strip, lip];
}

function boardPieces() {
  const { z, thick, material } = HALL.board;
  return HALL.boards.map(({ x, size: [wide, high], low }) => block(material, [x - wide / 2, x + wide / 2], [low, low + high], [z - thick, z]));
}

export function tealHallPieces() {
  const { length, depth, wall, glass, roof, roofHouse } = HALL;
  const inside = [[glass.core, length - glass.core], [glass.core, depth - glass.core / 2]];
  return [
    block(wall.material, [0, length], [0, wall.top], [0, depth]),
    block("concrete", inside[0], [wall.top, glass.y[1]], inside[1]),
    block("concrete", [0, length], [glass.y[1], roof], [0, depth]),
    ...SIDES.flatMap((side) => [...wallSide(side), ...glassSide(side), ...bandSide(side)]),
    block(roofHouse.material, roofHouse.x, roofHouse.y, roofHouse.z),
    ...(LOW ? [] : boardPieces()),
  ];
}
