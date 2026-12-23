import * as THREE from "three";
import { hash } from "../city/planMath.js";
import { stallLines } from "../city/lotStalls.js";
import { TOWN, TOWN_LAYERS as L } from "./vistaTownConfig.js";
import { TREE_KITS } from "./vistaTownPlan.js";

const QUAD = Object.freeze([0, 1, 2, 0, 2, 3]);
const UP = Object.freeze([0, 1, 0]);
const pick = (items, share) => items[Math.min(items.length - 1, Math.floor(share * items.length))];
const linear = new Map();

function toned(hex, gain) {
  if (!linear.has(hex)) linear.set(hex, new THREE.Color(hex).toArray());
  return linear.get(hex).map((channel) => Math.min(255, Math.round((channel * gain * 255) / TOWN.tint.scale)));
}

const unseen = (reach, [nx, , nz], [x, , z]) => (nx !== 0 || nz !== 0) && reach * (Math.abs(nx) + Math.abs(nz)) - (nx * x + nz * z) <= 0;

export function createTownBuffers(reach) {
  const [position, normal, tile, color, card, index] = [[], [], [], [], [], []];
  const quad = (corners, facing, uvs, layer, seed, tone, sides = null) => {
    if (unseen(reach, facing, corners[0])) return;
    const first = position.length / 3;
    corners.forEach((corner, at) => {
      position.push(...corner);
      normal.push(...facing);
      tile.push(uvs[at][0], uvs[at][1], layer, seed);
      color.push(...tone);
      card.push(sides ? sides[at] : 0);
    });
    index.push(...QUAD.map((at) => first + at));
  };
  const geometry = () => {
    const built = new THREE.BufferGeometry();
    built.setAttribute("position", new THREE.Float32BufferAttribute(position, 3));
    built.setAttribute("normal", new THREE.Float32BufferAttribute(normal, 3));
    built.setAttribute("aTile", new THREE.Float32BufferAttribute(tile, 4));
    built.setAttribute("color", new THREE.BufferAttribute(new Uint8Array(color), 3, true));
    built.setAttribute("aCard", new THREE.Float32BufferAttribute(card, 1));
    built.setIndex(index);
    return built;
  };
  return Object.freeze({ quad, geometry, isEmpty: () => index.length === 0, triangles: () => index.length / 3 });
}

const FACES = Object.freeze([
  Object.freeze({ facing: Object.freeze([0, 0, 1]), at: (x0, z0, x1, z1) => [[x0, z1], [x1, z1]], alongX: true }),
  Object.freeze({ facing: Object.freeze([0, 0, -1]), at: (x0, z0, x1, z1) => [[x1, z0], [x0, z0]], alongX: true }),
  Object.freeze({ facing: Object.freeze([1, 0, 0]), at: (x0, z0, x1, z1) => [[x1, z1], [x1, z0]], alongX: false }),
  Object.freeze({ facing: Object.freeze([-1, 0, 0]), at: (x0, z0, x1, z1) => [[x0, z0], [x0, z1]], alongX: false }),
]);

function walls(buffers, { x, z, w, d }, [low, high], paint, tone, seed) {
  const [x0, z0, x1, z1] = [x - w / 2, z - d / 2, x + w / 2, z + d / 2];
  FACES.forEach((face) => {
    const [a, b] = face.at(x0, z0, x1, z1);
    const { layer, u, v } = paint(face, face.alongX ? w : d);
    buffers.quad([[a[0], low, a[1]], [b[0], low, b[1]], [b[0], high, b[1]], [a[0], high, a[1]]], face.facing, [[u[0], v[0]], [u[1], v[0]], [u[1], v[1]], [u[0], v[1]]], layer, seed, tone);
  });
}

function roof(buffers, { x, z, w, d }, y, layer, tone, seed, meters = TOWN.tile) {
  const [x0, z0, x1, z1] = [x - w / 2, z - d / 2, x + w / 2, z + d / 2];
  buffers.quad([[x0, y, z1], [x1, y, z1], [x1, y, z0], [x0, y, z0]], UP, [[x0, z1], [x1, z1], [x1, z0], [x0, z0]].map((at) => at.map((value) => value / meters)), layer, seed, tone);
}

