// 規則見 docs/技術規範.md 第 9 節第 186 條「入口」：西面雨庇與寬台階、南面兩處、東面與北面內凹入口（數字在 eecsHallConfig.js）。
import { EECS, EECS_COLORS } from "./eecsHallConfig.js";
import { faceOf, quads, rangeOf, slope, struts } from "./eecsHallParts.js";

const C = EECS_COLORS;
const BACK = -EECS.back;

function doors(face, [s0, s1], [y0, head, top], t, dark = false) {
  const count = Math.max(2, Math.round((s1 - s0) / 1.1));
  const step = (s1 - s0) / count;
  const bar = 0.09;
  const uprights = rangeOf(count + 1).map((index) => face.pane([s0 + step * index - bar / 2, s0 + step * index + bar / 2], [y0, top], t + 0.06, C.frame));
  const beams = [y0, head, top - bar].map((y) => face.pane([s0, s1], [y, y + bar], t + 0.06, C.frame));
  const panes = rangeOf(count).map((index) => face.pane([s0 + step * index, s0 + step * (index + 1)], [y0, top], t + 0.03, dark || index === Math.floor(count / 2) ? C.doorway : C.low[index % 2]));
  return quads([...panes, ...uprights, ...beams]);
}

const stairs = (face, span, from, { count, run }, floor, color = C.step) =>
  rangeOf(count).map((step) => face.box(span, [0, (floor * (count - step)) / count], [from + run * step, from + run * (step + 1)], color));

function handrail(face, points, { height, mid, bar }) {
  const lines = points.slice(1).flatMap(([s, t, y], index) => {
    const [a, b, c] = points[index];
    return [height, mid].map((lift) => ({ from: face.point(a, c + lift, b), to: face.point(s, y + lift, t) }));
  });
  const posts = points.map(([s, t, y]) => ({ from: face.point(s, y, t), to: face.point(s, y + height, t) }));
  return struts([...lines, ...posts], bar, C.steel);
}

const along = (a, b, count) => rangeOf(count + 1).map((index) => a.map((value, axis) => value + ((b[axis] - value) * index) / count));

function westRamp(face, at) {
  const { rampZ, rampOut, floor, rail } = EECS.westEntry;
  const [s0, s1] = at(rampZ);
  const [t0, t1] = rampOut;
  const deck = { points: [face.point(s0, floor, t0), face.point(s1, floor, t0), face.point(s1, 0.02, t1), face.point(s0, 0.02, t1)], color: C.ramp };
  const sides = [s0, s1].map((s) => ({ points: [face.point(s, 0, t0), face.point(s, 0, t1), face.point(s, 0.02, t1), face.point(s, floor, t0)], color: C.ramp }));
  const rails = [s0 + 0.05, s1 - 0.05].map((s) => handrail(face, along([s, t0, floor], [s, t1, 0], Math.round((t1 - t0) / rail.every)), rail));
  return [slope([deck, ...sides]), ...rails];
}

function westEntry() {
  const E = EECS.westEntry;
  const face = faceOf("west", EECS.west);
  const at = ([a, b]) => [a - EECS.west.z, b - EECS.west.z];
  const span = at(E.z);
  const [low, high] = E.canopy;
  return [
    face.box(span, [high - 0.2, high], [0, E.out], C.concrete),
    face.box(span, [low + 0.35, low + 0.5], [0, E.out], C.ledge),
    face.box(span, E.canopy, [E.out - 0.25, E.out], C.concrete),
    ...[[span[0], span[0] + 0.25], [span[1] - 0.25, span[1]]].map((end) => face.box(end, E.canopy, [0, E.out], C.concrete)),
    ...[...E.posts, (E.posts[0] + E.posts[1]) / 2].map((z) => face.box([z - EECS.west.z - 0.15, z - EECS.west.z + 0.15], [low - 0.15, low + 0.35], [0, E.out - 0.5], C.concrete)),
    ...E.posts.map((z) => face.box([z - EECS.west.z - E.post / 2, z - EECS.west.z + E.post / 2], [0, low], [BACK, E.wall], C.column)),
    face.box(span, [0, E.floor], [BACK, E.landing], C.step),
    doors(face, at(E.doors), [E.floor, E.head, E.transom], BACK),
    face.box(at(E.doors), [E.transom, low + 0.4], [BACK, 0], C.concrete),
    face.box(at(E.sign.z), E.sign.y, [E.wall, E.wall + 0.08], C.sign),
    ...E.treads.map(({ out, y }) => face.box(at(E.stairZ), [0, y], out, C.step)),
    ...westRamp(face, at),
  ];
}

