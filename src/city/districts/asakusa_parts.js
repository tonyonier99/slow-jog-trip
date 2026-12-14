import * as THREE from "three";
import { CITY } from "../cityConfig.js";
import { pushBox, pushPanel, tiledInto } from "../detailBuffers.js";

export const PALETTE = Object.freeze({
  vermilion: new THREE.Color(0xb63a2b),
  deepRed: new THREE.Color(0x8e2a22),
  tile: new THREE.Color(0x3d4146),
  tileEdge: new THREE.Color(0x2c2f33),
  plaster: new THREE.Color(0xe9e2d2),
  wood: new THREE.Color(0x4a3426),
  darkWood: new THREE.Color(0x2e221b),
  interior: new THREE.Color(0x3a2a1e),
  signWhite: new THREE.Color(0xf0eadb),
  lacquer: new THREE.Color(0x1d1a18),
  gold: new THREE.Color(0xc9a544),
  lantern: new THREE.Color(0xc8302a),
  steel: new THREE.Color(0x6f7275),
  rust: new THREE.Color(0x7d5a45),
  concrete: new THREE.Color(0xa8a49c),
  curtains: Object.freeze([0x22324f, 0x7a2430, 0x2f3e35, 0x5b3a26, 0xe6dfcf].map((hex) => new THREE.Color(hex))),
  signs: Object.freeze([0xd8352a, 0xf2c230, 0x2a5c9a, 0xf4f0e6, 0x1f8a5b, 0xe07a2a].map((hex) => new THREE.Color(hex))),
});

const LANTERN_FACE = Object.freeze({ width: 0.62, margin: 0.08, proud: 0.012 });

export const pickOf = (list, roll) => list[Math.floor(roll * list.length) % list.length];

export function pointOf(frame, s, y, t) {
  return [frame.origin[0] + frame.along[0] * s + frame.out[0] * t, y, frame.origin[1] + frame.along[1] * s + frame.out[1] * t];
}

export function pushSlope(buffers, frame, [from, to], { top, drop, reach }, color) {
  const tilt = Math.hypot(drop, reach);
  const normal = [(frame.out[0] * drop) / tilt, reach / tilt, (frame.out[1] * drop) / tilt];
  const corners = [pointOf(frame, from, top, 0), pointOf(frame, to, top, 0), pointOf(frame, to, top - drop, reach), pointOf(frame, from, top - drop, reach)];
  pushPanel(buffers, corners, normal, color);
  pushPanel(buffers, [...corners].reverse(), normal.map((value) => -value), color.clone().multiplyScalar(0.55));
}

export function pushTiledEave(buffers, frame, span, eave) {
  const { top, drop, reach, fascia, ridge } = eave;
  pushSlope(tiledInto(buffers, CITY.roofTexture), frame, span, eave, new THREE.Color(CITY.roofTint));
  pushBox(buffers, frame, span, [top - drop - fascia, top - drop + fascia / 2], [reach - fascia, reach + fascia / 2], PALETTE.tileEdge);
  pushBox(buffers, frame, span, [top - ridge / 2, top + ridge / 2], [0, ridge], PALETTE.tileEdge);
}

export function lotsOf(length, { lot, most }) {
  const count = Math.max(1, Math.min(most, Math.round(length / lot)));
  return Array.from({ length: count }, (_, index) => [(length * index) / count, (length * (index + 1)) / count]);
}

export function pushChochin(buffers, frame, at, [top, height], [t, size], color) {
  const cap = size * 0.18;
  pushBox(buffers, frame, [at - size / 2, at + size / 2], [top - height, top], [t - size / 2, t + size / 2], color);
  pushBox(buffers, frame, [at - size / 2 + cap, at + size / 2 - cap], [top, top + cap], [t - size / 2 + cap, t + size / 2 - cap], PALETTE.lacquer);
}

export function labelChochin(buffers, frame, at, [top, height], [t, size], { text, palette }) {
  const half = (size * LANTERN_FACE.width) / 2;
  const [low, high] = [top - height * (1 - LANTERN_FACE.margin), top - height * LANTERN_FACE.margin];
  buffers.label?.({ frame, s: [at - half, at + half], y: [low, high], t: t + size / 2 + LANTERN_FACE.proud, text, palette, upright: true, serif: true });
}

const BACK = Object.freeze({
  minLength: 4,
  wainscot: Object.freeze({ height: 0.95, out: 0.05 }),
  eave: Object.freeze({ top: 2.75, drop: 0.25, reach: 0.55, fascia: 0.08, ridge: 0.1 }),
  door: Object.freeze({ width: 0.9, height: 2.0, inset: 1.0, out: 0.04 }),
  unitInset: 2.4,
});

const WALL_UNIT = Object.freeze({ width: 0.8, height: 0.62, depth: 0.3, gap: 0.06, mount: 2.35, bracket: 0.04, margin: 0.4 });

export function pushWallUnit(buffers, frame, at) {
  const { width, height, depth, gap, mount, bracket } = WALL_UNIT;
  pushBox(buffers, frame, [at, at + width], [mount, mount + height], [gap, gap + depth], PALETTE.signWhite);
  [at + bracket, at + width - bracket * 2].forEach((x) => pushBox(buffers, frame, [x, x + bracket], [mount - bracket, mount], [0, gap + depth], PALETTE.steel));
}

export const wallUnitFits = (length, at) => length >= at + WALL_UNIT.width + WALL_UNIT.margin;

export function pushBackWall(buffers, edge, frame) {
  if (edge.length < BACK.minLength) return;
  const { wainscot, eave, door, unitInset } = BACK;
  pushBox(buffers, frame, [0, edge.length], [0, wainscot.height], [0, wainscot.out], PALETTE.darkWood);
  pushTiledEave(buffers, frame, [0, edge.length], eave);
  pushBox(buffers, frame, [door.inset, door.inset + door.width], [0, door.height], [0, door.out], PALETTE.wood);
  if (wallUnitFits(edge.length, unitInset)) pushWallUnit(buffers, frame, unitInset);
}

export function blockRun(buffers, frame, [from, to], t, radius) {
  buffers.block?.({ frame, s: [from, to], t, radius });
}