const flat = (layer) => (_, wide) => ({ layer, u: [0, wide / TOWN.tile], v: [0, 0.25] });

function facadePaint(lot, levels, from) {
  const shift = Math.floor(hash(lot.key, 21) * 4) / 4;
  const rise = Math.floor(hash(lot.key, 22) * 4) / 4;
  return (face, wide) => {
    const front = face.alongX === lot.alongX || lot.tower;
    const cells = front ? (face.alongX === lot.alongX ? lot.bays : Math.max(1, Math.round(wide / TOWN.bay))) : Math.max(2, Math.round(wide / TOWN.bay));
    return { layer: L[front ? lot.style : "side"], u: [shift, shift + cells / 4], v: [rise + from / 4, rise + levels / 4] };
  };
}

function shopPaint(lot) {
  const shift = Math.floor(hash(lot.key, 23) * 4) / 4;
  const shelf = Math.floor(hash(lot.key, 24) * 4) / 4;
  return (_, wide) => ({ layer: L.shops, u: [shift, shift + Math.max(1, Math.round(wide / TOWN.bay)) / 4], v: [shelf, shelf + 0.25] });
}

function tank(buffers, x, y, z, seed, tone) {
  const { radius, high, leg, sides } = TOWN.crown.tank;
  const at = (index) => [Math.sin((index / sides) * Math.PI * 2), Math.cos((index / sides) * Math.PI * 2)];
  Array.from({ length: sides }, (_, index) => {
    const [a, b, m] = [at(index), at(index + 1), at(index + 0.5)];
    buffers.quad([[x + a[0] * radius, y + leg, z + a[1] * radius], [x + b[0] * radius, y + leg, z + b[1] * radius], [x + b[0] * radius, y + leg + high, z + b[1] * radius], [x + a[0] * radius, y + leg + high, z + a[1] * radius]], [m[0], 0, m[1]], [[0, 0], [0.05, 0], [0.05, 0.1], [0, 0.1]], L.plain, seed, tone);
    return null;
  });
  walls(buffers, { x, z, w: radius * 1.5, d: radius * 1.5 }, [y, y + leg], flat(L.plain), tone.map((value) => value * 0.4), seed);
}

function crown(buffers, lot, top, tone, seed) {
  const { stair, tinHigh } = TOWN.crown;
  const spot = (salt, size, room) => (hash(lot.key, salt) - 0.5) * Math.max(0, room - size - 1);
  const roll = (salt) => hash(lot.key, salt);
  const plain = toned(TOWN.plainTone, 1);
  if (roll(31) < TOWN.shares.stair) {
    const at = { x: lot.x + spot(32, stair[0], lot.w), z: lot.z + spot(33, stair[1], lot.d), w: stair[0], d: stair[1] };
    const high = top + stair[2] * (lot.tower ? 1.7 : 1);
    walls(buffers, at, [top, high], flat(L.plain), tone, seed);
    if (lot.detail > 1 && roll(34) < TOWN.shares.tank) tank(buffers, at.x, high, at.z, seed, toned(TOWN.tankTone, 1.25));
  }
  if (lot.detail < 1) return;
  if (!lot.tower && roll(35) < TOWN.shares.tin) {
    const [w, d] = [lot.w * (0.45 + 0.5 * roll(36)), lot.d * (0.4 + 0.45 * roll(37))];
    const high = top + tinHigh[0] + (tinHigh[1] - tinHigh[0]) * roll(38);
    const tin = toned(pick(TOWN.tinTones, roll(39)), 1);
    const box = { x: lot.x + spot(40, w, lot.w), z: lot.z + spot(41, d, lot.d), w, d };
    walls(buffers, box, [top, high], flat(L.tin), tin, seed);
    walls(buffers, { ...box, w: w + 0.8, d: d + 0.8 }, [high, high + 0.16], flat(L.tin), tin.map((value) => value * 0.8), seed);
  } else if (lot.detail > 1 && roll(42) < TOWN.shares.tank) tank(buffers, lot.x + spot(43, 2, lot.w), top, lot.z + spot(44, 2, lot.d), seed, toned(TOWN.tankTone, 1.25));
}

