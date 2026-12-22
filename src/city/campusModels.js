// 規則見 docs/技術規範.md 第 9 節第 60、89 條（逢甲校舍專屬模型：照照片的面貼上玻璃格、墩柱、弧形凸窗、門廊、雨遮、台階、陽台與細線；頂點色方塊，併進原本的建築網格）。
import * as THREE from "three";
import { DRESS } from "./dressConfig.js";
import { frameOf, pushBox, pushFin, pushPanel, pushSolidBox } from "./detailBuffers.js";
import { QUALITY } from "../quality.js";
import { EXTRA_KINDS } from "./campusModelKinds.js";

const FULL = QUALITY.id === "high";
const tone = (hex) => new THREE.Color(hex);
const longEdges = (building) => building.edges.filter((edge) => edge.length >= DRESS.band.minEdge);
const gapTo = (edge, [x, z]) => Math.hypot(edge.mid[0] - x, edge.mid[1] - z);

function anchorOf(building, near) {
  const edge = longEdges(building).reduce((best, item) => (gapTo(item, near) < gapTo(best, near) ? item : best));
  const frame = frameOf(edge);
  const s = (near[0] - edge.a[0]) * frame.along[0] + (near[1] - edge.a[1]) * frame.along[1];
  return { edge, frame, s };
}

const shift = ([s0, s1], s) => [s + s0, s + s1];

function pushGrid(out, frame, span, [low, high], [t0, t1], { glass, bar, cols, rows, barColor }) {
  pushBox(out, frame, span, [low, high], [t0, t1], tone(glass));
  const paint = tone(barColor);
  const [width, height] = [(span[1] - span[0]) / cols, (high - low) / rows];
  for (let col = 0; col <= cols; col += 1) {
    const s = span[0] + col * width;
    pushBox(out, frame, [s - bar / 2, s + bar / 2], [low, high], [t1, t1 + bar], paint);
  }
  for (let row = 0; row <= rows; row += 1) {
    const y = low + row * height;
    pushBox(out, frame, span, [y - bar / 2, y + bar / 2], [t1, t1 + bar], paint);
  }
}

// 見 docs/技術規範.md 第 9 節第 164 條「鰭片弧度」（bow：沒設定照舊）。
function pushBowedPier(out, frame, edges, [low, high], reach, { depth, parts }, paint) {
  for (let part = 0; part < parts; part += 1) {
    const offset = depth * Math.sin((Math.PI * (part + 0.5)) / parts);
    const [y0, y1] = [low + ((high - low) * part) / parts, low + ((high - low) * (part + 1)) / parts];
    pushFin(out, frame, edges, [y0, y1], [offset, offset + reach], paint);
  }
}

function pushPiers(out, frame, span, [low, high], { every, width, out: reach, color, bow }) {
  const count = Math.max(1, Math.round((span[1] - span[0]) / every));
  for (let index = 0; index <= count; index += 1) {
    const s = span[0] + ((span[1] - span[0]) * index) / count;
    const edges = [s - width / 2, s + width / 2];
    if (bow) pushBowedPier(out, frame, edges, [low, high], reach, bow, tone(color));
    else pushSolidBox(out, frame, edges, [low, high], [0, reach], tone(color));
  }
}

function pushPrism(out, frame, [s, t], radius, [low, high], sides, color) {
  const at = (angle, y) => [frame.origin[0] + frame.along[0] * (s + Math.cos(angle) * radius) + frame.out[0] * (t + Math.sin(angle) * radius), y, frame.origin[1] + frame.along[1] * (s + Math.cos(angle) * radius) + frame.out[1] * (t + Math.sin(angle) * radius)];
  for (let side = 0; side < sides; side += 1) {
    const [a0, a1] = [(side / sides) * Math.PI * 2, ((side + 1) / sides) * Math.PI * 2];
    const mid = (a0 + a1) / 2;
    pushPanel(out, [at(a0, low), at(a1, low), at(a1, high), at(a0, high)], [frame.along[0] * Math.cos(mid) + frame.out[0] * Math.sin(mid), 0, frame.along[1] * Math.cos(mid) + frame.out[1] * Math.sin(mid)], color);
  }
}

