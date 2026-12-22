import * as THREE from "three";
import { beam, box, disc, piece, posed } from "../city/landmarkParts.js";
import { hash } from "../city/planMath.js";
import { metricPlane } from "./chainLink.js";

// 逢甲外圈圍牆的單段零件（牆身、柱、鐵欄、斜面牆墩）。規則見 docs/技術規範.md 第 9 節第 168 條。
const lengthOf = ([a, b]) => Math.hypot(b[0] - a[0], b[1] - a[1]);
const yawOf = ([a, b]) => Math.atan2(-(b[1] - a[1]), b[0] - a[0]);
const lerp = ([a, b], share) => [a[0] + (b[0] - a[0]) * share, a[1] + (b[1] - a[1]) * share];

export function postSpots(segment, every) {
  const count = Math.max(1, Math.round(lengthOf(segment) / every));
  return Array.from({ length: count + 1 }, (_, index) => lerp(segment, index / count));
}

export function outwardOf([a, b], out) {
  const length = lengthOf([a, b]);
  const normal = [-(b[1] - a[1]) / length, (b[0] - a[0]) / length];
  return normal[0] * out[0] + normal[1] * out[1] >= 0 ? normal : [-normal[0], -normal[1]];
}

const shifted = ([x, z], [nx, nz], by) => [x + nx * by, z + nz * by];

function slab(segment, height, thick, material, y = 0) {
  const [a, b] = segment;
  return beam(material, [a[0], y + height / 2, a[1]], [b[0], y + height / 2, b[1]], [thick, height]);
}

export function baseParts(segment, style) {
  const parts = [];
  if (style.plinth) parts.push(slab(segment, style.plinth.height, style.base.thick + style.plinth.over * 2, style.base.look));
  if (style.base) parts.push(slab(segment, style.base.height, style.base.thick, style.base.look));
  if (style.coping) parts.push(slab(segment, style.coping.height, style.base.thick + style.coping.over * 2, style.base.look, style.base.height));
  return parts;
}

export function barParts(segment, style) {
  if (!style.bars) return [];
  const { from, to, rail, look, panel: panelLook = "ironBars" } = style.bars;
  const [a, b] = segment;
  const height = to - from;
  const panel = metricPlane(lengthOf(segment), height).rotateY(yawOf(segment)).translate((a[0] + b[0]) / 2, from + height / 2, (a[1] + b[1]) / 2);
  const bar = (y) => slab(segment, rail, rail, look, y);
  return [piece(panelLook, panel), bar(from), bar(to - rail)];
}

function postAt([x, z], yaw, normal, post) {
  const at = shifted([x, z], normal, (post.proud ?? 0) / 2);
  const column = posed(box(post.look, [post.size, post.height, post.size + (post.proud ?? 0)], [0, 0, 0]), { yaw, at: [at[0], 0, at[1]] });
  const cap = post.cap > 0 ? [posed(box(post.look, [post.size + post.cap * 2, post.cap, post.size + (post.proud ?? 0) + post.cap * 2], [0, 0, 0]), { yaw, at: [at[0], post.height, at[1]] })] : [];
  return [column, ...cap, ...medallion([x, z], yaw, normal, post)];
}

function medallion(spot, yaw, normal, post) {
  if (!post.disc) return [];
  const { radius, thick, lift, look, sides } = post.disc;
  const face = shifted(spot, normal, post.size / 2 + (post.proud ?? 0) + thick / 2);
  return [posed(disc(look, radius, thick, [0, 0, 0], sides), { yaw, at: [face[0], lift, face[1]] })];
}

export function postParts(segment, style, normal) {
  if (!style.post) return [];
  const yaw = yawOf(segment);
  return postSpots(segment, style.post.every).flatMap((spot) => postAt(spot, yaw, normal, style.post));
}

// 見 docs/技術規範.md 第 9 節第 182 條「塗鴉牆」。
function blob({ width, height, sides, seed }, { wobble, salt }) {
  const points = Array.from({ length: sides }, (_, index) => {
    const turn = ((index + (hash(seed * 31 + index, salt) - 0.5) * 0.6) / sides) * Math.PI * 2;
    const reach = 1 - wobble * hash(seed * 37 + index, salt + 1);
    return new THREE.Vector2(Math.cos(turn) * reach * width / 2, Math.sin(turn) * reach * height / 2);
  });
  return new THREE.ShapeGeometry(new THREE.Shape(points)).translate(0, height / 2, 0);
}

export function muralParts(segment, style, normal, mural) {
  const [a, b] = segment;
  const length = lengthOf(segment);
  const unit = [(b[0] - a[0]) / length, (b[1] - a[1]) / length];
  const facing = normal[0] * -unit[1] + normal[1] * unit[0] >= 0 ? 0 : Math.PI;
  const yaw = yawOf(segment) + facing;
  return mural.panels.map((panel, index) => {
    const out = style.base.thick / 2 + mural.gap + (index % mural.layers) * mural.step;
    const middle = panel.along + panel.width / 2;
    return posed(piece(panel.look, blob(panel, mural)), { yaw, at: [a[0] + unit[0] * middle + normal[0] * out, panel.bottom, a[1] + unit[1] * middle + normal[1] * out] });
  });
}

// 斜面牆墩：每格一塊，街道那一面從底深 foot 斜到頂深 top，靠校內那面是直的。
function batterGeometry({ height, foot, top }, width) {
  const outline = new THREE.Shape([new THREE.Vector2(-top / 2, 0), new THREE.Vector2(foot - top / 2, 0), new THREE.Vector2(top / 2, height), new THREE.Vector2(-top / 2, height)]);
  return new THREE.ExtrudeGeometry(outline, { depth: width, bevelEnabled: false }).translate(0, 0, -width / 2);
}

export function batterParts(segment, style, normal) {
  if (!style.batter) return [];
  const { gap, look } = style.batter;
  const spots = postSpots(segment, style.post.every);
  const outward = new THREE.Vector3(normal[0], 0, normal[1]);
  const along = new THREE.Vector3(-normal[1], 0, normal[0]);
  const basis = new THREE.Matrix4().makeBasis(outward, new THREE.Vector3(0, 1, 0), along);
  return spots.slice(1).map((spot, index) => {
    const [x, z] = lerp([spots[index], spot], 0.5);
    const width = lengthOf([spots[index], spot]) - style.post.size - gap * 2;
    return piece(look, batterGeometry(style.batter, width).applyMatrix4(basis).translate(x, 0, z));
  });
}
