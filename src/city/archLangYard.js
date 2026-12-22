// 規則見 docs/技術規範.md 第 9 節第 188 條「樓前與步道」：花缽、樹圍、矮柱、矮棕櫚（併進兩棟的網格，不多一次繪製）。
import { ARCH_LANG_COLORS as C } from "./archLangConfig.js";
import { ARCH_LANG_GROUNDS as G } from "./archLangGroundsConfig.js";
import { box, pair, rangeOf } from "./archLangParts.js";

const centred = (value, size) => pair(value - size / 2, value + size / 2);

function potQuads([x, z]) {
  const { size, foot, high } = G.pots;
  const corners = (half, y) => [[x - half, y, z - half], [x + half, y, z - half], [x + half, y, z + half], [x - half, y, z + half]];
  const [low, top] = [corners(foot / 2, 0.02), corners(size / 2, high)];
  const normals = [[0, 0, -1], [1, 0, 0], [0, 0, 1], [-1, 0, 0]];
  return [...normals.map((normal, index) => ({ points: [low[index], low[(index + 1) % 4], top[(index + 1) % 4], top[index]], normal, color: C.pot })), { points: top, normal: [0, 1, 0], color: C.dark }];
}

function ringQuads() {
  const { at: [cx, cz], radius, wall, high, sides } = G.ring;
  const on = (index, r, y) => [cx + Math.cos((index / sides) * Math.PI * 2) * r, y, cz + Math.sin((index / sides) * Math.PI * 2) * r];
  return rangeOf(sides).flatMap((index) => {
    const angle = ((index + 0.5) / sides) * Math.PI * 2;
    const out = [Math.cos(angle), 0, Math.sin(angle)];
    return [
      { points: [on(index, radius, 0), on(index + 1, radius, 0), on(index + 1, radius, high), on(index, radius, high)], normal: out, color: C.concrete },
      { points: [on(index, radius, high), on(index + 1, radius, high), on(index + 1, radius - wall, high), on(index, radius - wall, high)], normal: [0, 1, 0], color: C.concrete },
      { points: [on(index, radius - wall, high - 0.12), on(index + 1, radius - wall, high - 0.12), [cx, high - 0.08, cz], [cx, high - 0.08, cz]], normal: [0, 1, 0], color: C.soil },
    ];
  });
}

const spread = (index, salt) => Math.abs(Math.sin(index * 12.9898 + salt * 78.233) * 43758.5453) % 1;

function palmTrunk([x, z], top) {
  const { radius: r } = G.palms.trunk;
  const sides = [[-r, -r, r, -r, 0, -1], [r, -r, r, r, 1, 0], [r, r, -r, r, 0, 1], [-r, r, -r, -r, -1, 0]];
  return sides.map(([x0, z0, x1, z1, nx, nz]) => ({ points: [[x + x0, 0, z + z0], [x + x1, 0, z + z1], [x + x1, top, z + z1], [x + x0, top, z + z0]], normal: [nx, 0, nz], color: C.palmTrunk }));
}

// 一片葉：沿弧線分幾節，每節左右各一片往下折的四邊形，正反兩面都畫。
function frondQuads([x, z], top, angle, lift) {
  const { length, width, rise, droop, fold, joints } = G.palms.frond;
  const [dx, dz] = [Math.cos(angle), Math.sin(angle)];
  const spine = (share) => [x + dx * length * share, top + rise * lift * share - droop * share * share, z + dz * length * share];
  const wide = (share) => width * Math.sin(Math.PI * (0.12 + share * 0.86)) * 0.5;
  const edge = (share, side) => {
    const [px, py, pz] = spine(share);
    return [px - dz * wide(share) * side, py - fold * (wide(share) / width) * 2, pz + dx * wide(share) * side];
  };
  return rangeOf(joints).flatMap((joint) => {
    const [a, b] = [joint / joints, (joint + 1) / joints];
    return [1, -1].flatMap((side) => [1, -1].map((up) => ({ points: [spine(a), spine(b), edge(b, side), edge(a, side)], normal: [0, up, 0], color: up > 0 ? C.palmLeaf : C.palmUnder })));
  });
}

function palmQuads(spot, index) {
  const [low, high] = G.palms.trunk.height;
  const top = low + (high - low) * spread(index, 1);
  const { count, lifts } = G.palms.frond;
  const fronds = rangeOf(count).flatMap((leaf) => frondQuads(spot, top, ((leaf + spread(index, 2)) / count) * Math.PI * 2, lifts[leaf % lifts.length]));
  return [...palmTrunk(spot, top), ...fronds];
}

const { size, high, spots } = G.bollards;
export const archYard = () => spots.map(([x, z]) => box(centred(x, size), pair(0, high), centred(z, size), C.bollard));
export const langYard = () => [...G.pots.spots.flatMap(potQuads), ...ringQuads(), ...G.palms.spots.flatMap(palmQuads)];
