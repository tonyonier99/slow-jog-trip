import { beam, box, metricGrid } from "../city/landmarkParts.js";
import { QUALITY } from "../quality.js";
import { faceOn } from "./laneHomes.js";

export const LOW = QUALITY.id === "low";
const mid = ([a, b]) => (a + b) / 2;
const size = ([a, b]) => b - a;
export const block = (material, x, y, z) => box(material, [size(x), size(y), size(z)], [mid(x), y[0], mid(z)]);
export const cornersOf = ([x0, x1], [z0, z1]) => [[x0, z0], [x1, z0], [x1, z1], [x0, z1]];
export const steps = ([from, to], every) => { const count = Math.max(1, Math.round((to - from) / every)); return Array.from({ length: count + 1 }, (_, index) => from + ((to - from) * index) / count); };

export function framedWindow(face, [a, b], [low, high], { frame, proud, ledge, glass = "northDark", rim = "northWhite", trim = "northBand" }) {
  if (LOW) return [face.pane(glass, [a, b], [low, high], proud)];
  const centre = (a + b) / 2;
  const panes = [[a + frame, centre - frame / 2], [centre + frame / 2, b - frame]].map((reach) => face.pane(glass, reach, [low + frame, high - frame], proud * 1.6));
  return [face.pane(rim, [a, b], [low, high], proud), ...panes, face.lid(trim, [a - ledge[0], b + ledge[0]], low, [0, ledge[1]], 1), face.pane(trim, [a - ledge[0], b + ledge[0]], [low - 0.12, low], ledge[1])];
}

export const bandedPanes = (face, bands) => bands.map(([material, low, high]) => face.pane(material, [0, face.length], [low, high]));

export function rowsOfWindows({ from, to, bands, windows, rows }, look) {
  const face = faceOn(from, to);
  const pair = (at, y) => {
    const [left, right] = [at - look.wide / 2, at + look.wide / 2];
    const louver = [right + 0.06, right + 0.06 + look.louver];
    return [...framedWindow(face, [left, right], y, look), ...(LOW ? [] : [face.pane("northShaft", louver, y, look.proud), face.pane("northBand", [louver[0] - 0.04, louver[1] + look.ledge[0]], [y[0] - 0.12, y[0]], look.ledge[1])])];
  };
  return [...bandedPanes(face, bands), ...rows.flatMap((y) => windows.flatMap((at) => pair(at, y)))];
}

export function railPieces({ from, to, y }, { high, every, bar }, material = "northDark") {
  const run = Math.hypot(to[0] - from[0], to[1] - from[1]);
  const at = (share, level) => [from[0] + (to[0] - from[0]) * share, level, from[1] + (to[1] - from[1]) * share];
  const count = Math.max(1, Math.round(run / every));
  const posts = Array.from({ length: count + 1 }, (_, index) => box(material, [bar, high, bar], at(index / count, y)));
  return [...posts, ...[0.5, 1].map((share) => beam(material, at(0, y + high * share), at(1, y + high * share), [bar, bar]))];
}

export function archedGable(material, [x0, x1], base, rise, z, count) {
  const xs = steps([x0, x1], (x1 - x0) / count);
  const top = xs.map((x) => { const share = (x - x0) / (x1 - x0); return base + rise * Math.sin(Math.PI * share) ** 0.7; });
  return metricGrid(material, [xs.map((x) => [x, base, z]), xs.map((x, index) => [x, top[index], z])], [0, 0, -1]);
}