function pushBayFrames(out, world, point, normalAt, [a0, a1], rows, { color, width }) {
  const paint = tone(color);
  const mid = (a0 + a1) / 2;
  const [p, q] = [point(a0, 0.05), point(a0 + width, 0.05)];
  rows.forEach(([y0, y1]) => {
    pushPanel(out, [world(p, y0), world(q, y0), world(q, y1), world(p, y1)], normalAt(mid), paint);
    const [m, n] = [point(a0, 0.05), point(a1, 0.05)];
    const bar = y0 + (y1 - y0) * 0.7;
    pushPanel(out, [world(m, bar), world(n, bar), world(n, bar + 0.06), world(m, bar + 0.06)], normalAt(mid), paint);
  });
}

function pushBay(out, frame, span, [low, high], { bulge, facets, wall, glass, rows, inset, from = 0, frames = null }) {
  const chord = span[1] - span[0];
  const radius = (chord * chord) / (8 * bulge) + bulge / 2;
  const half = Math.asin(chord / 2 / radius);
  const centre = [(span[0] + span[1]) / 2, from + bulge - radius];
  const point = (angle, grow = 0) => [centre[0] + Math.sin(angle) * (radius + grow), centre[1] + Math.cos(angle) * (radius + grow)];
  const world = ([s, t], y) => [frame.origin[0] + frame.along[0] * s + frame.out[0] * t, y, frame.origin[1] + frame.along[1] * s + frame.out[1] * t];
  const normalAt = (angle) => [frame.along[0] * Math.sin(angle) + frame.out[0] * Math.cos(angle), 0, frame.along[1] * Math.sin(angle) + frame.out[1] * Math.cos(angle)];
  for (let facet = 0; facet < facets; facet += 1) {
    const [a0, a1] = [-half + (2 * half * facet) / facets, -half + (2 * half * (facet + 1)) / facets];
    const mid = (a0 + a1) / 2;
    const normal = normalAt(mid);
    pushPanel(out, [world(point(a0), low), world(point(a1), low), world(point(a1), high), world(point(a0), high)], normal, tone(wall));
    rows.forEach(([y0, y1]) => {
      const [p, q] = [point(a0 + (a1 - a0) * inset, 0.03), point(a1 - (a1 - a0) * inset, 0.03)];
      pushPanel(out, [world(p, y0), world(q, y0), world(q, y1), world(p, y1)], normal, tone(glass));
    });
    if (frames) pushBayFrames(out, world, point, normalAt, [a0, a1], rows, { ...frames, width: frames.width / radius });
  }
  pushPanel(out, [world(point(-half), high), world(point(half), high), world([span[1], from], high), world([span[0], from], high)], [0, 1, 0], tone(wall));
}

const worldOf = (frame) => (s, y, t) => [frame.origin[0] + frame.along[0] * s + frame.out[0] * t, y, frame.origin[1] + frame.along[1] * s + frame.out[1] * t];

function pushSlope(out, world, frame, [s0, y0], [s1, y1], { depth, thick }, paint) {
  const [rise, length] = [y1 - y0, s1 - s0];
  const normal = [-frame.along[0] * rise, length, -frame.along[1] * rise].map((value) => value / Math.hypot(rise, length));
  pushPanel(out, [world(s0, y0, 0), world(s1, y1, 0), world(s1, y1, depth), world(s0, y0, depth)], normal.map((value) => -value), paint);
  pushPanel(out, [world(s0, y0 + thick, 0), world(s1, y1 + thick, 0), world(s1, y1 + thick, depth), world(s0, y0 + thick, depth)], normal, paint);
  pushPanel(out, [world(s0, y0, depth), world(s1, y1, depth), world(s1, y1 + thick, depth), world(s0, y0 + thick, depth)], [frame.out[0], 0, frame.out[1]], paint);
}

function pushGull(out, frame, span, spec) {
  const { profile, depth, thick, color, edge, post, posts, inset } = spec;
  const world = worldOf(frame);
  const width = span[1] - span[0];
  const points = profile.map(([share, y]) => [span[0] + share * width, y]);
  points.slice(1).forEach((to, index) => pushSlope(out, world, frame, points[index], to, { depth, thick }, tone(color)));
  points.slice(1).forEach((to, index) => pushSlope(out, world, frame, [points[index][0], points[index][1] + thick], [to[0], to[1] + thick], { depth: depth + edge.out, thick: edge.thick }, tone(edge.color)));
  const lowest = Math.min(...points.map(([, y]) => y));
  posts.forEach((share) => pushBox(out, frame, [span[0] + share * width - post / 2, span[0] + share * width + post / 2], [0, lowest], [depth - inset - post / 2, depth - inset + post / 2], tone(color)));
}

