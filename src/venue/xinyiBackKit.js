import * as THREE from "three";
import { hash } from "../city/planMath.js";
import { box, piece } from "../city/landmarkParts.js";
import { QUALITY } from "../quality.js";
import { faceOn, gapsOf } from "./laneHomes.js";
import { PANES, STRIPES } from "./xinyiBackConfig.js";

// 規則見 docs/技術規範.md 第 9 節第 226 條「民權八街校園側」。
export const LOW = QUALITY.id === "low";
export const mid = ([a, b]) => (a + b) / 2;
export const size = ([a, b]) => b - a;
export const block = (material, x, y, z) => box(material, [size(x), size(y), size(z)], [mid(x), y[0], mid(z)]);
export { faceOn, gapsOf };

// 頂點明暗：依高度從 low 漸變到 high，給 schoolPaint.js 的 shade 用。
export function shaded(item, low, high) {
  const geometry = item.geometry.clone();
  const position = geometry.getAttribute("position");
  const levels = Array.from({ length: position.count }, (_, index) => position.getY(index));
  const [bottom, top] = [Math.min(...levels), Math.max(...levels)];
  const reach = Math.max(top - bottom, 1e-6);
  geometry.setAttribute("shade", new THREE.Float32BufferAttribute(levels.map((y) => low + ((high - low) * (y - bottom)) / reach), 1));
  return piece(item.material, geometry);
}

const toneAt = (seed) => STRIPES.tone[0] + size(STRIPES.tone) * hash(Math.round(seed * 31), STRIPES.salt);

// 直條洗石子牆：一條一片，條與條之間一道深縫。
export function striped(face, [a, b], y, { t = 0, material = "xyStone", dirty = true } = {}) {
  const { pitch, groove, proud, dirt, foot } = STRIPES;
  if (LOW) return [face.pane(material, [a, b], y, t)];
  const count = Math.max(1, Math.round((b - a) / pitch));
  const at = (index) => a + ((b - a) * index) / count;
  return Array.from({ length: count }, (_, index) => {
    const tone = toneAt(at(index) + y[0] * 3.7);
    const worn = dirty ? dirt + (1 - dirt) * hash(Math.round(at(index) * 53 + y[1] * 7), STRIPES.salt + 1) : 1;
    return [
      shaded(face.pane(material, [at(index), at(index + 1)], y, t), tone * (dirty ? foot + 0.2 * worn : 1), tone * worn),
      ...(index === 0 ? [] : [face.pane("xyGroove", [at(index) - groove / 2, at(index) + groove / 2], y, t + proud)]),
    ];
  }).flat();
}

// 有洞的直條牆：洞以外照常一條一條，洞上下分開鋪。
export function stripedAround(face, whole, y, holes, windowY, options) {
  const bands = gapsOf(y, [windowY]).flatMap((part) => striped(face, whole, part, options));
  return [...bands, ...gapsOf(whole, holes).flatMap((part) => striped(face, part, windowY, options))];
}

export const glassFor = (seed) => PANES.dark[Math.floor(hash(Math.round(seed * 100), PANES.salt) * PANES.dark.length)];

function frames(face, [a, b], y, t, every) {
  const { bar } = PANES;
  const count = Math.max(1, Math.round((b - a) / every));
  const posts = Array.from({ length: count + 1 }, (_, index) => a + bar / 2 + ((b - a - bar) * index) / count);
  return [...posts.map((s) => face.pane("xySash", [s - bar / 2, s + bar / 2], y, t)), ...[y[0] + bar / 2, y[1] - bar / 2].map((level) => face.pane("xySash", [a, b], [level - bar / 2, level + bar / 2], t))];
}

export function reveal(face, material, [a, b], y, [deep, front]) {
  const reach = [deep, front];
  return [shadedFlat(face.lid(material, [a, b], y[1], reach, -1), 0.55), shadedFlat(face.lid(material, [a, b], y[0], reach, 1), 0.9), shadedFlat(face.cheek(material, a, y, reach, 1), 0.75), shadedFlat(face.cheek(material, b, y, reach, -1), 0.75)];
}

export const shadedFlat = (item, tone) => shaded(item, tone, tone);

// 內凹窗：玻璃在最裡面，四邊往裡折。
export function sunkWindow(face, hole, y, { t = 0, deep, material, every = 0.7, seed = 0 }) {
  const back = t - deep;
  if (LOW) return [face.pane("glassHotelDark", hole, y, t + PANES.proud)];
  return [face.pane(glassFor(hole[0] * 7 + y[0] + seed), hole, y, back), ...frames(face, hole, y, back + PANES.proud, every), ...reveal(face, material, hole, y, [back, t])];
}
