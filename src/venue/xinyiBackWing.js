import { beam, disc } from "../city/landmarkParts.js";
import { WING } from "./xinyiBackConfig.js";
import { LOW, block, faceOn, gapsOf, shaded, shadedFlat, striped, sunkWindow } from "./xinyiBackKit.js";

const [X0, X1] = WING.x;
const FRONT = WING.z[0];
const marks = Array.from({ length: Math.floor((X1 - WING.first) / WING.bay) + 1 }, (_, index) => WING.first + WING.bay * index);
const EDGES = [X0, ...marks, X1];
const BAYS = EDGES.slice(1).map((end, index) => [EDGES[index], end]);

function holesOf([a, b]) {
  const [from, to] = [a + WING.pier.width / 2 + WING.inset, b - WING.pier.width / 2 - WING.inset];
  const centre = (from + to) / 2;
  if (to - from < 1.6) return [[from, to]];
  return [[from, centre - WING.mid / 2], [centre + WING.mid / 2, to]];
}

const shift = ([a, b]) => [a - X0, b - X0];

function panesOf({ sill, shade, head }) {
  if (!shade) return [[sill, head]];
  return [[sill, shade - WING.shade.lintel], [shade + WING.shade.thick / 2, head]];
}

function splitBar(face, hole, [low, high]) {
  const { material, split } = WING.sash;
  const level = low + (high - low) * split;
  return LOW || high - low < 0.9 ? [] : [face.pane(material, hole, [level - 0.03, level + 0.03], -WING.reveal + 0.035)];
}

function rowPieces(face, bays, { sill, shade, head, foot, cap }) {
  const holes = bays.flatMap(holesOf).map(shift);
  const whole = [0, X1 - X0];
  const panes = panesOf({ sill, shade, head });
  const windows = holes.flatMap((hole) => panes.flatMap((y) => [...sunkWindow(face, hole, y, { deep: WING.reveal, material: "xyStone", every: 0.62, gloom: 0.5, sash: WING.sash.material }), ...splitBar(face, hole, y)]));
  if (LOW) return [face.pane("xyStone", whole, [foot, cap]), ...windows];
  const solid = gapsOf([foot, cap], panes).map((part, index) => shaded(face.pane("xyStone", whole, part), index === 0 ? 0.8 : 0.72, index === 0 ? 0.95 : 0.6));
  const wall = panes.flatMap((y) => gapsOf(whole, holes).map((part) => shaded(face.pane("xyStone", part, y), 0.95, 0.78)));
  return [...solid, ...wall, ...windows];
}

function grillePieces(bays) {
  const { y, every, size, out } = WING.grille;
  const face = faceOn([X0, FRONT], [X1, FRONT]);
  const line = (from, to) => beam("xyPipe", [from[0] + X0, from[1], FRONT - out], [to[0] + X0, to[1], FRONT - out], [size, size]);
  const high = y[1] - y[0];
  return bays.flatMap(holesOf).map(shift).flatMap(([a, b]) => {
    const count = Math.floor((b - a) / every);
    const step = (b - a) / count;
    const zigzag = Array.from({ length: count }, (_, index) => a + step * index).flatMap((s) => [line([s, y[0]], [s + step, y[0] + high]), line([s + step, y[0]], [s, y[0] + high])]);
    return [...zigzag, ...y.map((level) => face.pane("xyPipe", [a, b], [level - size, level + size], out))];
  });
}

function shadeSlabs(bays, { shade }) {
  if (!shade || LOW) return [];
  const { thick, out, under } = WING.shade;
  const face = faceOn([X0, FRONT], [X1, FRONT]);
  return bays.flatMap(([a, b]) => {
    const run = [a + WING.pier.width / 2 - X0, b - WING.pier.width / 2 - X0];
    return [face.pane("xySlab", run, [shade - thick / 2, shade + thick / 2], out), face.lid("xySlab", run, shade + thick / 2, [-WING.reveal, out], 1), shadedFlat(face.lid("xySlab", run, shade - thick / 2, [-WING.reveal, out], -1), under)];
  });
}

function fanPieces(face, s, y, t) {
  const { fan, slats, slat } = WING.units;
  const levels = Array.from({ length: slats }, (_, index) => ((index + 1) / (slats + 1)) * 2 - 1);
  return [
    disc("xyVoid", fan, 0.02, [s + X0, y, FRONT - t], 12),
    ...levels.map((share) => face.pane("xyUnit", [s - fan * Math.sqrt(1 - share * share), s + fan * Math.sqrt(1 - share * share)], [y + share * fan - slat / 2, y + share * fan + slat / 2], t + 0.016)),
  ];
}

function unitPieces([a, b], index) {
  const { size: [width, height, depth], rows, at, ground, bare } = WING.units;
  const face = faceOn([X0, FRONT], [X1, FRONT]);
  return rows.flatMap(({ y, out }, row) => {
    if (b - a < WING.bay * 0.9 || bare.some(([bay, floor]) => bay === index && floor === row)) return [];
    const x = b - (b - a) * (row === 0 ? ground : at);
    const box = block("xyUnit", [x - width / 2, x + width / 2], [y, y + height], [FRONT - out - depth, FRONT - out]);
    return [box, ...(LOW ? [] : fanPieces(face, x - X0 + 0.12, y + height / 2, out + depth))];
  });
}

function trims() {
  const { canopy, beams, pier, gutter, rail } = WING;
  const strip = (material, y, out) => block(material, WING.x, y, [FRONT - out, FRONT]);
  const piers = EDGES.slice(1).flatMap((x) => {
    const half = pier.width / 2;
    const face = faceOn([x - half, FRONT - pier.out], [x + half, FRONT - pier.out]);
    return [block("xyBeam", [x - half, Math.min(x + half, X1)], [0, pier.top], [FRONT - pier.out, FRONT]), ...(LOW ? [] : [shaded(face.pane("xyStone", [0.01, pier.width - 0.01], [0, pier.top], 0.004), 0.78, 1)])];
  });
  const bands = beams.map(({ y, out }) => strip("xyBeam", y, out));
  const base = [...piers, ...bands, strip("xySlab", canopy.y, canopy.out)];
  if (LOW) return base;
  const along = (y, z, wide) => beam("xyPipe", [X0, y, z], [X1, y, z], [wide, wide]);
  const last = beams[beams.length - 1];
  const parapet = striped(faceOn([X0, FRONT - last.out], [X1, FRONT - last.out]), [0, X1 - X0], last.y, { t: 0.004 });
  return [...base, ...parapet, along(gutter.y, FRONT - canopy.out, gutter.size), along(rail.y, FRONT - 0.56, rail.size), along(rail.y + 0.14, FRONT - 0.56, rail.size)];
}

export function wingPieces() {
  const face = faceOn([X0, FRONT], [X1, FRONT]);
  const end = faceOn([X1, FRONT], [X1, WING.z[1]]);
  const rows = [WING.ground, ...WING.floors];
  return [
    ...rows.flatMap((row) => [...rowPieces(face, BAYS, row), ...shadeSlabs(BAYS, row)]),
    ...trims(),
    ...striped(end, [0, end.length], [0, WING.top]),
    face.lid("xyGrey", [0, X1 - X0], WING.roof, [FRONT - WING.z[1], 0], 1),
    ...(LOW ? [] : [...BAYS.flatMap(unitPieces), ...grillePieces(BAYS)]),
  ];
}