function pushRails(out, frame, span, { at, count, rise, run, from, height, bar, post, color, base = 0 }) {
  const world = worldOf(frame);
  const paint = tone(color);
  const [t0, t1] = [from - 0.3, from + run * count + 0.3];
  const [y0, y1] = [base + rise * count + height, base + height];
  at.forEach((share) => {
    const s = span[0] + share * (span[1] - span[0]);
    const strip = (lift, side) => pushPanel(out, [world(s + side, y0 + lift, t0), world(s + side, y1 + lift, t1), world(s + side, y1 + lift + bar, t1), world(s + side, y0 + lift + bar, t0)], [frame.along[0] * Math.sign(side), 0, frame.along[1] * Math.sign(side)], paint);
    [-bar / 2, bar / 2].forEach((side) => strip(0, side));
    pushPanel(out, [world(s - bar / 2, y0 + bar, t0), world(s + bar / 2, y0 + bar, t0), world(s + bar / 2, y1 + bar, t1), world(s - bar / 2, y1 + bar, t1)], [0, 1, 0], paint);
    [t0 + 0.15, (t0 + t1) / 2, t1 - 0.15].forEach((t) => {
      const floor = base + Math.max(0, rise * Math.ceil(count - (t - from) / run));
      pushBox(out, frame, [s - post / 2, s + post / 2], [floor, y0 + ((y1 - y0) * (t - t0)) / (t1 - t0)], [t - post / 2, t + post / 2], paint);
    });
  });
}

function pushSteps(out, frame, span, { count, rise, run, from, color, base = 0 }) {
  const paint = tone(color);
  for (let step = 0; step < count; step += 1) {
    pushSolidBox(out, frame, span, [0, base + rise * (count - step)], [from + run * step, from + run * (step + 1)], paint);
  }
}

function pushLines(out, building, { heights, thick, proud, color, perStorey }) {
  const paint = tone(color);
  longEdges(building).forEach((edge) => {
    const frame = frameOf(edge);
    for (let storey = 0; storey < building.levels; storey += 1) {
      heights.forEach((h) => pushBox(out, frame, [0, edge.length], [storey * perStorey + h, storey * perStorey + h + thick], [0, proud], paint));
    }
  });
}

function pushTerraces(out, frame, span, { levels, out: reach, thick, color, planter, stain }) {
  levels.forEach((level) => {
    pushSolidBox(out, frame, span, [level - thick, level], [0, reach], tone(color));
    pushBox(out, frame, span, [level, level + planter.height], [reach - planter.width, reach], tone(planter.color));
    if (FULL) pushBox(out, frame, span, [level - thick - stain.drop, level - thick], [reach - 0.02, reach - 0.01], tone(stain.color));
  });
}

const KINDS = Object.freeze({
  panel: (out, frame, span, spec) => pushSolidBox(out, frame, span, spec.y, spec.out, tone(spec.color)),
  grid: (out, frame, span, spec) => pushGrid(out, frame, span, spec.y, spec.out, spec),
  piers: (out, frame, span, spec) => pushPiers(out, frame, span, spec.y, spec),
  bay: (out, frame, span, spec) => pushBay(out, frame, span, spec.y, spec),
  gull: (out, frame, span, spec) => pushGull(out, frame, span, spec),
  steps: (out, frame, span, spec) => pushSteps(out, frame, span, spec),
  rails: (out, frame, span, spec) => pushRails(out, frame, span, spec),
  terraces: (out, frame, span, spec) => pushTerraces(out, frame, span, spec),
  columns: (out, frame, span, spec) => spec.at.forEach((s) => pushPrism(out, frame, [span[0] + s, spec.t], spec.radius, spec.y, FULL ? spec.sides : Math.max(4, spec.sides / 2), tone(spec.color))),
  ...EXTRA_KINDS,
});

export function pushCampusModels(out, building, models) {
  models.forEach((spec) => {
    if (spec.fullOnly && !FULL) return;
    if (spec.kind === "lines") {
      if (FULL) pushLines(out, building, spec);
      return;
    }
    const { frame, s } = anchorOf(building, spec.near);
    KINDS[spec.kind](out, frame, shift(spec.span, s), spec);
  });
}
