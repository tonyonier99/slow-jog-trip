import * as THREE from "three";
import { CITY, DETAIL } from "../cityConfig.js";
import { frameOf, pushBox, pushPanel } from "../detailBuffers.js";

const RUN_BLOCK = Object.freeze({ grownRadius: 0.9 });

const colorsOf = (list) => Object.freeze(list.map((hex) => new THREE.Color(hex)));

export const SHONAN = Object.freeze({
  slate: new THREE.Color(0x474b51),
  slateEdge: new THREE.Color(0x2f3236),
  kawara: new THREE.Color(0x3f4349),
  kawaraEdge: new THREE.Color(0x2a2c30),
  fascia: new THREE.Color(0xe9e6de),
  darkWood: new THREE.Color(0x3a2a1f),
  wood: new THREE.Color(0x6b4e36),
  deck: new THREE.Color(0x9a7a58),
  block: new THREE.Color(0xb3ada2),
  hedge: new THREE.Color(0x46683a),
  hedgeTop: new THREE.Color(0x2f4a28),
  leaf: new THREE.Color(0x4f7a3c),
  terracotta: new THREE.Color(0xa0583a),
  cedar: new THREE.Color(0x8a6444),
  pillar: new THREE.Color(0xc9bfae),
  nameplate: new THREE.Color(0x2b2a28),
  polycarbonate: new THREE.Color(0xb8c6cc),
  tyre: new THREE.Color(0x1e1f21),
  unit: new THREE.Color(0xe4e3dc),
  pipe: new THREE.Color(0xd9d4c6),
  band: new THREE.Color(0xd7d2c6),
  gold: new THREE.Color(0xd8b45a),
  ink: new THREE.Color(0x1d1c1b),
  mailbox: colorsOf([0x2f3e4f, 0xb33a2e, 0x6b6e70, 0xe8e4da]),
  bikes: colorsOf([0x9a9da0, 0x2c4a6e, 0xb94a3c, 0xd8d3c4, 0x2f5a3a]),
  futons: colorsOf([0xf3efe4, 0xe9b9b2, 0x9cb8d8, 0xe9d38a, 0xb8d0b0]),
  interior: new THREE.Color(0x2a2019),
  glass: new THREE.Color(0x3b5560),
  aluminum: new THREE.Color(0x8e9396),
  white: new THREE.Color(0xf1efe8),
  mortar: new THREE.Color(0xbdb5a6),
  steel: new THREE.Color(0x6d7275),
  noren: colorsOf([0x23355e, 0xb5322a, 0xf3eee2, 0x2f5d46, 0x1b1b1d, 0xd9a441]),
  storefronts: colorsOf([0xf1ece1, 0xa9d6c4, 0xf3e4bd, 0xbcd8e6, 0x8fc1ab, 0xf0d6c8, 0xe8edf0]),
  signs: colorsOf([0xf1ebdc, 0x2c3b55, 0x7a2a22, 0x3a2a20, 0xe9c46a]),
  boards: colorsOf([0xf4f1e8, 0x4fb3c8, 0xf2c14e, 0xe76f51, 0x2a9d8f, 0xf7a8b8, 0x264653]),
  awnings: colorsOf([0x2e6f95, 0xf2efe6, 0xd2553f, 0x3d8b6d, 0xf2c14e]),
});

export const pickOf = (list, roll) => list[Math.floor(roll * list.length) % list.length];

export const roofTop = (building) => building.levels * CITY.levelHeight;

export const fronts = (building) => building.edges.filter((edge) => edge.faces).sort((p, q) => q.length - p.length);

export function pointOf(frame, s, y, t) {
  return [frame.origin[0] + frame.along[0] * s + frame.out[0] * t, y, frame.origin[1] + frame.along[1] * s + frame.out[1] * t];
}

function normalOf([p, q, r], hintUp) {
  const u = [q[0] - p[0], q[1] - p[1], q[2] - p[2]];
  const v = [r[0] - p[0], r[1] - p[1], r[2] - p[2]];
  const n = [u[1] * v[2] - u[2] * v[1], u[2] * v[0] - u[0] * v[2], u[0] * v[1] - u[1] * v[0]];
  const size = Math.hypot(...n) || 1;
  const sign = n[1] * hintUp >= 0 ? 1 : -1;
  return n.map((value) => (value * sign) / size);
}

export function pushSkin(buffers, corners, color, shade) {
  const up = normalOf(corners, 1);
  pushPanel(buffers, corners, up, color);
  pushPanel(buffers, corners, up.map((value) => -value), color.clone().multiplyScalar(shade));
}

export function pushSlope(buffers, frame, [from, to], { top, drop, reach }, color) {
  const corners = [pointOf(frame, from, top, 0), pointOf(frame, to, top, 0), pointOf(frame, to, top - drop, reach), pointOf(frame, from, top - drop, reach)];
  pushSkin(buffers, corners, color, 0.55);
}

export function pushPent(buffers, frame, span, pent, colors) {
  const { top, drop, reach, fascia } = pent;
  pushSlope(buffers, frame, span, pent, colors.roof);
  pushBox(buffers, frame, span, [top - drop - fascia, top - drop], [reach - fascia, reach], colors.edge);
}

export function lotsOf(length, { lot, most }) {
  const count = Math.max(1, Math.min(most, Math.round(length / lot)));
  return Array.from({ length: count }, (_, index) => [(length * index) / count, (length * (index + 1)) / count]);
}

export function pushBoard(buffers, frame, at, board, color) {
  const { width, height, thick, base, lean } = board;
  pushBox(buffers, frame, [at, at + width], [base, base + height], [lean, lean + thick], color);
}

export function pushRail(buffers, frame, [from, to], rail, color) {
  const { height, bar, post, spacing, t } = rail;
  pushBox(buffers, frame, [from, to], [rail.base + height - bar, rail.base + height], [t - bar, t], color);
  const posts = Math.max(1, Math.min(rail.most, Math.round((to - from) / spacing)));
  for (let index = 0; index <= posts; index += 1) {
    const at = from + ((to - from) * index) / posts;
    pushBox(buffers, frame, [at - post / 2, at + post / 2], [rail.base, rail.base + height], [t - post, t], color);
  }
}

export { frameOf, pushBox, pushPanel };

export function blockRun(buffers, frame, [from, to], t, radius) {
  const grown = Math.max(radius, Math.min(RUN_BLOCK.grownRadius, (to - from) / 2 + radius));
  const shift = grown - radius;
  buffers.block?.({ frame, s: [from + shift, to - shift], t: t - shift, radius: grown });
}

export function blockAcross(buffers, frame, s, [from, to], radius) {
  const count = Math.max(1, Math.ceil((to - from) / (radius * DETAIL.blockStep)));
  for (let index = 0; index <= count; index += 1) buffers.block?.({ frame, s, t: from + ((to - from) * index) / count, radius });
}

export function blockDeck(buffers, frame, [from, to], depth, radius) {
  blockRun(buffers, frame, [from + radius, to - radius], depth - radius, radius);
  [from + radius, to - radius].forEach((s) => blockAcross(buffers, frame, s, [radius, depth - radius], radius));
}
