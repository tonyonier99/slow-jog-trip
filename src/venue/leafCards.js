import * as THREE from "three";
import { hash } from "../city/planMath.js";
import { MESH_ONLY, leafMaterial } from "../city/plantMaterials.js";
import { BOX_HEDGE } from "./campusGroundsConfig.js";
import { overMean } from "./hedgeWall.js";
import { HEDGE_WALL, LEAF_CARD_ATLAS, LEAF_CARD_STYLES } from "./leafCardConfig.js";
import { PLANT_LOOK } from "../city/treeConfig.js";

// 見 docs/技術規範.md 第 9 節第 182 條「葉叢卡片」。
const between = ([low, high], t) => low + (high - low) * t;

function cellUv(cell) {
  const [cols, rows] = LEAF_CARD_ATLAS.grid;
  const [u0, v1] = [(cell % cols) / cols, 1 - Math.floor(cell / cols) / rows];
  return [[u0, v1 - 1 / rows], [u0 + 1 / cols, v1 - 1 / rows], [u0 + 1 / cols, v1], [u0, v1]];
}

function corners({ centre: [x, y, z], width, height, facing: [nx, nz], turn, tilt, lift }) {
  const [c, s] = [Math.cos(turn), Math.sin(turn)];
  const [fx, fz] = [nx * c - nz * s, nx * s + nz * c];
  const along = [-fz * width / 2, 0, fx * width / 2];
  const up = [fx * Math.sin(tilt) * height / 2, Math.cos(tilt) * height / 2, fz * Math.sin(tilt) * height / 2];
  const at = (a, b) => [x + along[0] * a + up[0] * b, y + up[1] * b, z + along[2] * a + up[2] * b];
  const normal = new THREE.Vector3(fx, lift, fz).normalize().toArray();
  return { points: [at(-1, -1), at(1, -1), at(1, 1), at(-1, 1)], normal };
}

function pushCard(out, card) {
  const { points, normal } = corners(card);
  const uv = cellUv(card.cell);
  [0, 1, 2, 0, 2, 3].forEach((index) => {
    out.position.push(...points[index]);
    out.normal.push(...normal);
    out.uv.push(...uv[index]);
    out.color.push(...card.color);
  });
}

function noise(patch, s, y, salt) {
  const [gs, gy] = [s / patch.along, y / patch.up];
  const [is, iy, fs, fy] = [Math.floor(gs), Math.floor(gy), gs - Math.floor(gs), gy - Math.floor(gy)];
  const corner = (a, b) => hash((is + a) * 131 + (iy + b) * 17, salt);
  const low = corner(0, 0) + (corner(1, 0) - corner(0, 0)) * fs;
  const high = corner(0, 1) + (corner(1, 1) - corner(0, 1)) * fs;
  return low + (high - low) * fy;
}

function colorOf(look, s, y, seed) {
  const { patch, tint, salt } = look;
  const shade = between(patch.shades, noise(patch, s, y, salt)) * (1 + (hash(seed, salt + 9) - 0.5) * 2 * patch.jitter);
  const base = Array.isArray(tint) ? new THREE.Color().fromArray(tint) : new THREE.Color(tint);
  return base.multiplyScalar(shade).toArray();
}

const cellOf = ({ cells = LEAF_CARD_ATLAS.cells }, seed, salt) => cells[Math.floor(hash(seed, salt) * cells.length)];

// bare：[頂端, 底端] 露出後面欄杆的比例，沒設不露。
function isBare(frame, look, index, { columns, rows }, seed0) {
  const { bare } = look.face;
  if (!bare) return false;
  const up = (Math.floor(index / columns) + 0.5) / rows;
  const s = frame.start + ((index % columns) * frame.length) / columns;
  const share = (noise(look.patch, s, up, look.salt + 31) + hash(seed0 + index, look.salt + 32)) / 2;
  return share < between([bare[1], bare[0]], up);
}

