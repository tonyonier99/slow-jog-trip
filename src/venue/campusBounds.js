import { beam, box, piece, posed } from "../city/landmarkParts.js";
import { metricPlane } from "./chainLink.js";
import { BOUND_GREENS, BOUND_STOPS, BOUND_STYLES } from "./campusBoundsConfig.js";
import { QUALITY } from "../quality.js";

// 規則見 docs/技術規範.md 第 9 節第 80 條（逢甲外圍：北側黑鐵欄＋水泥柱、南側石柱矮牆＋鐵欄（東段爬藤）、西側高綠籬、東側開放）。
const segmentsOf = (points) => points.slice(1).map((point, index) => [points[index], point]);
const lengthOf = ([a, b]) => Math.hypot(b[0] - a[0], b[1] - a[1]);
const yawOf = ([a, b]) => Math.atan2(-(b[1] - a[1]), b[0] - a[0]);
const lerp = ([a, b], share) => [a[0] + (b[0] - a[0]) * share, a[1] + (b[1] - a[1]) * share];

function postsOn(segment, every) {
  const count = Math.max(1, Math.round(lengthOf(segment) / every));
  return Array.from({ length: count + 1 }, (_, index) => lerp(segment, index / count));
}

function wallOf([a, b], { wall, wallLook }) {
  if (!wall) return [];
  const [thick, height] = wall;
  return [beam(wallLook, [a[0], height / 2, a[1]], [b[0], height / 2, b[1]], [thick, height])];
}

function barsOf(segment, style) {
  if (style.bars <= 0) return [];
  const [a, b] = segment;
  const low = style.wall ? style.wall[1] : 0;
  const height = style.bars - low;
  const panel = metricPlane(lengthOf(segment), height).rotateY(yawOf(segment)).translate((a[0] + b[0]) / 2, low + height / 2, (a[1] + b[1]) / 2);
  const rail = (y) => beam(style.railLook, [a[0], y, a[1]], [b[0], y, b[1]], [style.rail, style.rail]);
  return [piece("ironBars", panel), rail(low + style.rail / 2), rail(style.bars - style.rail / 2)];
}

function postsOf(segment, { post }) {
  if (!post) return [];
  const yaw = yawOf(segment);
  return postsOn(segment, post.every).flatMap(([x, z]) => [
    posed(box(post.look, [post.size, post.height, post.size], [0, 0, 0]), { yaw, at: [x, 0, z] }),
    posed(box(post.look, [post.size + post.cap * 2, post.cap, post.size + post.cap * 2], [0, 0, 0]), { yaw, at: [x, post.height, z] }),
  ]);
}

function lowHedgeOf([a, b], { lowHedge }) {
  if (!lowHedge || QUALITY.id !== "low") return [];
  const [thick, height] = lowHedge.size;
  return [beam(lowHedge.look, [a[0], height / 2, a[1]], [b[0], height / 2, b[1]], [thick, height])];
}

export function boundPieces(bound) {
  const style = BOUND_STYLES[bound.kind];
  return segmentsOf(bound.line).flatMap((segment) => [...wallOf(segment, style), ...barsOf(segment, style), ...postsOf(segment, style), ...lowHedgeOf(segment, style)]);
}

export function boundStops(bound) {
  return segmentsOf(bound.line).flatMap((segment) => {
    const count = Math.max(1, Math.ceil(lengthOf(segment) / BOUND_STOPS.every));
    return Array.from({ length: count + 1 }, (_, index) => lerp(segment, index / count)).map(([x, z]) => ({ x, z, radius: BOUND_STOPS.radius }));
  });
}

function insetLine(points, by) {
  if (by === 0) return points;
  return points.map((point, index) => {
    const [a, b] = index === 0 ? [point, points[1]] : [points[index - 1], point];
    const length = Math.hypot(b[0] - a[0], b[1] - a[1]);
    return [point[0] - ((b[1] - a[1]) / length) * by, point[1] + ((b[0] - a[0]) / length) * by];
  });
}

export function boundHedges(bound) {
  const green = bound.kind === "hedge" ? BOUND_GREENS.hedge : bound.vines ? BOUND_GREENS.vines : null;
  return green ? [{ line: insetLine(bound.line, green.inset), scale: green.scale, lift: green.lift }] : [];
}
