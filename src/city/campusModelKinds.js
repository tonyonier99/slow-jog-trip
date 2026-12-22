// 規則見 docs/技術規範.md 第 9 節第 89 條。
import * as THREE from "three";
import { pushBox, pushPanel, pushSolidBox } from "./detailBuffers.js";
import { FACADE_KINDS } from "./campusFacadeKinds.js";

const tone = (hex) => new THREE.Color(hex);
const worldOf = (frame) => (s, y, t) => [frame.origin[0] + frame.along[0] * s + frame.out[0] * t, y, frame.origin[1] + frame.along[1] * s + frame.out[1] * t];
const sub = (a, b) => [a[0] - b[0], a[1] - b[1], a[2] - b[2]];
const add = (a, b) => [a[0] + b[0], a[1] + b[1], a[2] + b[2]];
const scale = (a, k) => [a[0] * k, a[1] * k, a[2] * k];
const unit = (a) => scale(a, 1 / Math.hypot(...a));
const cross = (a, b) => [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]];

function pushBeam(out, from, to, size, color) {
  const axis = unit(sub(to, from));
  const side = unit(Math.abs(axis[1]) > 0.95 ? [1, 0, 0] : cross(axis, [0, 1, 0]));
  const up = unit(cross(side, axis));
  const corner = (point, a, b) => add(point, add(scale(side, (a * size) / 2), scale(up, (b * size) / 2)));
  [[side, 1, 0], [scale(side, -1), -1, 0], [up, 0, 1], [scale(up, -1), 0, -1]].forEach(([normal, a, b]) => {
    const [p, q] = a !== 0 ? [[a, -1], [a, 1]] : [[-1, b], [1, b]];
    pushPanel(out, [corner(from, ...p), corner(to, ...p), corner(to, ...q), corner(from, ...q)], normal, color);
  });
}

function pushLedges(out, frame, span, { levels, thick, out: reach, color }) {
  levels.forEach((level) => pushSolidBox(out, frame, span, [level, level + thick], reach, tone(color)));
}

const postSpots = ([s0, s1], every) => {
  const count = Math.max(1, Math.round((s1 - s0) / every));
  return Array.from({ length: count + 1 }, (_, index) => s0 + ((s1 - s0) * index) / count);
};

function pushGuard(out, frame, span, { levels, t, height, bar, post, every, mid, color }) {
  const paint = tone(color);
  levels.forEach((y) => {
    postSpots(span, every).forEach((s) => pushBox(out, frame, [s - post / 2, s + post / 2], [y, y + height], [t - post / 2, t + post / 2], paint));
    [height, ...(mid ? [height * mid] : [])].forEach((h) => pushSolidBox(out, frame, span, [y + h - bar, y + h], [t - bar / 2, t + bar / 2], paint));
  });
}

function pushRampDeck(out, world, frame, span, [y0, y1], [t0, t1], paint) {
  const [s0, s1] = span;
  const rise = y1 - y0;
  const length = s1 - s0;
  const normal = unit([-frame.along[0] * rise, length, -frame.along[1] * rise]);
  pushPanel(out, [world(s0, y0, t0), world(s1, y1, t0), world(s1, y1, t1), world(s0, y0, t1)], normal, paint);
  pushPanel(out, [world(s0, 0, t1), world(s1, 0, t1), world(s1, y1, t1), world(s0, y0, t1)], [frame.out[0], 0, frame.out[1]], paint);
  const high = y0 > y1 ? s0 : s1;
  const end = high === s0 ? -1 : 1;
  pushPanel(out, [world(high, 0, t0), world(high, 0, t1), world(high, Math.max(y0, y1), t1), world(high, Math.max(y0, y1), t0)], [frame.along[0] * end, 0, frame.along[1] * end], paint);
}

