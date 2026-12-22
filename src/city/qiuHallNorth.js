// 規則見 docs/技術規範.md 第 9 節第 193 條：丘逢甲紀念館北面（直柱托住懸挑的頂層、三開間門廊、台階斜欄）。
import { QIU_COLORS as C, QIU_HALL as Q } from "./qiuHallConfig.js";
import { boxQuads, fine, pair, pickFrom, quad, range, steps } from "./adminHallParts.js";
import { coolerSet, finAt, finQuads, pipeQuads, QIU_FACES, QIU_PLACE as P, windowRow } from "./qiuHallFaces.js";

const FACE = QIU_FACES.north;
const TONE = C.north;
const K = Q.north.crown;
const LONG = Q.size[0];
const CENTRE = finAt(7) + Q.bay / 2;

function rows() {
  const { slab, entry } = Q.north;
  const spec = { tone: TONE, slab, tints: C.glass[0] };
  const [first, last] = [entry[0], entry[entry.length - 1]];
  return Q.sills.flatMap((sill, row) => (row < 2 ? [[0, first - 1], [last + 1, Q.bays - 1]] : [[0, Q.bays - 1]]).flatMap((run) => windowRow(FACE, run, sill, spec)));
}

// 直柱上端往外彎，接住懸挑的頂層。
function brackets() {
  const { width } = Q.north.fin;
  return range(Q.bays + 1).map(finAt).flatMap((s) => steps(K.curve).flatMap(([[y0, t0], [y1, t1]]) => {
    const [a, b] = [s - width / 2, s + width / 2];
    const cheek = (at, sign) => quad(P, [FACE.p(at, y0, 0), FACE.p(at, y0, t0), FACE.p(at, y1, t1), FACE.p(at, y1, 0)], [sign, 0, 0], TONE.fin);
    return [quad(P, [FACE.p(a, y0, t0), FACE.p(b, y0, t0), FACE.p(b, y1, t1), FACE.p(a, y1, t1)], [0, -0.5, -1], TONE.fin), cheek(a, -1), cheek(b, 1)];
  }));
}

function crown() {
  const { out, band, glass, parapet, coping, east, splits, mullion } = K;
  const span = pair(-east, LONG + east);
  const count = Q.bays * splits;
  const step = (span[1] - span[0]) / count;
  const cuts = range(count + 1).map((index) => span[0] + index * step);
  const lights = steps(cuts).map(([a, b], index) => FACE.pane([a, b], [glass[0] + 0.12, glass[1] - 0.3], out - 0.18, pickFrom(C.topGlass, index * 1.9, 3)));
  return [
    FACE.pane(span, band, out, TONE.fascia), FACE.lid(span, band[0], [0, out], C.soffit, -1), FACE.lid(span, band[1], [out - 0.3, out], TONE.fascia, 1),
    FACE.pane(span, glass, out - 0.2, C.topGlass[0]), ...fine(lights),
    ...cuts.flatMap((s, index) => fine(FACE.fin([s - mullion / 2, s + mullion / 2], glass, [out - 0.2, out - 0.02], index < 12 ? C.olive : C.orange))),
    FACE.lid(span, parapet[0], [out - 0.3, out], C.soffit, -1), FACE.pane(span, parapet, out, TONE.fascia),
    FACE.pane(span, [parapet[1], parapet[1] + coping], out + 0.05, C.coping), FACE.lid(span, parapet[1] + coping, [-2, out + 0.05], C.coping, 1),
    ...[[span[0], -1], [span[1], 1]].flatMap(([s, sign]) => [FACE.cheek(s, [band[0], glass[0]], [0, out], TONE.fascia, sign), FACE.cheek(s, glass, [0, out - 0.2], C.topGlass[1], sign), FACE.cheek(s, [parapet[0], parapet[1] + coping], [0, out], TONE.fascia, sign)]),
  ];
}

function porch() {
  const { floor, half, out, y, post, doorTop, posts, leaf } = Q.porch;
  const span = pair(CENTRE - half, CENTRE + half);
  const bay = pair(finAt(6), finAt(9));
  const wide = (bay[1] - bay[0]) / leaf;
  const doors = range(leaf + 1).map((index) => bay[0] + index * wide).map((s) => FACE.pane([s - 0.07, s + 0.07], [floor, doorTop], 0.05, C.doorFrame));
  return [
    FACE.pane(bay, [0, floor], 0, TONE.wall), FACE.pane(bay, [floor, y[0]], 0, C.door), ...fine(doors), ...fine([FACE.pane(bay, [floor + 2.15, floor + 2.27], 0.05, C.doorFrame)]),
    FACE.pane(bay, [y[0], Q.sills[2] - Q.row.sill], 0, TONE.panel),
    ...FACE.block(span, y, [0, out], C.porch), ...FACE.block([span[0] - 0.1, span[1] + 0.1], [y[1], y[1] + 0.12], [0, out + 0.1], C.coping),
    ...posts.flatMap((offset) => boxQuads(P, [CENTRE + offset - post / 2, CENTRE + offset + post / 2], [floor, y[0]], [-out + 0.22, -out + 0.22 + post], C.porch)),
  ];
}

// 上段台階兩側跟著坡度往下的淺色斜欄。
function stairRails() {
  const { at, from: [t0, y0], to: [t1, y1], high, thick } = Q.stairRail;
  return at.map((offset) => CENTRE + offset).flatMap((s) => {
    const [a, b] = [s - thick / 2, s + thick / 2];
    const side = (at0, sign) => quad(P, [FACE.p(at0, y0 - 0.2, t0), FACE.p(at0, y1 - 0.2, t1), FACE.p(at0, y1 + high, t1), FACE.p(at0, y0 + high, t0)], [sign, 0, 0], C.rail);
    const top = quad(P, [FACE.p(a, y0 + high, t0), FACE.p(b, y0 + high, t0), FACE.p(b, y1 + high, t1), FACE.p(a, y1 + high, t1)], [0, 1, 0], C.rail);
    return [side(a, -1), side(b, 1), top, FACE.pane([a, b], [y1 - 0.2, y1 + high], t1, C.rail)];
  });
}

export const qiuNorth = () => [
  ...rows(),
  FACE.pane([0, LONG], [0, Q.sills[0] - Q.row.sill], 0, TONE.wall),
  FACE.pane([0, finAt(0)], [0, K.band[0]], 0, TONE.wall), FACE.pane([finAt(Q.bays), LONG], [0, K.band[0]], 0, TONE.wall),
  ...finQuads(FACE, Q.north.fin, [0, K.curve[0][0]], TONE.fin, [7, 8]),
  ...[7, 8].map(finAt).flatMap((s) => FACE.fin([s - 0.22, s + 0.22], [Q.porch.y[1], K.curve[0][0]], [0, Q.north.fin.out], TONE.fin)),
  ...brackets(), ...crown(), ...porch(), ...stairRails(),
  ...coolerSet(FACE, [0, 0, -1], Q.cooler.north),
  ...pipeQuads(FACE, Q.pipes, [17.2, 21.6], [K.out, K.out + 0.12]),
];
