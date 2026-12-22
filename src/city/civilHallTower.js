// 規則見 docs/技術規範.md 第 9 節第 178 條「第二輪」：土木水利館樓梯塔（兩片外撇高鰭牆夾中間一片、兩道深色直縫）、入口雨遮、門前高台；數字在 civilHallFaceConfig.js。
import { CIVIL_COLORS as C, CIVIL_FACES, CIVIL_PIPES, CIVIL_PORCH, CIVIL_TERRACE, CIVIL_TOWER } from "./civilHallFaceConfig.js";
import { box, faceOf, glazing, merge, onFace, pair, pane } from "./xuesiHallParts.js";

const T = CIVIL_TOWER;
const north = (z) => faceOf("z", z, -1);
const centred = (half) => pair(T.centre - half, T.centre + half);
const unit = (a) => a.map((value) => value / Math.hypot(...a));

// plan 是凸多邊形的角（x, z, 頂高），拉成頂面傾斜的牆。
function slanted(plan, color, cap) {
  const mid = [0, 1].map((axis) => plan.reduce((sum, point) => sum + point[axis], 0) / plan.length);
  const sides = plan.map((a, index) => {
    const b = plan[(index + 1) % plan.length];
    const raw = [b[1] - a[1], 0, a[0] - b[0]];
    const away = raw[0] * (a[0] - mid[0]) + raw[2] * (a[1] - mid[1]) >= 0 ? 1 : -1;
    return { points: [[a[0], 0, a[1]], [b[0], 0, b[1]], [b[0], b[2], b[1]], [a[0], a[2], a[1]]], normal: unit(raw.map((value) => value * away)), color };
  });
  return [...sides, { points: plan.map(([x, z, y]) => [x, y, z]), normal: [0, 1, 0], color: cap }];
}

function fin(side) {
  const { outerBack, outerFront, innerFront, innerBack, low, high } = T.fin;
  const at = (reach) => T.centre + side * reach;
  return slanted([[at(outerBack), T.back, low], [at(outerFront), T.front, high], [at(innerFront), T.front, high], [at(innerBack), T.back, low]], C.tower, C.towerCap);
}

function slots() {
  const { from, to, y, rows, bar } = T.slot;
  const face = north(T.recess.z);
  const step = (y[1] - y[0]) / rows;
  return [-1, 1].flatMap((side) => {
    const span = side > 0 ? pair(T.centre + from, T.centre + to) : pair(T.centre - to, T.centre - from);
    return [pane(face, span, y, 0.02, C.slot), ...Array.from({ length: rows - 1 }, (_, index) => pane(face, span, [y[0] + step * (index + 1) - bar / 2, y[0] + step * (index + 1) + bar / 2], 0.05, C.slotBar))];
  });
}

export function towerMass() {
  const { recess, pier, cap, base, body } = T;
  return {
    boxes: [
      box(centred(recess.half), recess.y, pair(recess.z, T.back), C.tower),
      box(centred(pier.half), pier.y, pair(pier.z, recess.z), C.tower),
      box(centred(recess.half), cap.y, pair(cap.z, recess.z), C.towerCap),
      box(centred(base.half), base.y, pair(base.z, recess.z), C.granite),
      box(body.x, pair(0, body.top), body.z, C.tower),
    ],
    quads: [...fin(1), ...fin(-1), ...slots()],
  };
}

export function porchMass() {
  const { slab, column, door, hall, board } = CIVIL_PORCH;
  const wall = north(CIVIL_FACES.faces.wing.at);
  const lobby = glazing(wall, hall, pair(0.9, 2.92), { pitch: 1.3, bar: 0.07, transom: 0.62, tones: C.hall, frame: C.frame, salt: 3 });
  return {
    boxes: [box(slab.x, slab.y, slab.z, C.porch), box(column.x, column.y, column.z, C.lintel)],
    quads: [...lobby, pane(wall, door.x, door.y, 0.08, C.door), pane(wall, board.x, board.y, 0.09, C.board)],
  };
}

function porchLines() {
  const { slab, joint } = CIVIL_PORCH;
  const count = Math.round((slab.x[1] - slab.x[0]) / joint);
  const at = (index) => slab.x[0] + ((slab.x[1] - slab.x[0]) * index) / count;
  return Array.from({ length: count - 1 }, (_, index) => pane(north(slab.z[0]), [at(index + 1) - 0.02, at(index + 1) + 0.02], slab.y, 0.01, C.porchLine));
}

export function terraceMass() {
  const { height, floor, wing, steps, cheek, pillar } = CIVIL_TERRACE;
  const run = (steps.z[1] - steps.z[0]) / steps.count;
  const rise = height / steps.count;
  const treads = Array.from({ length: steps.count }, (_, index) => box(steps.x, pair(0, rise * (index + 1)), pair(steps.z[0] + run * index, steps.z[1]), index % 2 ? C.stone : C.paving));
  return {
    boxes: [
      box(floor.x, pair(0, height), floor.z, C.stone),
      box(wing.x, pair(0, height), wing.z, C.stone),
      ...treads,
      box(cheek.x, pair(0, cheek.top), cheek.z, C.stone),
      box(pillar.x, pair(0, pillar.top), pillar.z, C.stone),
      box(pair(pillar.x[0] - 0.05, pillar.x[1] + 0.05), pair(pillar.top, pillar.top + pillar.cap), pair(pillar.z[0] - 0.05, pillar.z[1] + 0.05), C.porch),
    ],
  };
}

function terraceRails() {
  const { wing, height, rail } = CIVIL_TERRACE;
  const [x0, x1] = [wing.x[0] + 0.4, wing.x[1]];
  const face = north(wing.z[0] + 0.08);
  const count = Math.round((x1 - x0) / rail.every);
  const posts = Array.from({ length: count + 1 }, (_, index) => x0 + ((x1 - x0 - rail.post) * index) / count);
  return [
    ...[rail.low, rail.high].map((y) => onFace(face, pair(x0, x1), pair(y, y + rail.bar), pair(0, rail.bar), C.rail)),
    ...posts.map((x) => onFace(face, pair(x, x + rail.post), pair(height, rail.high), pair(0, rail.post), C.rail)),
  ];
}

function pipes() {
  const { uprights, size, out, y, tall } = CIVIL_PIPES;
  const face = north(CIVIL_FACES.faces.main.at);
  return [...uprights.map((x) => onFace(face, pair(x, x + size), y, pair(out, out + size), C.pipe)), onFace(face, pair(tall.x, tall.x + tall.size), tall.y, pair(tall.out, tall.out + tall.size), C.pipe)];
}

export const frontExtras = () => merge({ boxes: [...terraceRails(), ...pipes()], quads: porchLines() });
