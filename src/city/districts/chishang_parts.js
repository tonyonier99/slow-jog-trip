import * as THREE from "three";
import { CITY } from "../cityConfig.js";
import { frameOf, pushBox, pushPanel } from "../detailBuffers.js";
import { hash } from "../planMath.js";
import { at, pushPrism, pushSlope } from "./dadaocheng_shapes.js";
import { pushSlattedDoor } from "./chishang_facade.js";
import { kitRoller, kitStandTank } from "../houseKitDress.js";

const tone = (hex) => new THREE.Color(hex);
const tones = (list) => Object.freeze(list.map(tone));

export const PALETTE = Object.freeze({
  tinWalls: tones([0xd4d8d8, 0xc3ccd0, 0xa9bccb, 0xd8d0bf]),
  tinRoofs: tones([0x3f6f9e, 0x9b3f32, 0x3f6f9e, 0x5d7f66, 0x8e9396]),
  rollerBox: tone(0xb4b8ba),
  steel: tone(0x8a8f93),
  stainless: tone(0xd3d6d8),
  stainlessDark: tone(0xa9adb0),
  concrete: tone(0xc4c0b6),
  yard: tone(0xbdb8ac),
  parapet: tone(0xeee8dc),
  slab: tone(0xe2ddd2),
  vent: tone(0xc0c4c6),
  silo: tone(0xbfc3c4),
  siloCap: tone(0x8f9496),
  shrineRed: tone(0xb3352a),
  shrineTile: tone(0xa2432f),
  shrineGold: tone(0xd2aa4a),
  shrineDark: tone(0x2a1c17),
  burner: tone(0xb8402f),
  shrineFace: tone(0xc9503e),
  lanternRed: tone(0xd8322a),
  bronze: tone(0x8a6a3a),
  incense: tone(0xc23a2a),
  signBoards: tones([0xf2c230, 0x1f6f9a, 0x2f7d4f, 0xd8352a]),
  millBoard: tone(0xc8302a),
});

export const PARTS = Object.freeze({
  eave: Object.freeze({ over: 0.55, verge: 0.22, vergeOut: 0.12, ridgeCap: 0.16, tuck: 0.05 }),
  parapet: Object.freeze({ height: 0.95, thick: 0.18, nudge: 0.02 }),
  roller: Object.freeze({ height: 2.7, width: 3, out: 0.06, box: 0.3, boxOut: 0.32, boxWiden: 0.1, minFront: 3.6 }),
  yard: Object.freeze({ depth: 2.6, lift: 0.035, inset: 0.3 }),
  parallel: 0.8,
  budget: 2900,
  rib: Object.freeze({ width: 0.09, depth: 0.035 }),
  floatsPerTriangle: 9,
  tank: Object.freeze({ legSpread: 0.75, leg: 0.05, deck: 0.08, lid: 0.55, lidHeight: 0.12 }),
});

export const pick = (list, index, salt) => list[Math.floor(hash(index, salt) * list.length) % list.length];
export const wallTopOf = (building) => building.levels * CITY.levelHeight;
const dot = (p, q) => p[0] * q[0] + p[1] * q[1];
const directionOf = (edge) => [(edge.b[0] - edge.a[0]) / edge.length, (edge.b[1] - edge.a[1]) / edge.length];

export function frontEdges(building) {
  const fronts = building.edges.filter((edge) => edge.faces);
  return (fronts.length ? fronts : building.edges).slice().sort((p, q) => q.length - p.length);
}

export function ridgeAxis(building) {
  return directionOf(frontEdges(building)[0]);
}

export const isEaveSide = (edge, axis) => Math.abs(dot(directionOf(edge), axis)) > PARTS.parallel;

export function depthToCenter(edge, center) {
  return Math.abs(dot([center[0] - edge.a[0], center[1] - edge.a[1]], edge.normal));
}

export function pushEaveOverhang(buffers, edge, building, { rise, color }) {
  const run = depthToCenter(edge, building.center);
  if (run <= 0) return;
  const { over, tuck } = PARTS.eave;
  const top = wallTopOf(building);
  pushSlope(buffers, frameOf(edge), [-over, edge.length + over], [-tuck, top + (rise * tuck) / run], [over, top - (rise * over) / run], color);
}

export function pushVerges(buffers, edge, building, { rise, color }) {
  const frame = frameOf(edge);
  const top = wallTopOf(building);
  const peak = dot([building.center[0] - edge.a[0], building.center[1] - edge.a[1]], [frame.along[0], frame.along[1]]);
  const { verge, vergeOut, over } = PARTS.eave;
  const normal = [frame.out[0], 0, frame.out[1]];
  const strip = (s0, y0, s1, y1) => pushPanel(buffers, [at(frame, s0, y0, vergeOut), at(frame, s1, y1, vergeOut), at(frame, s1, y1 - verge, vergeOut), at(frame, s0, y0 - verge, vergeOut)], normal, color);
  const fall = (rise * over) / Math.max(peak, 1);
  strip(-over, top - fall, peak, top + rise + PARTS.eave.ridgeCap);
  strip(peak, top + rise + PARTS.eave.ridgeCap, edge.length + over, top - fall);
}