function southEntry() {
  const E = EECS.southEntry;
  const face = faceOf("south", { x: 0, z: EECS.south.z });
  const [x0, x1] = E.x;
  const wide = [x0 - E.post / 2, E.side[1]];
  const stairX = [x0 + E.post, x1 - 0.3];
  return [
    face.box([x0 - E.post / 2, x1 + E.post / 2], E.canopy, [0, E.out], C.concrete),
    face.box(wide, [0, E.floor], [BACK, E.out - 0.3], C.base),
    face.box(E.side, [E.floor, E.sideTop], [0, E.sideOut], C.concrete),
    face.box([x0 - E.post / 2, x0 + E.post / 2], [E.floor, E.canopy[0]], [E.out - 1.2, E.out - 0.6], C.column),
    face.box([x0 - 0.05, E.doors[0]], [E.floor, E.canopy[0]], [BACK, 0.1], C.concrete),
    face.box([E.doors[1], x1], [E.floor, E.canopy[0]], [BACK, 0.1], C.concrete),
    face.box(E.doors, [E.head, E.canopy[0]], [BACK, 0.05], C.canopyDark),
    doors(face, E.doors, [E.floor, 3.35, E.head], BACK, true),
    ...stairs(face, stairX, E.out - 0.3, E.stairs, E.floor, C.base),
    ...[stairX[0], stairX[1]].map((x) => handrail(face, [[x, E.out - 0.3, E.floor], [x, E.out - 0.3 + E.stairs.run * E.stairs.count, 0]], EECS.westEntry.rail)),
  ];
}

function southGate() {
  const E = EECS.southGate;
  const face = faceOf("south", { x: 0, z: EECS.south.z });
  const end = E.landing + E.stairs.run * E.stairs.count;
  const slant = (x) => ({ points: [face.point(x, 0, 0), face.point(x, 0, end + 0.4), face.point(x, 0.35, end + 0.4), face.point(x, E.cheekTop, E.landing)], color: C.base });
  const [c0, c1] = E.cheek;
  const cap = { points: [face.point(c0, E.cheekTop, E.landing), face.point(c1, E.cheekTop, E.landing), face.point(c1, 0.35, end + 0.4), face.point(c0, 0.35, end + 0.4)], color: C.ledge };
  return [
    face.box(E.stairX, [0, E.floor], [BACK, E.landing], C.base),
    ...stairs(face, E.stairX, E.landing, E.stairs, E.floor, C.base),
    face.box(E.cheek, [0, E.cheekTop], [0, E.landing], C.base),
    slope([slant(c0), slant(c1), cap]),
    doors(face, E.x, [E.floor, E.head, 4.3], BACK),
    face.box(E.x, [4.3, 5.4], [BACK, 0], C.concrete),
  ];
}

function eastEntry() {
  const E = EECS.eastEntry;
  const face = faceOf("east", EECS.east);
  const at = ([a, b]) => [a - EECS.east.z, b - EECS.east.z];
  const [s0, s1] = at(E.z);
  const [low, high] = E.canopy;
  const flare = (s, sign) => ({ points: [face.point(s, low, 0), face.point(s - sign * E.flare, low, E.out), face.point(s - sign * E.flare, high, E.out), face.point(s, high, 0)], color: C.canopyDark });
  return [
    face.box([s0 + E.flare, s1 - E.flare], E.canopy, [0, E.out], C.canopyDark),
    slope([flare(s0, -1), flare(s1, 1), ...[low, high].map((y) => ({ points: [face.point(s0, y, 0), face.point(s0 + E.flare, y, E.out), face.point(s1 - E.flare, y, E.out), face.point(s1, y, 0)], color: C.canopyDark }))]),
    ...[[s0, s0 + E.side], [s1 - E.side, s1]].map((side) => face.box(side, [0, low], [0, E.out - 0.6], C.canopyDark)),
    face.box([s0, s1], [0, E.floor], [BACK, E.out], C.step),
    face.box([s0, s1], [E.head, low + 0.5], [BACK, 0], C.canopyDark),
    doors(face, [s0 + E.side, s1 - E.side], [E.floor, 3.4, E.head], BACK, true),
    ...stairs(face, at(E.stairZ), E.out, E.stairs, E.floor, C.ramp),
  ];
}

function backEntry() {
  const E = EECS.backEntry;
  const { z } = EECS.court.back;
  const face = faceOf("north", { x: 0, z });
  return [
    face.box(E.x, E.fascia, [BACK, E.out], C.concrete),
    face.box(E.x, [E.head, E.fascia[0]], [BACK, BACK + 0.1], C.canopyDark),
    ...[[E.x[0], E.doors[0]], [E.doors[1], E.x[1]]].map((side) => face.box(side, [0, E.fascia[0]], [BACK, 0], C.concrete)),
    doors(face, E.doors, [0.02, 2.4, E.head], BACK, true),
  ];
}

export const entryModels = () => [...westEntry(), ...southEntry(), ...southGate(), ...eastEntry(), ...backEntry()];
