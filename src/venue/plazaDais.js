// 規則見 docs/技術規範.md 第 9 節第 136 條「人言下沉廣場」：平台的擋土牆、壓頂、台階、台階兩側矮牆與牆頂欄杆（平台頂面在 city/cityGeometry.js 的 daisTops）。
import { beam, box, post } from "../city/landmarkParts.js";
import { pointsAlong } from "../city/planMath.js";
import { daisRing, runLine, sideOf, stairFrame, wallRuns } from "./daisPlan.js";

const inward = (side) => sideOf(side).out.map((value) => -value);
const shift = ([x, z], [dx, dz], by) => [x + dx * by, z + dz * by];

function wallPieces(dais, side, run) {
  const { wall, coping, height } = dais;
  const back = inward(side);
  const [a, b] = runLine(dais, side, run).map((point) => shift(point, back, wall.thick / 2));
  const top = height + coping.height / 2;
  return [beam(wall.look, [a[0], height / 2, a[1]], [b[0], height / 2, b[1]], [wall.thick, height]), beam(coping.look, [a[0], top, a[1]], [b[0], top, b[1]], [wall.thick + coping.over * 2, coping.height])];
}

function railPieces(dais, side, run) {
  const { rail, height, coping } = dais;
  const [a, b] = runLine(dais, side, run).map((point) => shift(point, inward(side), rail.inset));
  const base = height + coping.height;
  const posts = [...pointsAlong([a, b], rail.every), b].map(([x, z]) => post(rail.look, rail.post, rail.height, [x, base, z], rail.sides));
  const bars = rail.bars.map((share) => beam(rail.look, [a[0], base + rail.height * share, a[1]], [b[0], base + rail.height * share, b[1]], [rail.bar, rail.bar]));
  return [...posts, ...bars];
}

function stepPieces(dais, stair) {
  const { centre, half, depth, out } = stairFrame(dais, stair);
  const { rise, run, look } = dais.stair;
  const count = Math.round(dais.height / rise);
  const alongX = sideOf(stair.side).axis === "x";
  const start = shift(centre, out, -depth / 2);
  return Array.from({ length: count }, (_, index) => {
    const [x, z] = shift(start, out, run * (index + 0.5));
    const size = alongX ? [half * 2, dais.height - rise * index, run] : [run, dais.height - rise * index, half * 2];
    return box(look, size, [x, 0, z]);
  });
}

function cheekPieces(dais, stair) {
  const { depth, out } = stairFrame(dais, stair);
  const { wall, height, coping } = dais;
  const [from, to] = runLine(dais, stair.side, stair.span);
  return [from, to].flatMap((corner, index) => {
    const side = (index === 0 ? -1 : 1) * wall.thick / 2;
    const along = sideOf(stair.side).axis === "x" ? [side, 0] : [0, side];
    const a = shift(corner, along, 1);
    const b = shift(a, out, depth);
    return [beam(wall.look, [a[0], height / 2, a[1]], [b[0], height / 2, b[1]], [wall.thick, height]), beam(coping.look, [a[0], height + coping.height / 2, a[1]], [b[0], height + coping.height / 2, b[1]], [wall.thick + coping.over * 2, coping.height])];
  });
}

export function daisPieces(dais) {
  const walls = dais.walled.flatMap((side) => wallRuns(dais, side).flatMap((run) => wallPieces(dais, side, run)));
  const rails = dais.railed.flatMap(({ side, span }) => railPieces(dais, side, span));
  const stairs = dais.stairs.flatMap((stair) => [...stepPieces(dais, stair), ...cheekPieces(dais, stair)]);
  return [...walls, ...rails, ...stairs];
}

export const daisPoints = (dais) => daisRing(dais);
