import { box, metricGrid } from "../city/landmarkParts.js";
import { BLUE, CREAM, DARK, YARD_NET } from "./cornerWingConfig.js";
import { LOW, block, faceOn, gapsOf, reveal, shaded, size } from "./xinyiBackKit.js";

const along = ([a, b], every) => { const count = Math.max(1, Math.round((b - a) / every)); return Array.from({ length: count + 1 }, (_, index) => a + ((b - a) * index) / count); };

function barredWindow(face, hole, y, material) {
  const { rim, bar, every, sash, deep, cage } = CREAM.window;
  if (LOW) return [face.pane("creamRim", hole, y, 0.02), face.pane("glassHotelDark", [hole[0] + rim, hole[1] - rim], [y[0] + rim, y[1] - rim], 0.04)];
  const posts = along([hole[0] + rim / 2, hole[1] - rim / 2], sash).map((s) => face.pane("creamRim", [s - rim / 2, s + rim / 2], y, 0.03 - deep));
  const rails = [y[0] + rim / 2, y[0] + (y[1] - y[0]) * 0.68, y[1] - rim / 2].map((level) => face.pane("creamRim", hole, [level - rim / 2, level + rim / 2], 0.035 - deep));
  const cages = along([hole[0] + 0.05, hole[1] - 0.05], every).map((s) => face.pane("creamRim", [s - bar / 2, s + bar / 2], y, cage));
  const hoops = [0.1, 0.5, 0.9].map((share) => y[0] + (y[1] - y[0]) * share).map((level) => face.pane("creamRim", hole, [level - bar / 2, level + bar / 2], cage + 0.004));
  return [face.pane("glassHotelDark", hole, y, -deep), ...posts, ...rails, ...reveal(face, material, hole, y, [-deep, 0]), ...cages, ...hoops];
}

function wallWith(material, x, z, top, rows) {
  const face = faceOn([x[0], z], [x[1], z]);
  const local = ([a, b]) => [a - x[0], b - x[0]];
  const whole = [0, face.length];
  const windows = rows.flatMap(({ y, holes }) => holes.flatMap((hole) => barredWindow(face, local(hole), y, material)));
  if (LOW) return [face.pane(material, whole, [0, top]), ...windows];
  const bands = gapsOf([0, top], rows.map(({ y }) => y)).map((y) => shaded(face.pane(material, whole, y), 0.92, 0.84));
  return [...bands, ...rows.flatMap(({ y, holes }) => gapsOf(whole, holes.map(local)).map((part) => shaded(face.pane(material, part, y), 0.95, 0.82))), ...windows];
}

function shell(material, x, z, top, base = 0) {
  const sides = [[[x[1], z[0]], [x[1], z[1]]], [[x[1], z[1]], [x[0], z[1]]], [[x[0], z[1]], [x[0], z[0]]]].map(([from, to]) => faceOn(from, to));
  const lid = faceOn([x[0], z[0]], [x[1], z[0]]).lid("xyGreyShade", [0, x[1] - x[0]], top, [z[0] - z[1], 0], 1);
  return [...sides.map((face) => shaded(face.pane(material, [0, face.length], [base, top]), 0.8, 1)), lid];
}

function creamPieces() {
  const { x, z, top, cope, sill, rows, bay, pipes, awning } = CREAM;
  const front = faceOn([bay.x[0], bay.z[0]], [bay.x[1], bay.z[0]]);
  const hole = bay.hole.x.map((at) => at - bay.x[0]);
  const under = front.lid("creamShade", [0, front.length], bay.y[0], [bay.z[0] - z[0], 0], -1);
  const around = [[0, front.length, bay.y[0], bay.hole.y[0]], [0, front.length, bay.hole.y[1], bay.y[1]], [0, hole[0], ...bay.hole.y], [hole[1], front.length, ...bay.hole.y]].map(([a, b, low, high]) => shaded(front.pane("creamWall", [a, b], [low, high]), 0.94, 1));
  const base = [...wallWith("creamWall", x, z[0], top, rows), ...shell("creamWall", x, z, top), block("creamWall", x, cope.y, [z[0] - cope.out, z[0]]), ...around, ...barredWindow(front, hole, bay.hole.y, "creamShade"), under, ...shell("creamWall", bay.x, bay.z, bay.y[1], bay.y[0])];
  if (LOW) return base;
  return [
    ...base, block("creamShade", x, [sill.y, sill.y + sill.thick], [z[0] - sill.out, z[0]]), block("creamRim", [bay.hole.x[0] - 0.15, bay.hole.x[1] + 0.15], [bay.hole.y[1] + 0.15, bay.hole.y[1] + 0.27], [bay.z[0] - 0.4, bay.z[0]]),
    ...pipes.map(([at, wide]) => block("xyPipe", [at - wide / 2, at + wide / 2], [0, top - 0.6], [z[0] - wide - 0.05, z[0] - 0.05])), block("rustSheet", awning.x, awning.y, [z[0] - awning.out, z[0]]),
  ];
}

