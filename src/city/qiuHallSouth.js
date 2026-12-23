import { QIU_COLORS as C, QIU_HALL as Q } from "./qiuHallConfig.js";
import { fine, pair, range } from "./adminHallParts.js";
import { coolerSet, finAt, finQuads, pipeQuads, QIU_FACES, windowRow } from "./qiuHallFaces.js";

const FACE = QIU_FACES.south;
const TONE = C.south;
const S = Q.south;
const [LONG, DEEP] = Q.size;
const TOP = S.eave.y[0];
const pane = (face, span, y, t, tints, salt, bars) => [
  face.pane(span, y, t, tints[salt % tints.length]),
  ...fine(range(bars + 1).map((index) => span[0] + ((span[1] - span[0]) * index) / bars).map((s) => face.pane([s - 0.025, s + 0.025], y, t + 0.03, C.sash))),
  ...fine(y.map((level) => face.pane(span, [level - 0.025, level + 0.025], t + 0.03, C.sash))),
];

function bays() {
  const spec = { tone: TONE, slab: S.slab, tints: C.glass[1] };
  return [...Q.sills, Q.sills[3] + Q.floor].flatMap((sill, row) => [[0, 5], [9, 14]].flatMap((run) => (row < 4 ? windowRow(FACE, run, sill, spec) : lastRow(run, sill))));
}

const lastRow = ([from, to], sill) => {
  const span = pair(finAt(from), finAt(to + 1));
  return [...FACE.ledge(span, [sill - Q.row.sill, sill], [0, S.slab.sill], TONE.slab), FACE.pane(span, [sill, sill + 1.5], -0.05, C.glass[1][1]), ...FACE.ledge(span, [sill + 1.5, sill + 1.62], [0, S.slab.shade], TONE.slab), FACE.pane(span, [sill + 1.62, TOP], -0.05, TONE.room),
    ...fine(range((to - from + 1) * 4 + 1).map((index) => span[0] + (index * Q.bay) / 4).map((s) => FACE.pane([s - 0.03, s + 0.03], [sill, sill + 1.5], 0, TONE.frame)))];
};

function core() {
  const front = S.fin.out - 0.12;
  const [west, east] = S.blank.map((bay) => pair(finAt(bay), finAt(bay + 1)));
  const strip = pair(finAt(S.strip), finAt(S.strip + 1));
  const levels = Q.sills.map((sill) => sill + 2.2);
  const { at, half, low, high } = S.small;
  const spot = east[0] + (east[1] - east[0]) * at - 0.9;
  return [
    FACE.pane(west, [0, TOP], front, TONE.wall), FACE.pane(east, [0, TOP], front, TONE.wall),
    FACE.cheek(strip[0], [0, TOP], [0, front], TONE.wall, 1), FACE.cheek(strip[1], [0, TOP], [0, front], TONE.wall, -1),
    FACE.pane(strip, [0, TOP], 0.15, TONE.wall),
    ...levels.flatMap((level, row) => [
      ...pane(FACE, strip, [level + S.stripWindow[0], level + S.stripWindow[1]], 0.2, C.glass[1], row, 4),
      ...FACE.ledge(strip, [level - 0.14, level], [0.15, S.slab.sill], TONE.slab), ...FACE.ledge(strip, [level + 1.25, level + 1.37], [0.15, S.slab.shade], TONE.slab),
      FACE.pane(strip, [level + 1.37, level + 1.85], 0.2, TONE.room), ...FACE.ledge(strip, [level + 1.85, level + 1.95], [0.15, S.slab.head], TONE.slab),
      ...pane(FACE, [spot - half, spot + half], [level + 0.7 + low, level + 0.7 + high], front + 0.02, C.punch, row, 2),
    ]),
  ];
}

function eave() {
  const { y, out, coping } = S.eave;
  const span = pair(-out * 0.5 - Q.wing.wide, LONG + out * 0.5);
  return [FACE.pane(span, y, out, C.eave), FACE.lid(span, y[0], [0, out], TONE.fascia, -1), FACE.pane(span, [y[1], y[1] + coping], out + 0.04, C.endDark), FACE.lid(span, y[1] + coping, [-2, out + 0.04], C.roof, 1),
    FACE.cheek(span[0], y, [0, out], C.eave, -1), FACE.cheek(span[1], y, [0, out], C.eave, 1)];
}