export function pushGableTrim(buffers, building, look) {
  const axis = ridgeAxis(building);
  building.edges.forEach((edge) => {
    if (isEaveSide(edge, axis)) pushEaveOverhang(buffers, edge, building, look);
    else pushVerges(buffers, edge, building, look);
  });
}

export function pushRollerDoor(buffers, edge, [s0, width, height = PARTS.roller.height], roll) {
  if (buffers.kit) return kitRoller(buffers.kit, edge, [s0, width, height], roll);
  const { box, boxOut, boxWiden } = PARTS.roller;
  pushSlattedDoor(buffers, edge, [s0, width, height], roll);
  pushBox(buffers, frameOf(edge), [s0 - boxWiden, s0 + width + boxWiden], [height, height + box], [0, boxOut], PALETTE.rollerBox);
}

export function meter(buffers, budget = PARTS.budget) {
  const start = buffers.position.length;
  return () => budget - (buffers.position.length - start) / PARTS.floatsPerTriangle;
}

export function pushYard(buffers, edge) {
  const { depth, lift, inset } = PARTS.yard;
  pushBox(buffers, frameOf(edge), [inset, edge.length - inset], [0, lift], [0, depth], PALETTE.yard);
}

export function pushTank(buffers, [x, z], base, { radius, height, legs, sides }) {
  if (buffers.kit) return kitStandTank(buffers.kit, [x, z], base, legs);
  const frame = { origin: [x, z], along: [1, 0], out: [0, 1] };
  const { legSpread, leg, deck, lid, lidHeight } = PARTS.tank;
  const span = radius * legSpread;
  if (legs > 0) {
    [[-span, -span], [span, -span], [-span, span], [span, span]].forEach(([s, t]) => pushBox(buffers, frame, [s - leg, s + leg], [base, base + legs], [t - leg, t + leg], PALETTE.steel));
    pushBox(buffers, frame, [-span, span], [base + legs - deck, base + legs], [-span, span], PALETTE.steel);
  }
  pushPrism(buffers, [x, z], radius, [base + legs, base + legs + height], PALETTE.stainless, sides);
  pushPrism(buffers, [x, z], radius * lid, [base + legs + height, base + legs + height + lidHeight], PALETTE.stainlessDark, sides);
}

export function pushCone(buffers, [cx, cz], radius, [y0, y1], color, sides) {
  const point = (angle) => [cx + radius * Math.cos(angle), y0, cz + radius * Math.sin(angle)];
  const slant = Math.hypot(radius, y1 - y0) || 1;
  for (let side = 0; side < sides; side += 1) {
    const [a0, a1] = [(side / sides) * Math.PI * 2, ((side + 1) / sides) * Math.PI * 2];
    const middle = (a0 + a1) / 2;
    const normal = [(Math.cos(middle) * (y1 - y0)) / slant, radius / slant, (Math.sin(middle) * (y1 - y0)) / slant];
    pushPanel(buffers, [point(a0), point(a1), [cx, y1, cz], [cx, y1, cz]], normal, color);
  }
}

export const axisFrame = (building, axis) => ({ origin: building.center, along: axis, out: [-axis[1], axis[0]] });

function postSpots([from, to], post, spacing) {
  const posts = Math.max(2, Math.round((to - from) / spacing) + 1);
  return Array.from({ length: posts }, (_, index) => from + ((to - from - post) * index) / (posts - 1));
}

export function pushPostedRoof(buffers, frame, span, shape, colors) {
  const { top, reach, low, post, spacing, beam } = shape;
  const spots = postSpots(span, post, spacing);
  const middle = reach - post / 2;
  if (!spots.every((s) => roomAt(buffers, frame, s + post / 2, middle, post))) return false;
  pushSlope(buffers, frame, span, [0.02, top], [reach, low], colors.roof);
  pushBox(buffers, frame, span, [low - beam, low], [reach - post, reach], colors.beam);
  spots.forEach((s) => {
    pushBox(buffers, frame, [s, s + post], [0, low - beam], [reach - post, reach], PALETTE.steel);
    buffers.block?.({ frame, s: s + post / 2, t: middle, radius: post });
  });
  return true;
}

export function pushRibs(buffers, frame, [s0, s1], [y0, y1], t, color, spacing) {
  const { width, depth } = PARTS.rib;
  for (let s = s0 + spacing / 2; s < s1 - width; s += spacing) pushBox(buffers, frame, [s, s + width], [y0, y1], [t, t + depth], color);
}

const FOOTING = Object.freeze({ clearance: 0.75, laneMargin: 0.3 });

export function roomAt(buffers, frame, s, t, radius) {
  const offCentre = (buffers.clearAt?.(frame, s, t) ?? Infinity) >= radius + FOOTING.clearance;
  return offCentre && (buffers.laneAt?.(frame, s, t) ?? Infinity) >= radius + FOOTING.laneMargin;
}

export function placeSolid(buffers, frame, s, t, radius) {
  if (!roomAt(buffers, frame, s, t, radius)) return false;
  buffers.block?.({ frame, s, t, radius });
  return true;
}