function wings(buffers, lot, base, seed) {
  const tone = hash(lot.key, 53) < TOWN.accent ? towerTone(lot, 54) : base;
  const bays = Math.max(2, Math.round(lot.bays * 0.4));
  const wide = (lot.bays ? bays / lot.bays : 0.4) * (lot.alongX ? lot.w : lot.d);
  const shift = (hash(lot.key, 51) - 0.5) * (lot.alongX ? lot.w - wide : lot.d - wide) * 0.8;
  const out = 1.8;
  const box = lot.alongX ? { ...lot, x: lot.x + shift, w: wide, d: lot.d + out * 2 } : { ...lot, z: lot.z + shift, d: wide, w: lot.w + out * 2 };
  const levels = lot.levels + (hash(lot.key, 52) < 0.6 ? 1 : -1);
  walls(buffers, box, [0, levels * TOWN.floor], facadePaint({ ...lot, bays, key: lot.key + 5 }, levels, 0), tone, seed + 0.31);
}

function towerTone(lot, salt) {
  const [hex, gain] = pick(lot.style === TOWN.ownTone.style ? TOWN.ownTone.tones : TOWN.towerTones, hash(lot.key, salt));
  return toned(hex, gain * (0.92 + 0.16 * hash(lot.key, salt + 1)));
}

const rowTone = (lot) => toned(pick(TOWN.tones, hash(lot.key, 62)), TOWN.rowGain[0] + (TOWN.rowGain[1] - TOWN.rowGain[0]) * hash(lot.key, 63));

function setback(buffers, lot, top, tone, seed) {
  const { share, levels, shrink, from } = TOWN.setback;
  if (lot.levels < from || hash(lot.key, 71) >= share) return { lot, top };
  const scale = shrink[0] + (shrink[1] - shrink[0]) * hash(lot.key, 72);
  const count = Math.round(levels[0] + (levels[1] - levels[0]) * hash(lot.key, 73));
  const upper = { ...lot, w: lot.w * scale, d: lot.d * scale, bays: Math.max(2, Math.round(lot.bays * scale)), key: lot.key + 7 };
  const high = top + count * TOWN.floor;
  walls(buffers, upper, [top, high], facadePaint(upper, count, 0), tone, seed + 0.17);
  return { lot: { ...upper, key: lot.key }, top: high };
}

export function pushLot(buffers, lot, lite) {
  const seed = Math.floor(hash(lot.key, 61) * 97);
  const tone = lot.tower ? towerTone(lot, 64) : rowTone(lot);
  const top = lot.levels * TOWN.floor;
  if (lite) {
    walls(buffers, lot, [0, top], facadePaint(lot, lot.levels, 0), tone, seed);
    return;
  }
  const shops = !lot.tower && lot.detail > 1;
  walls(buffers, lot, [shops ? TOWN.shopLift : 0, top], facadePaint(lot, lot.levels, shops ? 1 : 0), tone, seed);
  if (shops) walls(buffers, lot, [0, TOWN.shopLift], shopPaint(lot), tone, seed);
  if (lot.detail > 1) walls(buffers, { ...lot, w: lot.w + 0.16, d: lot.d + 0.16 }, [top - 0.15, top + TOWN.parapet], flat(L.plain), tone.map((value) => value * 0.86), seed);
  if (lot.tower && lot.detail > 0) wings(buffers, lot, tone, seed);
  const roofed = lot.tower ? setback(buffers, lot, top, tone, seed) : { lot, top };
  if (lot.tower || lot.detail > 0) crown(buffers, roofed.lot, roofed.top, tone, seed);
}

const TREE_CELLS = 2;
const EDGE = 0.01;
export function pushTree(buffers, { x, z, size, key, kit }) {
  const kind = TREE_KITS.indexOf(kit);
  const [column, line] = [kind % TREE_CELLS, Math.floor(kind / TREE_CELLS)];
  const [u0, u1] = [(column + EDGE) / TREE_CELLS, (column + 1 - EDGE) / TREE_CELLS];
  const [v0, v1] = [1 - (line + 1 - EDGE) / TREE_CELLS, 1 - (line + EDGE) / TREE_CELLS];
  const flip = hash(key, 72) < 0.5;
  const [left, right] = flip ? [u1, u0] : [u0, u1];
  const tone = toned(pick(TOWN.treeTones, hash(key, 73)), 0.8 + 0.4 * hash(key, 74));
  const half = size * 0.55;
  buffers.quad([[x, -0.1, z], [x, -0.1, z], [x, size, z], [x, size, z]], UP, [[left, v0], [right, v0], [right, v1], [left, v1]], L.trees, flip ? -1 : 1, tone, [-half, half, half, -half]);
}

