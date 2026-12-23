import { hash } from "../city/planMath.js";
import { VISTAS } from "./vistaConfig.js";

// 規則見 docs/技術規範.md 第 9 節第 86、91 條。
const between = ([low, high], share) => low + (high - low) * share;
const DEFAULT_LEAN = 1.6;
const FRINGE_USE = "fringe";

export function blockOf(ring, city, index, width) {
  const levels = Math.round(between(ring.levels, hash(ring.seed + index, 2) ** (ring.lean ?? DEFAULT_LEAN)));
  const boxes = [{ size: [width, ring.depth], span: [0, levels * city.levelHeight] }];
  if (!ring.crown || hash(ring.seed + index, 5) >= ring.crown.share) return boxes;
  const { shrink, levels: extra } = ring.crown;
  const rise = Math.round(between(extra, hash(ring.seed + index, 6))) * city.levelHeight;
  return [...boxes, { size: [width * shrink, ring.depth * shrink], span: [levels * city.levelHeight, rise], inset: (ring.depth * (1 - shrink)) / 2 }];
}

// 缺口可以寫成 [位置, 每往外一公尺偏幾公尺]，斜的路穿過去才不會撞進房子。
const gapOf = (cut, { cut: half, offset, depth }) => {
  const [at, slant] = Array.isArray(cut) ? cut : [cut, 0];
  const [middle, reach] = [at + slant * (offset + depth / 2), half + (Math.abs(slant) * depth) / 2];
  return [middle - reach, middle + reach];
};
const clearOfCuts = (row, start, end, layer) => row.cuts.map((cut) => gapOf(cut, layer)).every(([low, high]) => end < low || start > high);

export function rowBlocks(row, layer, salt) {
  const length = Math.hypot(row.to[0] - row.from[0], row.to[1] - row.from[1]);
  const side = [(row.to[0] - row.from[0]) / length, (row.to[1] - row.from[1]) / length];
  const out = [side[1], -side[0]];
  const along = Math.abs(side[0]) > Math.abs(side[1]) ? 0 : 1;
  const blocks = [];
  for (let index = 0, run = 0; run < length; index += 1) {
    const width = between(layer.width, hash(salt + index, 1));
    const centre = [row.from[0] + side[0] * (run + width / 2) + out[0] * layer.offset, row.from[1] + side[1] * (run + width / 2) + out[1] * layer.offset];
    const [start, end] = [row.from[along] + side[along] * run, row.from[along] + side[along] * (run + width)].sort((p, q) => p - q);
    if (run + width <= length && clearOfCuts(row, start, end, layer)) blocks.push({ centre, side, out, width, index });
    run += width + between(layer.gap, hash(salt + index, 4));
  }
  return blocks;
}

export function eachFringeBlock(fringe, visit) {
  fringe.rows.forEach((row, rowIndex) => fringe.layers.forEach((layer, layerIndex) => {
    const salt = layer.seed + rowIndex * fringe.saltStep + layerIndex;
    rowBlocks(row, layer, salt).forEach((block) => visit(layer, salt, block));
  }));
}

function lotRing({ centre, side, out, width }, depth) {
  const corner = (s, d) => [centre[0] + side[0] * s + out[0] * d, centre[1] + side[1] * s + out[1] * d];
  return [corner(-width / 2, 0), corner(width / 2, 0), corner(width / 2, depth), corner(-width / 2, depth)];
}

export function fringeBackdrops(venueId) {
  const spec = VISTAS[venueId];
  if (!spec?.fringe) return [];
  const found = [];
  eachFringeBlock(spec.fringe, (layer, salt, block) => {
    if (!layer.asBuildings) return;
    const [main] = blockOf({ ...layer, seed: salt }, spec.city, block.index, block.width);
    found.push(Object.freeze({ name: null, use: FRINGE_USE, levels: Math.round(main.span[1] / spec.city.levelHeight), ring: lotRing(block, layer.depth) }));
  });
  return found;
}
