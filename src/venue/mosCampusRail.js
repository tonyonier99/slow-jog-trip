import { quadMesh, slab } from "./mosParts.js";

// 規則見 docs/技術規範.md 第 9 節第 196 條「欄杆」：立桿只畫前後兩面（遠看跟方桿一樣，三角形三分之一），扶手是實體方桿。
const LOOK = "mosCream";
const rangeOf = (count) => Array.from({ length: count }, (_, index) => index);

export function pickets(feet, z, height, bar) {
  const half = bar / 2;
  const face = ([x, y], sign) => ({ points: [[x - half, y, z + sign * half], [x + half, y, z + sign * half], [x + half, y + height, z + sign * half], [x - half, y + height, z + sign * half]], toward: [0, 0, sign] });
  return quadMesh(LOOK, feet.flatMap((foot) => [face(foot, 1), face(foot, -1)]));
}

export function campusRail({ x: [x0, x1], z, y, height, every, bar }) {
  const count = Math.max(1, Math.round(Math.abs(x1 - x0) / every));
  const feet = rangeOf(count + 1).map((index) => [x0 + ((x1 - x0) * index) / count, y]);
  return [slab(LOOK, [x0, x1], [y + height - bar, y + height], [z - bar, z + bar]), pickets(feet, z, height, bar)];
}
