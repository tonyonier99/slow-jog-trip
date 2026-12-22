import { metricGrid } from "../city/landmarkParts.js";
import { GONG } from "./gongHallConfig.js";
import { mix, outward, roofHeight, wallTop } from "./gongRoof.js";

// 見 docs/技術規範.md 第 9 節第 194 條「共善樓專屬建模」（玻璃牆：分片玻璃、橫料、金色與灰色垂直鰭片）。
const { wall: W } = GONG;
const lift = ([x, z], y) => [x, y, z];
const pick = (items, index) => items[index % items.length];
const unit = ([x, , z]) => {
  const length = Math.hypot(x, z);
  return [x / length, z / length];
};

function rowsBetween(base, top) {
  const cuts = [base, ...W.rows.map((row) => base + row).filter((y) => y < top - W.least), top];
  return cuts.slice(1).map((cut, index) => [cuts[index], cut]);
}

function bayPieces({ a, b, footA, footB, topA, topB, out, looks }, order) {
  const facing = [out[0], 0, out[1]];
  const high = Math.max(topA - footA, topB - footB);
  const at = (foot, top, y) => foot + Math.min(top - foot, y);
  const cells = rowsBetween(0, high).map(([low, up], row) => {
    return metricGrid(pick(looks[Math.min(row, looks.length - 1)], order * 3 + row), [[lift(a, at(footA, topA, up)), lift(b, at(footB, topB, up))], [lift(a, at(footA, topA, low)), lift(b, at(footB, topB, low))]], facing);
  });
  const proud = ([x, z]) => [x + out[0] * 0.04, z + out[1] * 0.04];
  const bars = rowsBetween(0, Math.min(topA - footA, topB - footB)).slice(1).map(([y]) => metricGrid("gongFrame", [[lift(proud(a), footA + y + W.transom), lift(proud(b), footB + y + W.transom)], [lift(proud(a), footA + y), lift(proud(b), footB + y)]], facing));
  return [...cells, ...bars];
}

function finPieces([x, z], along, out, foot, top, order) {
  const { wide, deep } = W.fin;
  const look = pick(W.fins, order);
  const corner = (side, reach) => [x + along[0] * side * (wide / 2) + out[0] * reach, z + along[1] * side * (wide / 2) + out[1] * reach];
  const face = (p, q, facing) => metricGrid(look, [[lift(p, top), lift(q, top)], [lift(p, foot), lift(q, foot)]], [facing[0], 0, facing[1]]);
  const sides = [-1, 1].map((side) => face(corner(side, 0), corner(side, deep), [along[0] * side, along[1] * side]));
  return [face(corner(-1, deep), corner(1, deep), out), ...sides];
}

// 見 docs/技術規範.md 第 9 節第 194 條「玻璃頂」。
const tucked = (roof, point, base) => Math.min(wallTop(roof, point, base) + W.tuck, roofHeight(roof, point) - GONG.under - W.transom);

function runPieces({ roof, base, every = W.every, tone = "deep" }, a, b, first) {
  const length = Math.hypot(b[0] - a[0], b[1] - a[1]);
  const count = Math.max(1, Math.round(length / every));
  const out = unit(outward(a, b));
  const along = [(b[0] - a[0]) / length, (b[1] - a[1]) / length];
  const foot = (point) => (base ? roofHeight(base, point) : 0);
  const posts = Array.from({ length: count + 1 }, (_, index) => {
    const point = mix(a, b, index / count);
    return { point, foot: foot(point), top: tucked(roof, point, base) };
  });
  const tall = ({ foot: low, top }) => top - low > W.least;
  const fins = posts.flatMap((post, index) => (tall(post) ? finPieces(post.point, along, out, post.foot, post.top, first + index) : []));
  const bays = posts.slice(1).flatMap((right, index) => {
    const left = posts[index];
    if (!tall(left) && !tall(right)) return [];
    return bayPieces({ a: left.point, b: right.point, footA: left.foot, footB: right.foot, topA: Math.max(left.top, left.foot), topB: Math.max(right.top, right.foot), out, looks: W.tones[tone] }, first + index);
  });
  return [...bays, ...fins];
}

export function glassPieces() {
  return GONG.walls.flatMap((spec, order) => spec.line.slice(1).flatMap((to, index) => runPieces(spec, spec.line[index], to, order * 5 + index * 3)));
}

export function concretePieces() {
  return GONG.concrete.flatMap(({ roof, line }) => line.slice(1).map((b, index) => {
    const a = line[index];
    const top = (point) => lift(point, wallTop(roof, point));
    return metricGrid("gongConcrete", [[top(a), top(b)], [lift(a, 0), lift(b, 0)]], outward(a, b));
  }));
}
