import { beam, box, post } from "../city/landmarkParts.js";
import { QUALITY } from "../quality.js";
import { COLONNADE } from "./coastGardenConfig.js";

const LOW = QUALITY.id === "low";
const block = (material, [s0, s1], [y0, y1], [o0, o1]) => box(material, [s1 - s0, y1 - y0, o1 - o0], [(s0 + s1) / 2, y0, -(o0 + o1) / 2]);
const along = (from, to, step) => {
  const count = Math.max(1, Math.round((to - from) / step));
  return Array.from({ length: count + 1 }, (_, index) => from + ((to - from) * index) / count);
};

function trussPieces() {
  const { s, front, top, eave, truss } = COLONNADE;
  const [low, high] = [top + eave.high, top + eave.high + truss.rise];
  const marks = along(s[0], s[1], truss.every);
  const webs = LOW ? [] : marks.slice(1).map((to, index) => beam("gardenTruss", [marks[index], index % 2 ? high : low, -front - 1], [to, index % 2 ? low : high, -front - 1], [truss.bar, truss.bar]));
  return [...[low, high].map((y) => block("gardenTruss", s, [y - 0.06, y + 0.06], [front + 0.95, front + 1.05])), ...webs];
}

function porchPieces() {
  const { porch, back } = COLONNADE;
  const { s, front, top, columns, radius, eave, high } = porch;
  return [
    ...columns.map((at) => post("gardenHall", radius, top, [at, 0, -front - radius], LOW ? 6 : 12)),
    block("gardenHall", [s[0] - eave, s[1] + eave], [top, top + high], [front - eave, back]),
    block("gardenHallShade", s, [0, top], [front + 3.6, back]),
  ];
}

export function colonnadePieces() {
  const { s, front, back, top, every, column, recess, eave } = COLONNADE;
  const marks = along(s[0], s[1], every);
  const doors = LOW ? [] : marks.slice(1).map((to, index) => [marks[index] + 0.9, to - 0.9]).map((span) => block("gardenHallShade", span, [0, top - 1.1], [front + recess - 0.06, front + recess]));
  return [
    block("gardenHall", s, [0, top], [front + recess, back]),
    block("gardenHall", [s[0] - eave.out, s[1] + eave.out], [top, top + eave.high], [front - eave.out, back]),
    ...marks.map((at) => block("gardenHall", [at - column[0] / 2, at + column[0] / 2], [0, top], [front, front + column[1]])),
    ...doors,
    ...trussPieces(),
    ...porchPieces(),
  ];
}
