import { box, posed } from "../city/landmarkParts.js";
import { SCHOOL_LOT } from "./schoolFrontConfig.js";

// 規則見 docs/技術規範.md 第 9 節第 166 條「科學館前停車場」：鋪面一塊、靠校舍那側一排垂直停車格。
function stallLines(length, depth) {
  const { line, stall } = SCHOOL_LOT;
  const count = Math.floor(length / stall.width);
  const start = (length - count * stall.width) / 2;
  const y = SCHOOL_LOT.lift;
  const dividers = Array.from({ length: count + 1 }, (_, index) => box(line.color, [line.width, line.lift, stall.depth], [start + index * stall.width, y, depth - stall.depth / 2]));
  const front = box(line.color, [count * stall.width, line.lift, line.width], [length / 2, y, depth - stall.depth]);
  return [...dividers, front];
}

export function lotPieces({ from, to, depth }) {
  const length = Math.hypot(to[0] - from[0], to[1] - from[1]);
  const yaw = Math.atan2(-(to[1] - from[1]), to[0] - from[0]);
  const slab = box(SCHOOL_LOT.color, [length, SCHOOL_LOT.lift, depth], [length / 2, 0, depth / 2]);
  return [slab, ...stallLines(length, depth)].map((item) => posed(item, { yaw, at: [from[0], 0, from[1]] }));
}
