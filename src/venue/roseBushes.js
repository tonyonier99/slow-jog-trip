import { hash, insideRing } from "../city/planMath.js";
import { pushCard } from "./flowerBeds.js";

const TAU = Math.PI * 2;
const between = ([low, high], share) => low + (high - low) * share;
const pick = (list, share) => list[Math.floor(share * list.length)];

function rowSpots(line, by, { every, jitter, least, salt }) {
  return line.slice(1).flatMap((to, index) => {
    const from = line[index];
    const count = Math.max(1, Math.round(Math.hypot(to[0] - from[0], to[1] - from[1]) / every));
    return Array.from({ length: count }, (_, step) => {
      const seed = by * 7000 + index * 100 + step;
      const share = (step + 0.5) / count;
      const shake = (offset) => (hash(seed, salt + offset) - 0.5) * 2 * jitter;
      return { seed, x: Math.max(least, from[0] + (to[0] - from[0]) * share - by + shake(0)), z: from[1] + (to[1] - from[1]) * share + shake(1) };
    });
  });
}

function pushStem(out, { from, to, width, tint, cell, grid: [cols, rows] }) {
  const [u, v] = [((cell % cols) + 0.5) / cols, 1 - (Math.floor(cell / cols) + 0.5) / rows];
  const corners = [[from[0] - width, from[1], from[2]], [from[0] + width, from[1], from[2]], [to[0] + width, to[1], to[2]], [to[0] - width, to[1], to[2]]];
  [0, 1, 2, 0, 2, 3].forEach((corner) => {
    out.position.push(...corners[corner]);
    out.normal.push(0, 1, 0);
    out.uv.push(u, v);
    out.color.push(...tint);
  });
}

function pushBush(out, { x, z, seed }, spec, look) {
  const { salt, high, bare, reach, leaves, leafSize, leafTint, blooms, bloomSize, stems, stem, stemTint, weeds } = spec;
  const roll = (index, offset) => hash(seed * 61 + index, salt + 10 + offset);
  const tall = between(high, hash(seed, salt + 3));
  const card = (index, y, wide, size, cells, tint, tilt) => {
    const [turn, far] = [roll(index, 0) * TAU, Math.sqrt(roll(index, 1)) * wide];
    pushCard(out, [x + Math.cos(turn) * far, y, z + Math.sin(turn) * far], between(size, roll(index, 2)), roll(index, 3) * TAU, between(tilt, roll(index, 4)), { cell: pick(cells, roll(index, 5)), grid: look.grid }, tint);
  };
  Array.from({ length: leaves }, (_, index) => {
    const rise = roll(index, 6);
    return card(index, tall * (bare + (1 - bare) * rise), reach * (0.55 + 0.45 * Math.sin(rise * Math.PI)), leafSize, look.leaves, leafTint, look.leafTilt);
  });
  Array.from({ length: weeds }, (_, index) => card(index + 300, 0.06 + 0.1 * roll(index + 300, 6), reach * 1.3, leafSize, look.leaves, leafTint, look.leafTilt));
  Array.from({ length: blooms }, (_, index) => card(index + 500, tall * (0.75 + 0.28 * roll(index + 500, 6)), reach, bloomSize, look.flowers, [1, 1, 1], look.flowerTilt));
  Array.from({ length: stems }, (_, index) => {
    const turn = roll(index + 700, 0) * TAU;
    const spread = reach * 0.6;
    return pushStem(out, { from: [x, 0, z], to: [x + Math.cos(turn) * spread, tall * 0.75, z + Math.sin(turn) * spread], width: stem, tint: stemTint, cell: look.leaves[0], grid: look.grid });
  });
}

export function pushRoseBushes(out, { ring, line, bushes }, look) {
  bushes.rows.flatMap((by) => rowSpots(line, by, bushes)).filter(({ x, z }) => insideRing(x, z, ring)).forEach((spot) => pushBush(out, spot, bushes, look));
}