const E = Q.end;
const endJoints = (face, [a, b], t, top) => {
  const { every, thick, upright } = E.joints;
  const flat = range(Math.floor(top / every)).map((index) => (index + 1) * every);
  const cuts = range(Math.ceil((b - a) / upright) - 1).map((index) => a + (index + 1) * upright);
  return fine([...flat.map((y) => face.pane([a, b], [y, y + thick], t + 0.012, C.joint)), ...cuts.map((s) => face.pane([s, s + thick], [0, top], t + 0.012, C.joint))]);
};

function slit(face) {
  const { v, back } = E.slit;
  return [
    face.pane(v, [0, E.top], back, C.slit), face.cheek(v[0], [0, E.top], [back, 0], C.endDark, 1), face.cheek(v[1], [0, E.top], [back, 0], C.endDark, -1),
    ...[...Q.sills, Q.sills[3] + Q.floor].flatMap((sill, row) => [...pane(face, v, [sill, sill + 1.6], back + 0.04, C.glass[0], row, 4), ...face.ledge(v, [sill + 1.6, sill + 1.72], [back, back + 0.2], C.endDark), ...face.ledge(v, [sill - 0.12, sill], [back, back + 0.2], C.endDark)]),
  ];
}

function endWall(face) {
  const { recess, fin, wall, mass, small, top } = E;
  const under = Q.north.crown.band[0];
  const tail = [recess.v[1], fin.v[1]];
  const [w0, w1] = small.v;
  return [
    face.pane(recess.v, [0, under], recess.back, C.endDark), face.lid(recess.v, under, [recess.back, 0.4], C.soffit, -1),
    ...crownSide(face), ...endJoints(face, recess.v, recess.back, under),
    ...face.fin(fin.v, [0, fin.top], [recess.back, fin.out], C.end), face.lid(tail, fin.top, [recess.back, fin.out], C.end, 1),
    face.pane(wall, [0, top], 0, C.end), ...endJoints(face, wall, 0, top), ...slit(face),
    face.pane(mass, [0, top], 0, C.end), ...endJoints(face, mass, 0, top),
    ...[...Q.sills, Q.sills[3] + Q.floor].flatMap((sill, row) => pane(face, [w0, w1], [sill + small.low, sill + small.high], 0.03, C.punch, row, 1)),
    ...pipeQuads(face, [DEEP - 0.35], [0, TOP], [0, 0.14]),
  ];
}

function crownSide(face) {
  const { band, glass, parapet, coping, east } = Q.north.crown;
  const v = [0, E.recess.v[1]];
  const cuts = range(6).map((index) => (v[1] * index) / 5);
  return [face.pane(v, [band[0], glass[0]], east, C.end), face.pane(v, glass, east - 0.15, C.topGlass[1]), face.pane(v, [glass[1], parapet[1] + coping], east, C.end), face.lid(v, glass[0], [0, east], C.end, 1),
    ...fine(cuts.map((s) => face.pane([s - 0.06, s + 0.06], glass, east - 0.1, C.north.frame)))];
}

function wing() {
  const { wide, small, low, high } = Q.wing;
  const levels = [...Q.sills, Q.sills[3] + Q.floor];
  return [
    FACE.pane([-wide, 0], [0, TOP], 0, C.end), ...endJoints(FACE, [-wide, 0], 0, TOP),
    ...levels.flatMap((sill, row) => [...pane(FACE, small, [sill + low, sill + high], 0.03, C.glass[0], row, 1), ...FACE.ledge([small[0] - 0.1, small[1] + 0.1], [sill + high, sill + high + 0.1], [0, 0.22], C.endDark)]),
  ];
}

export const qiuSouth = () => [
  ...wing(),
  ...bays(), ...core(), ...eave(),
  FACE.pane([0, LONG], [0, S.base], 0.06, C.redBase), FACE.lid([0, LONG], S.base, [0, 0.06], C.redBase, 1),
  FACE.pane([0, finAt(0)], [0, TOP], 0, TONE.wall), FACE.pane([finAt(Q.bays), LONG], [0, TOP], 0, TONE.wall),
  ...finQuads(FACE, S.fin, [0, TOP], TONE.fin),
  ...coolerSet(FACE, [0, 0, 1], Q.cooler.south),
  ...endWall(QIU_FACES.east), ...endWall(QIU_FACES.west),
];
