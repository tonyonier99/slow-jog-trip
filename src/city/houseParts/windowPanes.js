import { hash } from "../planMath.js";
import { DRESS } from "./dressConfig.js";
import { PANES } from "./partConfig.js";

function drawn(seed) {
  const total = Object.values(PANES.share).reduce((sum, share) => sum + share, 0);
  const at = hash(seed, 41) * total;
  let passed = 0;
  return Object.entries(PANES.share).find(([, share]) => (passed += share) > at)?.[0] ?? PANES.cells[0];
}

function cellsFor(count, seed) {
  return Array.from({ length: count }).reduce((cells, _, index) => [...cells, index > 0 && hash(seed + index, 42) < PANES.paired ? cells[index - 1] : drawn(seed + index)], []);
}

export function panesOf(frame, { s, y, part, count = DRESS.sashes[part] ?? 1, panes, tint, pane: t = PANES.setback }, seed) {
  const step = (s[1] - s[0]) / count;
  const split = y[1] - (y[1] - y[0]) * (DRESS.transom[part] ?? 0);
  const rows = [[y[0], split, false], ...(split < y[1] ? [[split, y[1], true]] : [])];
  const cells = panes ?? cellsFor(count * rows.length, seed);
  const awake = hash(seed, 43) < PANES.awake;
  return rows.flatMap(([low, high, top], row) => Array.from({ length: count }, (_, index) => {
    const slot = row * count + index;
    return { cell: cells[slot % cells.length], at: frame.at(s[0] + step * (index + 0.5), low, t), yaw: frame.yaw, wide: step, high: high - low, top, seed: seed + slot * 3, awake, tint };
  }));
}
