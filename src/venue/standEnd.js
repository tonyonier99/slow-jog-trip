import { beam, box, metricGrid } from "../city/landmarkParts.js";
import { STAND_END as END } from "./standEndConfig.js";
import { paintKey } from "./venueMaterials.js";

const mid = ([a, b]) => (a + b) / 2;
const span = ([a, b]) => b - a;

function slopedWall({ x: [a, b], tops, material }) {
  const face = (at, side) => metricGrid(material, [tops.map(([z]) => [at, 0, z]), tops.map(([z, y]) => [at, y, z])], [side, 0, 0]);
  return [face(a, -1), face(b, 1), metricGrid(material, [tops.map(([z, y]) => [a, y, z]), tops.map(([z, y]) => [b, y, z])], [0, 1, 0])];
}

const endWall = () => slopedWall({ x: [END.wall.x, END.wall.x + END.wall.thick], tops: END.wall.tops, material: paintKey(END.wall.color) });

function blueStair() {
  const { x, foot, count, rise, run, material, side } = END.stair;
  const top = count * rise;
  const back = foot - count * run;
  const steps = Array.from({ length: count }, (_, index) => box(material, [span(x), (index + 1) * rise, run], [mid(x), 0, foot - run * (index + 0.5)]));
  return [...steps, metricGrid(paintKey(side), [[[x[0] - 0.01, 0, foot], [x[0] - 0.01, 0, back]], [[x[0] - 0.01, 0.02, foot], [x[0] - 0.01, top, back]]], [-1, 0, 0])];
}

function parapet() {
  const { x, foot, low, high, color } = END.parapet;
  const material = paintKey(color);
  const { z } = END.landing;
  const tops = [[foot, low], [z[1], high], [z[0], high]];
  return [...slopedWall({ x, tops, material }), box(material, [span(x), low, 0.02], [mid(x), 0, foot])];
}

function landing() {
  const { x, z, rail, down } = END.landing;
  const level = END.stair.count * END.stair.rise;
  const rails = rail.lifts.map((lift) => beam("steel", [x[0], level + lift, z[0]], [END.stair.x[0], level + lift, z[0]], [rail.pipe, rail.pipe]));
  const posts = [x[0] + 0.1, END.stair.x[0]].map((at) => box("steel", [rail.pipe, rail.height, rail.pipe], [at, level, z[0]]));
  const front = rail.lifts.map((lift) => beam("steel", [x[0], level + lift, z[1]], [END.stair.x[0], level + lift, z[1]], [rail.pipe, rail.pipe]));
  const steps = Array.from({ length: down.count }, (_, index) => box("concrete", [span(END.stair.x), level - (index + 1) * (level / (down.count + 1)), down.run], [mid(END.stair.x), 0, z[0] - down.run * (index + 0.5)]));
  return [box(paintKey(END.wall.color), [span(x), level, span(z)], [mid(x), 0, mid(z)]), ...rails, ...posts, ...front, ...steps];
}

function lowWall() {
  const { x, z, thick, height, color } = END.low;
  return [box(paintKey(color), [span(x), height, thick], [mid(x), 0, z]), box("concrete", [span(x) + 0.06, 0.06, thick + 0.06], [mid(x), height, z])];
}

function gate() {
  const { x, z, height, post, bars, bar, frame, metal, postLook } = END.gate;
  const xs = Array.from({ length: bars }, (_, index) => x[0] + (span(x) * (index + 0.5)) / bars);
  return [
    ...x.map((at) => box(postLook, [post[0], post[1], post[0]], [at, 0, z])),
    ...[0.12, height - frame].map((y) => box(metal, [span(x), frame, frame], [mid(x), y, z])),
    ...xs.map((at) => box(metal, [bar, height - 0.14, bar], [at, 0.12, z])),
  ];
}

function boards() {
  const { color, line, thick, leg } = END.board;
  return END.boards.flatMap(({ x, z, size: [wide, high], lift }) => [
    box(paintKey(color), [wide, high, thick], [x, lift, z]),
    ...[0.3, 0.5, 0.7].map((share) => box(paintKey(line), [wide * 0.76, 0.05, 0.01], [x, lift + high * share, z + thick / 2 + 0.005])),
    ...[-1, 1].map((side) => box("steel", [leg, lift + high, leg], [x + side * (wide / 2 - leg), 0, z - thick])),
  ]);
}

const floors = () => END.floors.map(({ x, z, rise, material, color }) => box(material ?? paintKey(color), [span(x), rise, span(z)], [mid(x), 0, mid(z)]));

export const standEndPieces = () => [...floors(), ...endWall(), ...blueStair(), ...parapet(), ...landing(), ...lowWall(), ...gate(), ...boards()];

const rect = ([x0, x1], [z0, z1]) => [[x0, z0], [x1, z0], [x1, z1], [x0, z1]];

export function standEndSolids() {
  const { stair, parapet: { x: [, right], foot }, landing: { z, down }, low, gate: { x, z: at, post }, boards: signs } = END;
  return [
    rect([END.wall.x, right], [z[0] - down.count * down.run, z[1]]),
    rect([stair.x[0], right], [z[1], foot]),
    rect(low.x, [low.z - low.thick / 2, low.z + low.thick / 2]),
    rect([x[0] - post[0] / 2, x[1] + post[0] / 2], [at - post[0] / 2, at + post[0] / 2]),
    ...signs.map((sign) => rect([sign.x - sign.size[0] / 2, sign.x + sign.size[0] / 2], [sign.z - 0.12, sign.z + 0.1])),
  ];
}