function pushRim(buffers, [x0, z0, x1, z1], { width, high, tone }) {
  const paint = flat(L.plain);
  [[x0, z0, x1, z0 + width], [x0, z1 - width, x1, z1], [x0, z0, x0 + width, z1], [x1 - width, z0, x1, z1]].forEach(([a, b, c, d]) => {
    const box = { x: (a + c) / 2, z: (b + d) / 2, w: c - a, d: d - b };
    walls(buffers, box, [0, high], paint, toned(tone, 1), 0);
    roof(buffers, box, high, L.plain, toned(tone, 1), 0);
  });
}

const cuts = (from, to) => {
  const count = Math.ceil((to - from) / TOWN.slab);
  return Array.from({ length: count }, (_, at) => [from + ((to - from) * at) / count, from + ((to - from) * (at + 1)) / count]);
};

const slabs = ([x0, z0, x1, z1]) => cuts(x0, x1).flatMap(([a, b]) => cuts(z0, z1).map(([c, d]) => ({ x: (a + b) / 2, z: (c + d) / 2, w: b - a, d: d - c })));

export function pushGround(buffers, { rect: [x0, z0, x1, z1], layer, tone, cover = 0, rim = false, lift: own = null }, lift = TOWN.lift) {
  const high = own ?? (rim ? TOWN.rim.high * TOWN.rim.fill : lift);
  slabs([x0, z0, x1, z1]).forEach((slab) => roof(buffers, slab, high, L[layer], toned(tone, 1), cover, TOWN.meters[layer] ?? TOWN.tile));
  if (rim) pushRim(buffers, [x0, z0, x1, z1], TOWN.rim);
}

export function pushApron(buffers, { corners, layer, tone }) {
  const meters = TOWN.meters[layer];
  buffers.quad(corners.map(([x, z]) => [x, TOWN.lift, z]), UP, corners.map(([x, z]) => [x / meters, z / meters]), L[layer], 0, toned(tone, 1));
}

export function pushFence(buffers, { rect: [x0, z0, x1, z1], layer, tone, high }) {
  const meters = TOWN.meters[layer] ?? TOWN.tile;
  const box = { x: (x0 + x1) / 2, z: (z0 + z1) / 2, w: x1 - x0, d: z1 - z0 };
  walls(buffers, box, [0, high], (_, wide) => ({ layer: L[layer], u: [0, wide / meters], v: [0, high / meters] }), toned(tone, 1), 0);
  roof(buffers, box, high, L[layer], toned(tone, 1.1), 0, meters);
}

export function pushBays(buffers, { stalls }) {
  const { lineWidth, line, lift } = TOWN.street;
  stallLines(stalls).forEach(([[ax, az], [bx, bz]]) => {
    const half = lineWidth / 2;
    const rect = [Math.min(ax, bx) - half, Math.min(az, bz) - half, Math.max(ax, bx) + half, Math.max(az, bz) + half];
    pushGround(buffers, { rect, layer: "plain", tone: line }, lift);
  });
}

export function pushStreet(buffers, { rect }, lite) {
  const S = TOWN.street;
  const [x0, z0, x1, z1] = rect;
  pushGround(buffers, { rect, layer: "asphalt", tone: S.tone }, S.lift);
  if (lite) return;
  const alongX = x1 - x0 > z1 - z0;
  const [from, to, low, high] = alongX ? [x0, x1, z0, z1] : [z0, z1, x0, x1];
  const stripe = (a, b, at) => pushGround(buffers, { rect: alongX ? [a, at, b, at + S.lineWidth] : [at, a, at + S.lineWidth, b], layer: "plain", tone: S.line }, S.lift * 2);
  [low + S.edge, high - S.edge].forEach((at) => stripe(from, to, at));
  const [dash, gap] = S.dash;
  Array.from({ length: Math.floor((to - from) / (dash + gap)) }, (_, index) => stripe(from + index * (dash + gap), from + index * (dash + gap) + dash, (low + high) / 2));
}