function slidingWindow(face, [from, to, panes], y, barred = 0) {
  const { deep, frame, sill } = DARK.window;
  const edges = Array.from({ length: panes + 1 }, (_, index) => from + ((to - from) * index) / panes);
  const glass = edges.slice(1).map((end, index) => face.pane(index % 2 ? "darkPale" : "darkPane", [edges[index], end], y, LOW ? 0.02 : -deep));
  if (LOW) return glass;
  const bars = [...edges.map((s) => face.pane("creamRim", [Math.max(from, s - frame / 2), Math.min(to, s + frame / 2)], y, 0.03 - deep)), ...[y[0], y[1] - frame].map((level) => face.pane("creamRim", [from, to], [level, level + frame], 0.032 - deep))];
  const grille = barred ? along([from + 0.05, to - 0.05], barred).map((s) => face.pane("creamRim", [s - 0.015, s + 0.015], y, 0.06)) : [];
  const ledge = [face.pane("darkSeam", [from - 0.08, to + 0.08], [y[0] - sill.thick, y[0]], sill.out), face.lid("darkSeam", [from - 0.08, to + 0.08], y[0], [0, sill.out], 1)];
  return [...glass, ...bars, ...grille, ...ledge, ...reveal(face, "darkWall", [from, to], y, [-deep, 0])];
}

function darkFace(from, to, columns, ground = []) {
  const { top, slabs, slab, eave, window: { drop } } = DARK;
  const face = faceOn(from, to);
  const whole = [0, face.length];
  const levels = [...slabs, eave.y[0]].map((level, index) => ({ y: [level - drop[1], level - drop[0]], holes: index === 0 ? ground : columns, barred: index === 0 ? DARK.barred : 0 })).filter(({ holes }) => holes.length > 0);
  const windows = levels.flatMap(({ y, holes, barred }) => holes.flatMap((hole) => slidingWindow(face, hole, y, barred)));
  const lines = slabs.flatMap((level) => [face.pane("darkSeam", whole, [level, level + slab.thick], slab.out), ...(LOW ? [] : [face.lid("darkSeam", whole, level + slab.thick, [0, slab.out], 1), face.lid("darkUnder", whole, level, [0, slab.out], -1)])]);
  if (LOW) return [face.pane("darkWall", whole, [0, top]), ...windows, ...lines];
  const plain = gapsOf([0, top], levels.map(({ y }) => y)).map((y) => shaded(face.pane("darkWall", whole, y), 0.98, 0.9));
  return [...plain, ...levels.flatMap(({ y, holes }) => gapsOf(whole, holes).map((part) => shaded(face.pane("darkWall", part, y), 0.9, 0.7))), ...windows, ...lines];
}

function darkPieces() {
  const { x, z, top, bend, back, eave, pipes } = DARK;
  const shift = (by) => (columns) => columns.map(([a, b, panes]) => [a - by, b - by, panes]);
  const street = shift(x[0]);
  const walls = [...darkFace([x[0], z[0]], [bend, z[0]], street(DARK.street), street(DARK.ground)), ...darkFace([bend, z[0] + back], [x[1], z[0] + back], shift(bend)(DARK.beyond)), ...darkFace([x[0], z[1]], [x[0], z[0]], DARK.flank.map(([a, b, panes]) => [size(z) - b, size(z) - a, panes]))];
  const rest = [[[x[1], z[0] + back], [x[1], z[1]]], [[x[1], z[1]], [x[0], z[1]]], [[bend, z[0]], [bend, z[0] + back]]].map(([from, to]) => faceOn(from, to)).map((face) => shaded(face.pane("darkWall", [0, face.length], [0, top]), 0.85, 1));
  const roof = block("darkSeam", [x[0] - eave.out, x[1]], eave.y, [z[0] - eave.out, z[1]]);
  return [...walls, ...rest, roof, ...(LOW ? [] : pipes.map((at) => block("xyPipe", [at - 0.05, at + 0.05], [0.3, eave.y[0]], [z[0] - 0.12, z[0] - 0.02])))];
}

function bluePieces() {
  const { x, z, top, band, rows, box: cabinet } = BLUE;
  return [...wallWith("blueTile", x, z[0], top, rows), ...shell("blueTile", x, z, top), block("blueShade", x, band.y, [z[0] - band.out, z[0]]), block("creamRim", cabinet.x, cabinet.y, cabinet.z)];
}

function netPieces() {
  if (LOW) return [];
  const { x, z, high, every, post } = YARD_NET;
  const net = metricGrid("lattice", [0.05, high].map((y) => [[x[0], y, z], [x[1], y, z]]), [0, 0, -1]);
  return [net, block("xyPipe", x, [high, high + post], [z - post / 2, z + post / 2]), ...along(x, every).map((at) => box("xyPipe", [post, high, post], [at, 0, z]))];
}

export const cornerWingPieces = () => [...creamPieces(), ...darkPieces(), ...bluePieces(), ...netPieces()];