// 見 docs/技術規範.md 第 9 節第 133 條「坡道」：rail.both 為真時坡道內外兩側都有扶手；沒設照舊只有外側。
// 見 docs/技術規範.md 第 9 節第 139 條「坡道扶手」：橫桿高度照 rail.bars（雙道 0.85／0.65），立柱高到最高那道。
function pushRampRail(out, frame, span, rise, rail, t) {
  const world = worldOf(frame);
  const yAt = (s) => rise[0] + ((rise[1] - rise[0]) * (s - span[0])) / (span[1] - span[0]);
  const paint = tone(rail.color);
  const top = Math.max(...rail.bars);
  postSpots(span, rail.every).forEach((s) => pushBox(out, frame, [s - rail.post / 2, s + rail.post / 2], [yAt(s), yAt(s) + top], [t - rail.post / 2, t + rail.post / 2], paint));
  rail.bars.forEach((h) => pushBeam(out, world(span[0], rise[0] + h, t), world(span[1], rise[1] + h, t), rail.bar, paint));
}

function pushRamp(out, frame, span, { rise, out: reach, color, rail }) {
  pushRampDeck(out, worldOf(frame), frame, span, rise, reach, tone(color));
  const sides = rail.both ? [reach[1] - rail.inset, reach[0] + rail.inset] : [reach[1] - rail.inset];
  sides.forEach((t) => pushRampRail(out, frame, span, rise, rail, t));
}

function pushTank(out, frame, span, { t, y, size: [width, height, depth], legs, leg, color, legColor }) {
  const s = (span[0] + span[1]) / 2;
  const [s0, s1, t0, t1] = [s - width / 2, s + width / 2, t - depth / 2, t + depth / 2];
  const paint = tone(legColor);
  [[s0, t0], [s1 - leg, t0], [s0, t1 - leg], [s1 - leg, t1 - leg]].forEach(([ls, lt]) => pushBox(out, frame, [ls, ls + leg], [y, y + legs], [lt, lt + leg], paint));
  pushSolidBox(out, frame, [s0, s1], [y + legs, y + legs + height], [t0, t1], tone(color));
}

function pushStruts(out, frame, span, { struts, size, color }) {
  const world = worldOf(frame);
  const paint = tone(color);
  struts.forEach(({ from, to }) => pushBeam(out, world(span[0] + from[0], from[1], from[2]), world(span[0] + to[0], to[1], to[2]), size, paint));
}

// 見 docs/技術規範.md 第 9 節第 101 條「半圓筒雨庇」：沿 out 方向伸出的半圓筒殼，內外兩面都畫。
function pushVault(out, frame, span, { y, out: reach, sides, color }) {
  const world = worldOf(frame);
  const paint = tone(color);
  const [centre, radius] = [(span[0] + span[1]) / 2, (span[1] - span[0]) / 2];
  const point = (angle, t) => world(centre - Math.cos(angle) * radius, y + Math.sin(angle) * radius, t);
  const normalAt = (angle, sign) => [-frame.along[0] * Math.cos(angle) * sign, Math.sin(angle) * sign, -frame.along[1] * Math.cos(angle) * sign];
  for (let side = 0; side < sides; side += 1) {
    const [a0, a1] = [(side / sides) * Math.PI, ((side + 1) / sides) * Math.PI];
    const quad = [point(a0, reach[0]), point(a1, reach[0]), point(a1, reach[1]), point(a0, reach[1])];
    pushPanel(out, quad, normalAt((a0 + a1) / 2, 1), paint);
    pushPanel(out, quad, normalAt((a0 + a1) / 2, -1), paint);
  }
}

// 見 docs/技術規範.md 第 9 節第 180 條「東面坡道」：頂面沿 span 傾斜的實心矮牆（top 是 span 兩端的牆頂高）。
function pushSlopeWall(out, frame, span, { top: [y0, y1], out: [t0, t1], color }) {
  const world = worldOf(frame);
  const paint = tone(color);
  const [s0, s1] = span;
  const outward = [frame.out[0], 0, frame.out[1]];
  const along = [frame.along[0], 0, frame.along[1]];
  const face = (t, sign) => pushPanel(out, [world(s0, 0, t), world(s1, 0, t), world(s1, y1, t), world(s0, y0, t)], scale(outward, sign), paint);
  face(t1, 1);
  face(t0, -1);
  pushPanel(out, [world(s0, y0, t0), world(s1, y1, t0), world(s1, y1, t1), world(s0, y0, t1)], unit([-frame.along[0] * (y1 - y0), s1 - s0, -frame.along[1] * (y1 - y0)]), paint);
  pushPanel(out, [world(s0, 0, t0), world(s0, 0, t1), world(s0, y0, t1), world(s0, y0, t0)], scale(along, -1), paint);
  pushPanel(out, [world(s1, 0, t0), world(s1, 0, t1), world(s1, y1, t1), world(s1, y1, t0)], along, paint);
}

