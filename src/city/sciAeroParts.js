// 規則見 docs/技術規範.md 第 9 節第 193 條：斜撐（沿牆面的斜樑，正面＋上下兩側）與格子玻璃。
import { fine, pickFrom, quad, range } from "./adminHallParts.js";

// from、to 是 [沿牆, 高]；reach 是 [裡, 外] 離牆距離。
export function strutQuads(place, face, { from: [s0, y0], to: [s1, y1], size, reach: [back, front] }, color, side) {
  const length = Math.hypot(s1 - s0, y1 - y0);
  const [ns, ny] = [(-(y1 - y0) / length) * (size / 2), ((s1 - s0) / length) * (size / 2)];
  const [a, b, c, d] = [[s0 - ns, y0 - ny], [s1 - ns, y1 - ny], [s1 + ns, y1 + ny], [s0 + ns, y0 + ny]];
  const outward = subtract(face.p(0, 0, 1), face.p(0, 0, 0));
  const along = subtract(face.p(1, 0, 0), face.p(0, 0, 0));
  const edge = (p, q, sign) => quad(place, [face.p(...p, back), face.p(...q, back), face.p(...q, front), face.p(...p, front)], [along[0] * ns * sign, ny * sign, along[2] * ns * sign].map((value) => (value * 2) / size), side);
  return [quad(place, [a, b, c, d].map((p) => face.p(...p, front)), outward, color), edge(d, c, 1), edge(a, b, -1)];
}

const subtract = (a, b) => a.map((value, index) => value - b[index]);

// 一整片玻璃（遠看一色）＋近看的分片與框。
export function glassGrid(face, [a, b], [y0, y1], t, { cols, rows, tints, bar, frame, salt = 0 }) {
  const shares = Array.isArray(rows) ? rows : range(rows + 1).map((index) => index / rows);
  const wide = (b - a) / cols;
  const at = (share) => y0 + (y1 - y0) * share;
  const panes = shares.slice(1).flatMap((share, row) => range(cols).map((col) => face.pane([a + col * wide, a + (col + 1) * wide], [at(shares[row]), at(share)], t + 0.015, pickFrom(tints, salt + col * 1.7, y0 + row))));
  const uprights = range(cols + 1).map((col) => a + col * wide).map((s) => face.pane([Math.max(a, s - bar / 2), Math.min(b, s + bar / 2)], [y0, y1], t + 0.04, frame));
  const rails = shares.map((share) => face.pane([a, b], [Math.max(y0, at(share) - bar / 2), Math.min(y1, at(share) + bar / 2)], t + 0.045, frame));
  return [face.pane([a, b], [y0, y1], t, tints[0]), ...fine([...panes, ...uprights, ...rails])];
}
