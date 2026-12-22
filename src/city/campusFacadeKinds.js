// 規則見 docs/技術規範.md 第 9 節第 184 條「第二輪：開洞牆」（campusModels.js 的零件種類：有厚度的開洞牆、分片玻璃、冷氣室外機、素面貼片）。
import * as THREE from "three";
import { QUALITY } from "../quality.js";
import { pushBox, pushFin, pushPanel } from "./detailBuffers.js";

const FULL = QUALITY.id === "high";
const FAN_SIDES = 8;
const BAR_PROUD = 0.03;
const LID = 0.3;
const tone = (hex) => new THREE.Color(hex);
const pointOf = ({ origin, along, out }) => (s, y, t) => [origin[0] + along[0] * s + out[0] * t, y, origin[1] + along[1] * s + out[1] * t];
const pick = (list, a, b) => {
  const value = Math.sin(a * 127.1 + b * 311.7) * 43758.5453;
  return list[Math.floor((value - Math.floor(value)) * list.length)];
};

function pushFace(out, frame, [s0, s1], [y0, y1], t, paint) {
  const at = pointOf(frame);
  pushPanel(out, [at(s0, y0, t), at(s1, y0, t), at(s1, y1, t), at(s0, y1, t)], [frame.out[0], 0, frame.out[1]], paint);
}

function pushReveals(out, frame, start, { y, holes }, [back, front], paint) {
  const at = pointOf(frame);
  holes.forEach(([a, b]) => {
    const lid = (level, up) => pushPanel(out, [at(start + a, level, back), at(start + b, level, back), at(start + b, level, front), at(start + a, level, front)], [0, up, 0], paint);
    lid(y[0], 1);
    lid(y[1], -1);
  });
}

function pushJambs(out, frame, [s0, s1], { y, holes }, reach, paint) {
  const inside = holes.map(([a, b]) => [s0 + a, s0 + b]).sort((a, b) => a[0] - b[0]);
  const starts = [s0, ...inside.map(([, end]) => end)];
  const ends = [...inside.map(([start]) => start), s1];
  starts.forEach((start, index) => {
    if (ends[index] > start) pushFin(out, frame, [start, ends[index]], y, reach, paint);
  });
}

function pushCutWall(out, frame, span, { y: [low, high], out: reach, rows, color }) {
  const paint = tone(color);
  const sorted = [...rows].sort((a, b) => a.y[0] - b.y[0]);
  const bottoms = [low, ...sorted.map((row) => row.y[1])];
  const tops = [...sorted.map((row) => row.y[0]), high];
  bottoms.forEach((bottom, index) => {
    if (tops[index] > bottom) pushFace(out, frame, span, [bottom, tops[index]], reach[1], paint);
  });
  sorted.forEach((row) => {
    pushJambs(out, frame, span, row, reach, paint);
    pushReveals(out, frame, span[0], row, reach, paint);
  });
  pushFin(out, frame, span, [high - LID, high], reach, paint);
  pushReveals(out, frame, span[0], { y: [high, low], holes: [[0, span[1] - span[0]]] }, reach, paint);
}

function pushPaneBars(out, frame, [s0, s1], [y0, y1], { t, cols, rows, bar, barColor }) {
  const paint = tone(barColor);
  const front = t + BAR_PROUD;
  const width = (s1 - s0) / cols;
  for (let col = 0; col <= cols; col += 1) {
    const s = s0 + col * width;
    pushFace(out, frame, [Math.max(s0, s - bar / 2), Math.min(s1, s + bar / 2)], [y0, y1], front, paint);
  }
  [0, ...rows.map(({ upTo }) => upTo)].forEach((share) => {
    const y = y0 + (y1 - y0) * share;
    pushFace(out, frame, [s0, s1], [Math.max(y0, y - bar / 2), Math.min(y1, y + bar / 2)], front, paint);
  });
}

function pushPanes(out, frame, [s0, s1], spec) {
  const { y, t, cols, rows, bar } = spec;
  const width = (s1 - s0) / cols;
  const at = (share) => y[0] + (y[1] - y[0]) * share;
  rows.forEach(({ upTo, tints }, row) => {
    const band = [at(row === 0 ? 0 : rows[row - 1].upTo), at(upTo)];
    if (!FULL) {
      pushFace(out, frame, [s0, s1], band, t, tone(tints[0]));
      return;
    }
    for (let col = 0; col < cols; col += 1) pushFace(out, frame, [s0 + col * width, s0 + (col + 1) * width], band, t, tone(pick(tints, frame.origin[0] + s0 + col, y[0] + row)));
  });
  if (bar) pushPaneBars(out, frame, [s0, s1], y, spec);
}

function pushFan(out, frame, [s, y], radius, t, paint) {
  const at = pointOf(frame);
  const spot = (step) => at(s + Math.cos((step / FAN_SIDES) * Math.PI * 2) * radius, y + Math.sin((step / FAN_SIDES) * Math.PI * 2) * radius, t);
  const centre = at(s, y, t);
  for (let step = 0; step < FAN_SIDES; step += 2) pushPanel(out, [centre, spot(step), spot(step + 1), spot(step + 2)], [frame.out[0], 0, frame.out[1]], paint);
}

function pushCoolers(out, frame, [base], { at, size: [width, height, depth], t, color, fan }) {
  const [paint, dark] = [tone(color), tone(fan.color)];
  at.forEach(([offset, y]) => {
    const s = base + offset;
    pushBox(out, frame, [s - width / 2, s + width / 2], [y, y + height], [t, t + depth], paint);
    if (FULL) Array.from({ length: fan.count }, (_, index) => pushFan(out, frame, [s + fan.shift * width, y + (height * (index + 0.5)) / fan.count], fan.radius, t + depth + fan.proud, dark));
  });
}

export const FACADE_KINDS = Object.freeze({
  face: (out, frame, span, { y, t, color }) => pushFace(out, frame, span, y, t, tone(color)),
  cutWall: (out, frame, span, spec) => pushCutWall(out, frame, span, spec),
  panes: (out, frame, span, spec) => pushPanes(out, frame, span, spec),
  coolers: (out, frame, span, spec) => pushCoolers(out, frame, span, spec),
});
