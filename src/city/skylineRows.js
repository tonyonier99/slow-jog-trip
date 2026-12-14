import { hash } from "./planMath.js";

const between = ([low, high], share) => low + (high - low) * share;

// 出處：docs/技術規範.md 第 9 節「地圖沒有資料的方向補一排一般樓房」。
export function blockRow({ from, to, depth, width, gap, levels, seed }) {
  const length = Math.hypot(to[0] - from[0], to[1] - from[1]);
  const along = [(to[0] - from[0]) / length, (to[1] - from[1]) / length];
  const back = [-along[1], along[0]];
  const corner = (run, deep) => [Math.round((from[0] + along[0] * run + back[0] * deep) * 10) / 10, Math.round((from[1] + along[1] * run + back[1] * deep) * 10) / 10];
  const blocks = [];
  for (let run = 0, index = 0; run < length; index += 1) {
    const wide = Math.min(between(width, hash(seed + index, 1)), length - run);
    if (wide < width[0]) break;
    const deep = between(depth, hash(seed + index, 2));
    blocks.push(Object.freeze({ use: "skyline", name: null, levels: Math.round(between(levels, hash(seed + index, 3))), ring: Object.freeze([corner(run, 0), corner(run + wide, 0), corner(run + wide, deep), corner(run, deep)]) }));
    run += wide + gap;
  }
  return blocks;
}
