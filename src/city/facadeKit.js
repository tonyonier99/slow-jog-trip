// 規則見 docs/技術規範.md 第 9 節第 33 條。
import * as THREE from "three";
import { CITY, DETAIL } from "./cityConfig.js";
import { frameOf, pushBox, pushPanel, pushSolidBox } from "./detailBuffers.js";
import { hash, insideRing } from "./planMath.js";
import { QUALITY } from "../quality.js";

const tone = (hex) => new THREE.Color(hex);
const GRILLE = tone(DETAIL.grille.color);
const FULL = QUALITY.id === "high";
const between = ([low, high], share) => low + (high - low) * share;
const pickTone = (list, index, salt) => tone(list[Math.floor(hash(index, salt) * list.length)]);
const pointOf = (frame) => (s, y, t) => [frame.origin[0] + frame.along[0] * s + frame.out[0] * t, y, frame.origin[1] + frame.along[1] * s + frame.out[1] * t];

export function pushHood(buffers, frame, rect, color) {
  const { rise, reach, drop, margin, lip, underShade } = DETAIL.hood;
  const at = pointOf(frame);
  const [from, to, top] = [rect.left - margin, rect.right + margin, rect.high + rise];
  const tilt = Math.hypot(drop, reach);
  const normal = [(frame.out[0] * drop) / tilt, reach / tilt, (frame.out[1] * drop) / tilt];
  pushPanel(buffers, [at(from, top, 0), at(to, top, 0), at(to, top - drop, reach), at(from, top - drop, reach)], normal, color);
  pushPanel(buffers, [at(from, top - drop, reach), at(to, top - drop, reach), at(to, top, 0), at(from, top, 0)], normal.map((value) => -value), color.clone().multiplyScalar(underShade));
  pushBox(buffers, frame, [from, to], [top - drop - lip, top - drop], [reach - lip, reach], color);
}

export function pushCoolerFace(buffers, frame, [from, to], [low, high], front) {
  const { inset, proud } = DETAIL.grille;
  pushBox(buffers, frame, [from + inset, to - inset - (to - from) * 0.25], [low + inset, high - inset], [front, front + proud], GRILLE);
}

function pushRoundTank(buffers, [x, z], base, color) {
  const { radius, height, legs, leg } = DETAIL.roundTank;
  const sides = FULL ? DETAIL.roundTank.sides : DETAIL.roundTank.lowSides;
  const ring = Array.from({ length: sides }, (_, index) => (index / sides) * Math.PI * 2);
  const rim = (angle, y) => [x + Math.cos(angle) * radius, y, z + Math.sin(angle) * radius];
  const [low, high] = [base + legs, base + legs + height];
  ring.forEach((angle, index) => {
    const next = ring[(index + 1) % sides];
    const mid = (angle + next) / 2 + (index === sides - 1 ? Math.PI : 0);
    pushPanel(buffers, [rim(angle, low), rim(next, low), rim(next, high), rim(angle, high)], [Math.cos(mid), 0, Math.sin(mid)], color);
    pushPanel(buffers, [rim(angle, high), rim(next, high), [x, high + radius * 0.25, z], [x, high + radius * 0.25, z]], [0, 1, 0], color);
  });
  const frame = { origin: [x, z], along: [1, 0], out: [0, 1] };
  [-1, 1].forEach((side) => pushBox(buffers, frame, [side * radius * 0.6 - leg, side * radius * 0.6 + leg], [base, low], [-radius * 0.7, radius * 0.7], color.clone().multiplyScalar(0.55)));
}

function shedSpan(building, edge) {
  const { along, deep, inset } = DETAIL.shed;
  const frame = frameOf(edge);
  const length = edge.length * between(along, hash(building.index, 81));
  const start = (edge.length - length) * hash(building.index, 82);
  const span = { frame, s: [start + inset, start + length - inset], t: [-inset - between(deep, hash(building.index, 83)), -inset] };
  const at = pointOf(frame);
  const corners = [[span.s[0], span.t[0]], [span.s[1], span.t[0]], [span.s[1], span.t[1]], [span.s[0], span.t[1]]];
  const inside = corners.every(([s, t]) => {
    const [x, , z] = at(s, 0, t);
    return insideRing(x, z, building.ring);
  });
  return inside && span.s[1] - span.s[0] > DETAIL.shed.minLength ? span : null;
}

function pushShed(buffers, building, roof, sheds) {
  const edge = building.edges.reduce((best, item) => (item.length > best.length ? item : best));
  const span = shedSpan(building, edge);
  if (!span) return;
  const { height, rise, overhang } = DETAIL.shed;
  const { frame, s, t } = span;
  const at = pointOf(frame);
  pushSolidBox(buffers, frame, s, [roof, roof + height], t, pickTone(sheds.walls, building.index, 84));
  const color = pickTone(sheds.roofs, building.index, 85);
  const [s0, s1, t0, t1, eave] = [s[0] - overhang, s[1] + overhang, t[0] - overhang, t[1] + overhang, roof + height];
  const ridge = (t0 + t1) / 2;
  const slope = Math.hypot(rise, (t1 - t0) / 2);
  const up = (sign) => [frame.out[0] * sign * (rise / slope), ((t1 - t0) / 2) / slope, frame.out[1] * sign * (rise / slope)];
  pushPanel(buffers, [at(s0, eave, t1), at(s1, eave, t1), at(s1, eave + rise, ridge), at(s0, eave + rise, ridge)], up(1), color);
  pushPanel(buffers, [at(s0, eave, t0), at(s1, eave, t0), at(s1, eave + rise, ridge), at(s0, eave + rise, ridge)], up(-1), color);
  [s[0], s[1]].forEach((end, index) => {
    const side = index === 0 ? -1 : 1;
    const normal = [frame.along[0] * side, 0, frame.along[1] * side];
    pushPanel(buffers, [at(end, eave, t[0]), at(end, eave, t[1]), at(end, eave + rise, ridge), at(end, eave + rise, ridge)], normal, pickTone(sheds.walls, building.index, 84));
  });
}

export function pushRoofExtras(buffers, building, share) {
  if (building.levels < DETAIL.shed.minLevels) return false;
  const roof = building.levels * CITY.levelHeight;
  const sheds = building.named?.sheds;
  const shed = FULL && Boolean(sheds) && hash(building.index, 86) < (share.shed ?? 0);
  if (shed) pushShed(buffers, building, roof, sheds);
  return shed;
}

export function pushTankOnHut(buffers, [x, z], base, color) {
  pushRoundTank(buffers, [x, z], base, color);
}
