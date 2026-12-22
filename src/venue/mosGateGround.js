import { beam, box, plate, post } from "../city/landmarkParts.js";
import { QUALITY } from "../quality.js";
import { HALF, L, M, PLAZA_TOP, STREET_SPAN, rod, span } from "./mosGateKit.js";
import { chips } from "./mosParts.js";
import { MOS_SOUTH as S } from "./mosSouthConfig.js";

// 規則見 docs/技術規範.md 第 9 節第 164 條「摩斯門專屬建模」：臨街台階、拼花廣場、花台與盆栽、路緣、斑馬線、路面字、電桿拉線。
const QUARTER = Math.PI / 2;

function streetSteps() {
  const { count, rise, run, from, nose } = M.steps;
  const { width, mid } = span(STREET_SPAN);
  return Array.from({ length: count }, (_, step) => {
    const z0 = from + run * (count - 1 - step);
    const top = rise * (step + 1);
    return [box(L.step, [width, top, run], [mid, 0, z0 + run / 2]), box(L.inlay, [width, M.plaza.thick, nose], [mid, top, z0 + run - nose / 2])];
  }).flat();
}

function skinnedSlab([width, depth], [x, z]) {
  const { skin } = M.plaza;
  return [box(L.step, [width, PLAZA_TOP - skin, depth], [x, 0, z]), box(L.tile, [width, skin, depth], [x, PLAZA_TOP - skin, z])];
}

const innerBack = () => M.inner.door + M.walls.thick;

function plazaSlabs() {
  const front = span(STREET_SPAN);
  const under = (x, z) => skinnedSlab([span(x).width, span(z).width], [span(x).mid, span(z).mid]);
  return [...skinnedSlab([front.width, M.steps.from], [front.mid, M.steps.from / 2]), ...skinnedSlab([M.gap, -innerBack()], [0, innerBack() / 2]), ...under(S.hall.x, HALL), ...under(S.deck.x, S.deck.z)];
}

function lines([from, to], count, place) {
  return Array.from({ length: count + 1 }, (_, index) => index).map((index) => place(from + ((to - from) * index) / count, index));
}

function setGrid([x0, x1], [z0, z1]) {
  const { cell, major, majorLine, thick } = M.plaza;
  const y = PLAZA_TOP + thick / 2;
  const band = cell * major;
  const along = lines([x0, x1], Math.max(1, Math.round((x1 - x0) / band)), (x) => beam(L.inlay, [x, y, z0], [x, y, z1], [majorLine, thick]));
  const across = lines([z0, z1], Math.max(1, Math.round((z1 - z0) / band)), (z) => beam(L.inlay, [x0, y, z], [x1, y, z], [majorLine, thick]));
  return [...along, ...across];
}

const chipLooks = [L.chipWhite, L.chipGrey];
const stones = (x, z, size) => chips({ x, z, y: PLAZA_TOP + M.plaza.thick * 0.5 }, { ...M.chips, size: QUALITY.id === "low" ? M.chips.lowSize : size }, chipLooks);
const HALL = [S.back, 0];

const plazaGrid = () => [
  ...setGrid(STREET_SPAN, [0, M.steps.from]),
  ...setGrid(S.hall.x, HALL),
  ...setGrid(S.deck.x, S.deck.z),
  ...stones(STREET_SPAN, [0, M.steps.from], M.chips.size),
  ...stones([-HALF, HALF], [M.inner.front, 0], M.chips.size),
  ...stones(S.hall.x, HALL, M.chips.hallSize),
  ...stones(S.deck.x, S.deck.z, M.chips.hallSize),
];

function planterWalls() {
  const { x: [x0, x1], z: [z0, z1], wall, height } = M.planter;
  const corners = [[x0, z0], [x1, z0], [x1, z1], [x0, z1]];
  return corners.map((point, index) => {
    const next = corners[(index + 1) % corners.length];
    return beam(L.old, [point[0], height / 2, point[1]], [next[0], height / 2, next[1]], [wall, height]);
  });
}

const pots = () => M.pots.map(({ at: [x, z] }) => post(L.pot, M.pot.radius, M.pot.height, [x, PLAZA_TOP, z], M.pot.sides));

function roadPaint() {
  const { kerb, paint, asphalt, crossing, word } = M.road;
  const flat = (look, [x0, x1], [z0, z1], lift = 0) => box(look, [Math.abs(x1 - x0), paint.thick, Math.abs(z1 - z0)], [(x0 + x1) / 2, paint.y - paint.thick + lift, (z0 + z1) / 2]);
  const inner = [crossing.x[0] + crossing.rim, crossing.x[1] - crossing.rim];
  const bars = Math.floor((inner[1] - inner[0] + crossing.gap) / (crossing.bar + crossing.gap));
  const stripes = Array.from({ length: bars }, (_, index) => inner[0] + index * (crossing.bar + crossing.gap)).map((x) => flat(L.line, [x, x + crossing.bar], crossing.z, paint.thick / 2));
  return [
    flat(L.asphalt, asphalt.x, asphalt.z, -paint.thick),
    flat(L.kerb, kerb.x, [kerb.z - kerb.width / 2, kerb.z + kerb.width / 2]),
    flat(L.green, crossing.x, crossing.z),
    ...stripes,
    plate(L.word, word.size, [word.at[0], paint.y + paint.thick, word.at[1]], QUARTER, -QUARTER),
  ];
}

function sleeve(from, to, { length, radius, stripes }, lift) {
  const along = [to[0] - from[0], to[1] - from[1], to[2] - from[2]];
  const total = Math.hypot(...along);
  const point = (share) => from.map((value, axis) => value + along[axis] * share);
  const step = length / total / stripes;
  const start = lift / total;
  return Array.from({ length: stripes }, (_, index) => rod(index % 2 === 0 ? L.orange : L.line, point(start + step * index), point(start + step * (index + 1)), radius, 8));
}

function pole() {
  const { at: [x, z], radius, height, guy, guyTop, wire, sleeve: cover, base, plate: board } = M.road.pole;
  const top = [x, guyTop, z];
  const anchor = [guy[0], 0, guy[1]];
  const [wide, tall] = board.size;
  return [
    post(L.dark, radius, height, [x, 0, z], 10),
    box(L.concrete, [base * 3, base, base * 3], [x, 0, z]),
    box(L.sign, [wide, tall, radius], [x, board.lift, z + radius * 1.6]),
    ...sleeve([x, 0, z], [x, height, z], { ...cover, radius: radius + cover.gap }, base),
    rod(L.dark, top, anchor, wire, 4),
    ...sleeve(anchor, top, cover, 0),
  ];
}

export function groundPieces() {
  return [...streetSteps(), ...plazaSlabs(), ...plazaGrid(), ...planterWalls(), ...pots(), ...roadPaint(), ...pole()];
}