function faceCards(frame, look, side, seed0) {
  const { face, salt } = look;
  const { length, box, spot } = frame;
  const columns = Math.max(1, Math.round(length / face.step));
  const rows = Math.max(1, Math.round(box.height / face.row));
  return Array.from({ length: columns * rows }, (_, index) => index).filter((index) => !isBare(frame, look, index, { columns, rows }, seed0)).map((index) => {
    const seed = seed0 + index;
    const s = ((index % columns) + 0.5 + (hash(seed, salt) - 0.5) * 0.8) * (length / columns);
    const y = box.lift + (Math.floor(index / columns) + 0.5 + (hash(seed, salt + 1) - 0.5) * 0.8) * (box.height / rows);
    const size = between(face.size, hash(seed, salt + 2));
    const centre = spot(s, side * (box.width / 2 + between(face.out, hash(seed, salt + 3))), y);
    return { centre, width: size, height: size, facing: frame.facing(side), turn: (hash(seed, salt + 4) - 0.5) * 2 * face.turn, tilt: between(face.tilt, hash(seed, salt + 5)), cell: cellOf(look, seed, salt + 6), color: colorOf(look, frame.start + s, y, seed) };
  });
}

// 見 docs/技術規範.md 第 9 節第 204 條「綠籬」：top.tilt 讓頂面的葉子往外躺，沒設照舊直立。
// top.tint：頂面另一種顏色，沒設跟側面一樣（docs/技術規範.md 第 9 節第 175 條「第三輪：前廣場」）。
// top.mound：沒修剪的灌木頂面高高低低（docs/技術規範.md 第 9 節第 229 條「灌木叢」），沒設是平的。
const moundAt = ({ top: { mound }, salt }, s, across) => (mound ? (noise(mound, s, across, salt + 17) - 0.5) * mound.amount : 0);

function topCards(frame, look, sides, seed0) {
  const { top, salt } = look;
  const shaded = { ...look, tint: top.tint ?? look.tint };
  const { length, box, spot } = frame;
  const count = Math.max(1, Math.round(length / top.step)) * top.across;
  return Array.from({ length: count }, (_, index) => {
    const seed = seed0 + index;
    const s = (Math.floor(index / top.across) + hash(seed, salt + 11)) * (length / (count / top.across));
    const across = hash(seed, salt + 15) - 0.5;
    const y = box.lift + box.height + between(top.rise, hash(seed, salt + 12)) + moundAt(look, frame.start + s, across * box.width);
    const side = sides[Math.floor(hash(seed, salt + 13) * sides.length)];
    const size = between(top.size, hash(seed, salt + 14));
    const centre = spot(s, across * box.width, y);
    return { centre, width: size, height: size, facing: frame.facing(side), turn: (hash(seed, salt + 16) - 0.5) * 2 * top.turn, tilt: top.tilt ? between(top.tilt, hash(seed, salt + 18)) : 0, cell: cellOf(look, seed, salt + 17), color: colorOf(shaded, frame.start + s, y, seed) };
  });
}

function hangCards(frame, look, side, seed0) {
  const { hang, face, salt } = look;
  const { length, box, spot } = frame;
  const columns = Math.max(1, Math.round(length / face.step));
  const edge = hang.edge === "top" ? box.lift + box.height : box.lift;
  return Array.from({ length: columns }, (_, index) => seed0 + index).filter((seed) => hash(seed, salt + 21) < hang.share).map((seed) => {
    const s = (seed - seed0 + hash(seed, salt + 22)) * (length / columns);
    const width = between(hang.size, hash(seed, salt + 23));
    const height = width * hang.stretch;
    const y = edge - between(hang.drop, hash(seed, salt + 24)) + height / 2;
    const centre = spot(s, side * (box.width / 2 + between(hang.out, hash(seed, salt + 25))), y);
    return { centre, width, height, facing: frame.facing(side), turn: (hash(seed, salt + 26) - 0.5) * face.turn, tilt: 0, cell: cellOf(look, seed, salt + 27), color: colorOf(look, frame.start + s, y, seed) };
  });
}

