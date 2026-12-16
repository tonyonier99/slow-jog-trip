// 規則見 docs/技術規範.md 第 9 節第 60 條（逢甲校舍專屬模型：照照片的面貼上玻璃格、墩柱、弧形凸窗、門廊、雨遮、台階、陽台與細線；頂點色方塊，併進原本的建築網格）。
import * as THREE from "three";
import { DRESS } from "./dressConfig.js";
import { frameOf, pushBox, pushPanel, pushSolidBox } from "./detailBuffers.js";
import { QUALITY } from "../quality.js";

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

function pushPiers(out, frame, span, [low, high], { every, width, out: reach, color }) {
  const count = Math.max(1, Math.round((span[1] - span[0]) / every));
  for (let index = 0; index <= count; index += 1) {
    const s = span[0] + ((span[1] - span[0]) * index) / count;
    pushSolidBox(out, frame, [s - width / 2, s + width / 2], [low, high], [0, reach], tone(color));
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

function pushBay(out, frame, span, [low, high], { bulge, facets, wall, glass, rows, inset, from = 0 }) {
  const chord = span[1] - span[0];
  const radius = (chord * chord) / (8 * bulge) + bulge / 2;
  const half = Math.asin(chord / 2 / radius);
  const centre = [(span[0] + span[1]) / 2, from + bulge - radius];
  const point = (angle, grow = 0) => [centre[0] + Math.sin(angle) * (radius + grow), centre[1] + Math.cos(angle) * (radius + grow)];
  const world = ([s, t], y) => [frame.origin[0] + frame.along[0] * s + frame.out[0] * t, y, frame.origin[1] + frame.along[1] * s + frame.out[1] * t];
  for (let facet = 0; facet < facets; facet += 1) {
    const [a0, a1] = [-half + (2 * half * facet) / facets, -half + (2 * half * (facet + 1)) / facets];
    const mid = (a0 + a1) / 2;
    const normal = [frame.along[0] * Math.sin(mid) + frame.out[0] * Math.cos(mid), 0, frame.along[1] * Math.sin(mid) + frame.out[1] * Math.cos(mid)];
    pushPanel(out, [world(point(a0), low), world(point(a1), low), world(point(a1), high), world(point(a0), high)], normal, tone(wall));
    rows.forEach(([y0, y1]) => {
      const [p, q] = [point(a0 + (a1 - a0) * inset, 0.03), point(a1 - (a1 - a0) * inset, 0.03)];
      pushPanel(out, [world(p, y0), world(q, y0), world(q, y1), world(p, y1)], normal, tone(glass));
    });
  }
  pushPanel(out, [world(point(-half), high), world(point(half), high), world([span[1], from], high), world([span[0], from], high)], [0, 1, 0], tone(wall));
}

function pushGull(out, frame, span, { low, high, depth, thick, color, post }) {
  const mid = (span[0] + span[1]) / 2;
  const world = (s, y, t) => [frame.origin[0] + frame.along[0] * s + frame.out[0] * t, y, frame.origin[1] + frame.along[1] * s + frame.out[1] * t];
  const paint = tone(color);
  [[span[0], mid], [mid, span[1]]].forEach(([s0, s1]) => {
    const [y0, y1] = s0 === span[0] ? [high, low] : [low, high];
    const rise = y1 - y0;
    const length = s1 - s0;
    const normal = [-frame.along[0] * rise, length, -frame.along[1] * rise].map((value) => value / Math.hypot(rise, length));
    [0, thick].forEach((lift, index) => {
      const corners = [world(s0, y0 + lift, 0), world(s1, y1 + lift, 0), world(s1, y1 + lift, depth), world(s0, y0 + lift, depth)];
      pushPanel(out, corners, index === 0 ? normal.map((value) => -value) : normal, paint);
    });
  });
  [span[0] + 0.6, mid, span[1] - 0.6].forEach((s) => pushBox(out, frame, [s - post / 2, s + post / 2], [0, low], [depth - 0.6 - post / 2, depth - 0.6 + post / 2], paint));
}

function pushSteps(out, frame, span, { count, rise, run, from, color }) {
  const paint = tone(color);
  for (let step = 0; step < count; step += 1) {
    pushSolidBox(out, frame, span, [0, rise * (count - step)], [from + run * step, from + run * (step + 1)], paint);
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
  terraces: (out, frame, span, spec) => pushTerraces(out, frame, span, spec),
  columns: (out, frame, span, spec) => spec.at.forEach((s) => pushPrism(out, frame, [span[0] + s, spec.t], spec.radius, spec.y, FULL ? spec.sides : Math.max(4, spec.sides / 2), tone(spec.color))),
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
