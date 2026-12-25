import { box } from "../city/landmarkParts.js";
import { faceOn } from "./laneHomes.js";

export const mid = ([a, b]) => (a + b) / 2;
export const size = ([a, b]) => b - a;
export const block = (material, x, y, z) => box(material, [size(x), size(y), size(z)], [mid(x), y[0], mid(z)]);
export const lifted = ([low, high], by) => [low + by, high + by];
export const around = (centre, wide) => [centre - wide / 2, centre + wide / 2];
const corners = ({ x, z }) => [[x[0], z[0]], [x[1], z[0]], [x[1], z[1]], [x[0], z[1]]];
export const ringOf = corners;
export const facesOf = (home) => corners(home).map((from, index, all) => faceOn(from, all[(index + 1) % all.length]));

const SASH = Object.freeze({ width: 0.07, proud: 0.03 });
export function sashWindow(face, hole, y, { glass, frame, lights = 3, bar = 0.66 }) {
  const { width, proud } = SASH;
  const marks = Array.from({ length: lights + 1 }, (_, index) => hole[0] + (size(hole) * index) / lights);
  const levels = [y[0], y[0] + size(y) * bar, y[1]];
  return [
    face.pane(glass, hole, y, proud),
    ...marks.map((s) => face.pane(frame, around(s, width), y, proud * 2)),
    ...levels.map((level) => face.pane(frame, hole, around(level, width), proud * 2.2)),
  ];
}
