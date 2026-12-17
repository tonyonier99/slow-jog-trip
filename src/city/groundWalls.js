// 規則見 docs/技術規範.md 第 9 節第 69 條（一樓切段：開口那幾段帶 aGround，著色器近處挖空、遠處畫簡化版）。
import { GROUND } from "./houseFrontConfig.js";

const PLAIN = Object.freeze([GROUND.kinds.plain, 0, 0, 0]);
const GAP = 0.001;

function pieceOf(edge, along, from, to) {
  const point = (s) => [edge.a[0] + along[0] * s, edge.a[1] + along[1] * s];
  return { a: point(from), b: point(to), length: to - from, normal: edge.normal, from };
}

const withGround = (paint, ground) => ({ ...paint, seed: { ...paint.seed, ground } });

export function pushGroundStrip(buffers, edge, span, openings, paint, quad) {
  const along = [(edge.b[0] - edge.a[0]) / edge.length, (edge.b[1] - edge.a[1]) / edge.length];
  const plain = withGround(paint, PLAIN);
  const sorted = [...openings].sort((p, q) => p.s[0] - q.s[0]);
  const end = sorted.reduce((cursor, item) => {
    if (item.s[0] > cursor + GAP) quad(buffers, pieceOf(edge, along, cursor, item.s[0]), span, plain);
    quad(buffers, pieceOf(edge, along, item.s[0], item.s[1]), span, withGround(paint, [item.kind, 0, item.low, item.high]));
    return item.s[1];
  }, 0);
  if (end < edge.length - GAP) quad(buffers, pieceOf(edge, along, end, edge.length), span, plain);
}
