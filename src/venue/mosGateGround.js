import { beam, box, post } from "../city/landmarkParts.js";
import { HALF, L, M, PLAZA_TOP, STEP_SPAN, STREET_SPAN, span } from "./mosGateKit.js";
import { tileFloor, tileRiser } from "./mosParts.js";
import { MOS_SOUTH as S } from "./mosSouthConfig.js";
import { streetBedPieces } from "./mosStreetBed.js";

// 規則見 docs/技術規範.md 第 9 節第 164 條「摩斯門專屬建模」：臨街台階、拼花廣場、花台與盆栽、路緣、斑馬線、路面字、電桿拉線。

function streetSteps() {
  const { count, rise, run, from, nose, riser, lip } = M.steps;
  const { width, mid } = span(STEP_SPAN);
  return Array.from({ length: count }, (_, step) => {
    const z0 = from + run * (count - 1 - step);
    const top = rise * (step + 1);
    return [box(L.step, [width, top, run], [mid, 0, z0 + run / 2]), box(L.step, [width, lip, nose], [mid, top - lip, z0 + run + nose / 2]), tileRiser(riser, STEP_SPAN, [top - rise, top - lip], z0 + run + 0.006)];
  }).flat();
}

function skinnedSlab([width, depth], [x, z]) {
  const { skin } = M.plaza;
  return [box(L.step, [width, PLAZA_TOP - skin, depth], [x, 0, z]), box(L.tile, [width, skin, depth], [x, PLAZA_TOP - skin, z])];
}

const innerBack = () => M.inner.back;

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

const sett = (x, z) => tileFloor(M.plaza.look, x, z, PLAZA_TOP + M.plaza.thick * 0.5);
const HALL = [S.back, 0];

const plazaGrid = () => [
  ...setGrid(STREET_SPAN, [0, M.steps.from]),
  ...setGrid(S.hall.x, HALL),
  ...setGrid(S.deck.x, S.deck.z),
  sett(STREET_SPAN, [0, M.steps.from]),
  sett([-HALF, HALF], [M.inner.front, 0]),
  sett(S.hall.x, HALL),
  sett(S.deck.x, S.deck.z),
];

const pots = () => M.pots.map(({ at: [x, z] }) => post(L.pot, M.pot.radius, M.pot.height, [x, PLAZA_TOP, z], M.pot.sides));

function flat(look, [x0, x1], [z0, z1], lift = 0) {
  const { y, thick } = M.road.paint;
  return box(look, [Math.abs(x1 - x0), thick, Math.abs(z1 - z0)], [(x0 + x1) / 2, y - thick + lift, (z0 + z1) / 2]);
}

function crossingPaint(along) {
  const { crossing, paint } = M.road;
  const [from, to] = crossing.z;
  const bars = Math.floor((to - from + crossing.gap) / (crossing.bar + crossing.gap));
  const stripes = Array.from({ length: bars }, (_, index) => from + index * (crossing.bar + crossing.gap)).map((z) => flat(L.line, along, [z, z + crossing.bar], crossing.lift + paint.thick / 2));
  return [flat(L.green, along, crossing.z, crossing.lift), ...stripes];
}

function roadPaint() {
  const { kerb, paint, asphalt, crossing, crossings, stopLine } = M.road;
  return [
    flat(L.asphalt, asphalt.x, asphalt.z, -paint.thick),
    flat(L.kerb, kerb.x, [kerb.z - kerb.width / 2, kerb.z + kerb.width / 2]),
    ...crossings.flatMap(crossingPaint),
    flat(L.line, stopLine.x, stopLine.z, crossing.lift),
  ];
}

export function groundPieces() {
  return [...streetSteps(), ...plazaSlabs(), ...plazaGrid(), ...streetBedPieces(), ...pots(), ...roadPaint()];
}
