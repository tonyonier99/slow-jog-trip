// 規則見 docs/技術規範.md 第 9 節第 52 條。

const ROUND = 10;
const rounded = ([x, z]) => [Math.round(x * ROUND) / ROUND, Math.round(z * ROUND) / ROUND];

const cross = (o, a, b) => (a[0] - o[0]) * (b[1] - o[1]) - (a[1] - o[1]) * (b[0] - o[0]);
const turnOf = (poly) => Math.sign(poly.reduce((sum, p, i) => sum + cross([0, 0], p, poly[(i + 1) % poly.length]), 0));

export function isConvex(poly) {
  const turn = turnOf(poly);
  return poly.every((p, i) => Math.sign(cross(p, poly[(i + 1) % poly.length], poly[(i + 2) % poly.length])) === turn);
}

export function insideConvex(poly, [x, z], margin = 0) {
  const turn = turnOf(poly);
  return poly.every((a, i) => {
    const b = poly[(i + 1) % poly.length];
    return (turn * cross(a, b, [x, z])) / Math.hypot(b[0] - a[0], b[1] - a[1]) >= -margin;
  });
}

function halfPlaneClip(points, a, b, turn, closed) {
  const keep = (p) => turn * cross(a, b, p) >= 0;
  const meet = (p, q) => {
    const [dp, dq] = [cross(a, b, p), cross(a, b, q)];
    const t = dp / (dp - dq);
    return [p[0] + (q[0] - p[0]) * t, p[1] + (q[1] - p[1]) * t];
  };
  const pairs = closed ? points.map((p, i) => [p, points[(i + 1) % points.length]]) : points.slice(1).map((q, i) => [points[i], q]);
  const out = closed ? [] : keep(points[0]) ? [points[0]] : [];
  pairs.forEach(([p, q]) => {
    if (keep(p) !== keep(q)) out.push(meet(p, q));
    if (keep(q)) out.push(q);
  });
  return out;
}

export function clipRing(ring, poly) {
  const turn = turnOf(poly);
  return poly.reduce((points, a, i) => (points.length < 3 ? [] : halfPlaneClip(points, a, poly[(i + 1) % poly.length], turn, true)), ring).map(rounded);
}

function clipSegment(p, q, poly) {
  const turn = turnOf(poly);
  return poly.reduce(
    (range, a, i) => {
      if (!range) return null;
      const b = poly[(i + 1) % poly.length];
      const [dp, dq] = [turn * cross(a, b, p), turn * cross(a, b, q)];
      if (dp < 0 && dq < 0) return null;
      if (dp >= 0 && dq >= 0) return range;
      const t = dp / (dp - dq);
      return dp < 0 ? [Math.max(range[0], t), range[1]] : [range[0], Math.min(range[1], t)];
    },
    [0, 1],
  );
}

export function clipLine(line, poly) {
  const pieces = [];
  let current = null;
  line.slice(1).forEach((q, index) => {
    const p = line[index];
    const range = clipSegment(p, q, poly);
    if (!range || range[0] > range[1]) {
      current = null;
      return;
    }
    const at = (t) => [p[0] + (q[0] - p[0]) * t, p[1] + (q[1] - p[1]) * t];
    if (!current || range[0] > 0) pieces.push((current = [at(range[0])]));
    current.push(at(range[1]));
    if (range[1] < 1) current = null;
  });
  return pieces.map((piece) => piece.map(rounded));
}

export function keptRing(ring, poly) {
  if (!poly || ring.every((point) => insideConvex(poly, point))) return ring;
  return clipRing(ring, poly);
}