// 見 docs/技術規範.md 第 9 節第 149 條「圖書館東面」：山牆門廊頂上的三角形山牆＋兩片斜屋面（前後兩面都有三角形）。
function pushGable(out, frame, span, { base, apex, out: [t0, t1], roof, color, roofColor = color }) {
  const world = worldOf(frame);
  const paint = tone(color);
  const [s0, s1] = span;
  const mid = (s0 + s1) / 2;
  const face = (t, sign) => pushPanel(out, [world(s0, base, t), world(s1, base, t), world(mid, apex, t), world(mid, apex, t)], [frame.out[0] * sign, 0, frame.out[1] * sign], paint);
  face(t1, 1);
  face(t0, -1);
  const slope = (edge, sign) => {
    const run = Math.abs(mid - edge);
    const normal = unit([frame.along[0] * sign * (apex - base), run, frame.along[1] * sign * (apex - base)]);
    pushPanel(out, [world(edge, base + roof, t0), world(edge, base + roof, t1), world(mid, apex + roof, t1), world(mid, apex + roof, t0)], normal, tone(roofColor));
  };
  slope(s0, -1);
  slope(s1, 1);
}

// 見 docs/技術規範.md 第 9 節第 180 條「東面第三輪」：任意四邊形（頂點是 [s, y, t]），給弧線與斜面用；預設正反兩面都畫，flat 只畫朝外那面；第 186 條：四邊形自己帶 facing（[沿牆, 往外, 往上] 的法線）時照它的方向，沒設照舊朝外。
function pushQuads(out, frame, span, { quads, flat = false }) {
  const world = worldOf(frame);
  quads.forEach(({ points, color, facing }) => {
    const corners = points.map(([s, y, t]) => world(span[0] + s, y, t));
    const normal = unit(cross(sub(corners[1], corners[0]), sub(corners[2], corners[0])));
    const paint = tone(color);
    if (flat) {
      const [side, front, up = 0] = facing ?? [0, 1];
      pushPanel(out, corners, [frame.along[0] * side + frame.out[0] * front, up, frame.along[1] * side + frame.out[1] * front], paint);
      return;
    }
    [1, -1].forEach((sign) => pushPanel(out, corners, scale(normal, sign), paint));
  });
}

// 見 docs/技術規範.md 第 9 節第 185 條：直接用遊戲座標（x 往東、z 往南）的方塊與四邊形，不跟著外框某一條邊。
const WORLD_FRAME = Object.freeze({ origin: Object.freeze([0, 0]), along: Object.freeze([1, 0]), out: Object.freeze([0, 1]) });

function pushWorld(out, { boxes, quads }) {
  boxes.forEach(({ x, y, z, color }) => pushSolidBox(out, WORLD_FRAME, x, y, z, tone(color)));
  quads.forEach(({ points, normal, color }) => pushPanel(out, points, normal, tone(color)));
}

export const EXTRA_KINDS = Object.freeze({
  world: (out, frame, span, spec) => pushWorld(out, spec),
  ...FACADE_KINDS,
  gable: (out, frame, span, spec) => pushGable(out, frame, span, spec),
  ledges: (out, frame, span, spec) => pushLedges(out, frame, span, spec),
  guard: (out, frame, span, spec) => pushGuard(out, frame, span, spec),
  ramp: (out, frame, span, spec) => pushRamp(out, frame, span, spec),
  tank: (out, frame, span, spec) => pushTank(out, frame, span, spec),
  struts: (out, frame, span, spec) => pushStruts(out, frame, span, spec),
  vault: (out, frame, span, spec) => pushVault(out, frame, span, spec),
  quads: (out, frame, span, spec) => pushQuads(out, frame, span, spec),
  slopeWall: (out, frame, span, spec) => pushSlopeWall(out, frame, span, spec),
});