function frameOf([a, b], box, start) {
  const length = Math.hypot(b[0] - a[0], b[1] - a[1]);
  const [ux, uz] = [(b[0] - a[0]) / length, (b[1] - a[1]) / length];
  const spot = (s, across, y) => [a[0] + ux * s - uz * across, y, a[1] + uz * s + ux * across];
  return { length, box, start, spot, normal: [-uz, ux], facing: (side) => [-uz * side, ux * side] };
}

function sidesOf(frame, out) {
  if (!out) return [1, -1];
  return [frame.normal[0] * out[0] + frame.normal[1] * out[1] >= 0 ? 1 : -1];
}

// ownTint：樣式沒有自己的顏色，照那段綠籬的 tint（除掉葉叢圖的平均色與葉色校正，跟底下的綠籬面同色）。
function ownTinted(look, { tint = BOX_HEDGE.tint }) {
  const [r, g, b] = PLANT_LOOK.leafGrade;
  const base = overMean(new THREE.Color(tint), HEDGE_WALL.mean);
  return { ...look, tint: [base.r / r, base.g / g, base.b / b] };
}

function runCards(run, runIndex) {
  const found = LEAF_CARD_STYLES[run.cards];
  const look = found?.ownTint ? ownTinted(found, run) : found;
  if (!look) throw new Error(`葉叢卡片沒有「${run.cards}」這種樣式`);
  const segments = run.line.slice(1).map((to, index) => [run.line[index], to]);
  const starts = segments.reduce((done, [a, b]) => [...done, done.at(-1) + Math.hypot(b[0] - a[0], b[1] - a[1])], [0]);
  return segments.flatMap((segment, index) => {
    const frame = frameOf(segment, { lift: 0, ...run.box }, starts[index]);
    const sides = sidesOf(frame, run.out);
    const seed = runIndex * 1e6 + index * 1e5;
    const cards = [...sides.flatMap((side, n) => [...faceCards(frame, look, side, seed + n * 3e4), ...hangCards(frame, look, side, seed + n * 3e4 + 2e4)]), ...topCards(frame, look, sides, seed + 9e4)];
    return cards.map((card) => ({ ...card, lift: look.normalLift }));
  });
}

function cardGeometry(runs) {
  const out = { position: [], normal: [], uv: [], color: [] };
  runs.flatMap(runCards).forEach((card) => pushCard(out, card));
  const geometry = new THREE.BufferGeometry();
  geometry.setAttribute("position", new THREE.Float32BufferAttribute(out.position, 3));
  geometry.setAttribute("normal", new THREE.Float32BufferAttribute(out.normal, 3));
  geometry.setAttribute("uv", new THREE.Float32BufferAttribute(out.uv, 2));
  geometry.setAttribute("color", new THREE.Float32BufferAttribute(out.color, 3));
  geometry.computeBoundingSphere();
  return geometry;
}

export function leafCardMesh(runs, kit, receiveShadow = false) {
  const mesh = new THREE.Mesh(cardGeometry(runs), leafMaterial(kit, MESH_ONLY));
  mesh.name = "leafCards";
  mesh.receiveShadow = receiveShadow;
  return mesh;
}

// 見第 208 條「綠籬」：貼在修剪綠籬面上的小葉叢要跟底下的面一起進影子，不然背光面會一塊塊發亮；其他樣式照舊不吃影子。
export function leafCardMeshes(runs, kit) {
  const trimmed = ({ cards }) => Boolean(LEAF_CARD_STYLES[cards]?.ownTint);
  return [[runs.filter((run) => !trimmed(run)), false], [runs.filter(trimmed), true]].filter(([some]) => some.length > 0).map(([some, shaded]) => leafCardMesh(some, kit, shaded));
}
