import * as THREE from "three";
import { box, metricGrid, piece, posed } from "../city/landmarkParts.js";
import { hash } from "../city/planMath.js";
import { coastPoint } from "./coastLine.js";
import { FENCE_WEAR as WEAR, P60_GRATES as GRATES, STONE_HEAD as HEAD } from "./hlhsTouchConfig.js";

const clamp = (value) => Math.min(1, Math.max(0, value));
const ease = (from, to, value) => { const share = clamp((value - from) / (to - from)); return share * share * (3 - 2 * share); };
const blend = (from, to, share) => from + (to - from) * share;

function noise(x, y, salt) {
  const [left, low] = [Math.floor(x), Math.floor(y)];
  const [u, v] = [ease(0, 1, x - left), ease(0, 1, y - low)];
  const at = (a, b) => hash((left + a) * 57 + (low + b) * 131, salt);
  return blend(blend(at(0, 0), at(1, 0), u), blend(at(0, 1), at(1, 1), u), v);
}

function washAt(along, share, high) {
  const { bleach, streak, rust, salt } = WEAR;
  const y = share * high;
  const pale = ease(bleach.from, bleach.to, noise(along / bleach.scale[0], y / bleach.scale[1], salt) * 0.7 + noise(along * 1.7, y * 0.6, salt + 1) * 0.3);
  const wet = hash(Math.floor(along / streak.every), salt + 2) < streak.share ? blend(1, streak.dark, share) : 1;
  const edge = blend(rust.low, rust.high, noise(along / rust.scale, 0, salt + 3) ** 2);
  const rusty = 1 - ease(edge * 0.35, edge, y);
  return bleach.tint.map((tint, axis) => blend(blend(1, tint, pale) * wet, rust.tint[axis], rusty));
}

export function wornSheet([a, b], material, { base, high, start, half }) {
  const length = Math.hypot(b[0] - a[0], b[1] - a[1]);
  const [ux, uz] = [(b[0] - a[0]) / length, (b[1] - a[1]) / length];
  const out = [uz * (half + WEAR.proud), -ux * (half + WEAR.proud)];
  const stops = Array.from({ length: WEAR.columns + 1 }, (_, index) => (length * index) / WEAR.columns);
  const rows = WEAR.rows.map((share) => stops.map((s) => [a[0] + ux * s + out[0], base + share * high, a[1] + uz * s + out[1]]));
  const face = metricGrid(material, rows, [out[0], 0, out[1]]);
  const wash = WEAR.rows.flatMap((share) => stops.flatMap((s) => washAt(start + s, share, high)));
  face.geometry.setAttribute("wash", new THREE.Float32BufferAttribute(wash, 3));
  return face;
}

const hump = (value, middle, reach) => Math.max(0, 1 - ((value - middle) / reach) ** 2);

function relief(x, y) {
  const { brow, nose, socket, chin } = HEAD;
  const ridge = y > nose.y[0] && y < nose.y[1] ? hump(x, 0, nose.wide) * nose.out : 0;
  const hollow = [-1, 1].reduce((sum, side) => sum + hump(Math.hypot(x - side * socket.x, y - socket.y), 0, socket.reach) * socket.deep, 0);
  return hump(y, brow.y, brow.high) * hump(x, 0, 0.8) * brow.out + ridge + hump(y, chin.y, chin.high) * hump(x, 0, 0.5) * chin.out - hollow;
}

export function stoneHead(material, [x, y, z], yaw) {
  const { half, across, up, rough, flat, shade, gain } = HEAD;
  const geometry = new THREE.SphereGeometry(1, across, up);
  const position = geometry.getAttribute("position");
  const shades = Array.from({ length: position.count }, (_, index) => {
    const [px, py, pz] = [position.getX(index), position.getY(index), position.getZ(index)];
    const push = pz > 0.3 ? relief(px, py) : 0;
    const chip = 1 + (hash(Math.round(px * 40) * 7 + Math.round(py * 40) * 13 + Math.round(pz * 40) * 29, 41) - 0.5) * rough * 2;
    position.setXYZ(index, px * half[0] * chip, py * half[1] * chip, (pz > 0 ? pz ** flat : pz) * half[2] * chip + push);
    return clamp(1 + push * shade - (py < -0.4 ? 0.14 : 0)) * gain;
  });
  geometry.computeVertexNormals();
  geometry.setAttribute("shade", new THREE.Float32BufferAttribute(shades, 1));
  return posed(piece(material, geometry), { yaw, at: [x, y + half[1], z] });
}

export function p60Pieces() {
  const { spots, size: [long, deep], bars, bar, rim, lift } = GRATES;
  return spots.flatMap(([s, o]) => {
    const [x, z] = coastPoint(s, o);
    const slats = Array.from({ length: bars }, (_, index) => box("utilityBox", [bar, 0.012, deep - rim], [((index + 0.5) / bars - 0.5) * (long - rim), lift, 0]));
    const edges = [-1, 1].flatMap((side) => [box("utilityBox", [long, 0.014, rim], [0, lift, (side * (deep - rim)) / 2]), box("utilityBox", [rim, 0.014, deep], [(side * (long - rim)) / 2, lift, 0])]);
    return [box("signInk", [long, 0.006, deep], [0, lift, 0]), ...slats, ...edges].map((item) => posed(item, { yaw: 0.824, at: [x, 0, z] }));
  });
}
