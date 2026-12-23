export const clamp = (value, low, high) => Math.max(low, Math.min(high, value));
export const mix = (from, to, share) => from + (to - from) * share;
export const passesBy = (points, { x, z }, within) => points.some(([px, pz]) => Math.hypot(px - x, pz - z) < within);
export const lengthOf = (line) => line.slice(1).reduce((sum, [x, z], index) => sum + Math.hypot(x - line[index][0], z - line[index][1]), 0);

export const seeded = (seed) => {
  let state = seed >>> 0;
  return () => {
    state = (state + 0x6d2b79f5) >>> 0;
    let value = Math.imul(state ^ (state >>> 15), 1 | state);
    value = (value + Math.imul(value ^ (value >>> 7), 61 | value)) ^ value;
    return ((value ^ (value >>> 14)) >>> 0) / 4294967296;
  };
};

export const yawTo = (dx, dz) => Math.atan2(-dz, dx);
export const rightOf = ([dx, dz]) => [-dz, dx];

export function resampled(line, step) {
  const total = lengthOf(line);
  const count = Math.max(1, Math.round(total / step));
  const points = [];
  let at = 0;
  let gone = 0;
  for (let index = 0; index <= count; index += 1) {
    const wanted = (total * index) / count;
    let span = Math.hypot(line[at + 1][0] - line[at][0], line[at + 1][1] - line[at][1]);
    while (at < line.length - 2 && gone + span < wanted) {
      gone += span;
      at += 1;
      span = Math.hypot(line[at + 1][0] - line[at][0], line[at + 1][1] - line[at][1]);
    }
    const share = span === 0 ? 0 : clamp((wanted - gone) / span, 0, 1);
    points.push([mix(line[at][0], line[at + 1][0], share), mix(line[at][1], line[at + 1][1], share)]);
  }
  return points;
}

export function directions(points) {
  return points.map((_, index) => {
    const [a, b] = [points[Math.max(0, index - 1)], points[Math.min(points.length - 1, index + 1)]];
    const length = Math.hypot(b[0] - a[0], b[1] - a[1]) || 1;
    return [(b[0] - a[0]) / length, (b[1] - a[1]) / length];
  });
}

export function sliced(line, from, to) {
  const cut = [];
  let gone = 0;
  line.slice(1).forEach((point, index) => {
    const before = line[index];
    const span = Math.hypot(point[0] - before[0], point[1] - before[1]);
    if (span === 0) return;
    const at = (metres) => [mix(before[0], point[0], (metres - gone) / span), mix(before[1], point[1], (metres - gone) / span)];
    if (cut.length === 0 && gone + span > from) cut.push(at(Math.max(from, gone)));
    if (cut.length > 0 && gone < to) cut.push(gone + span <= to ? point : at(to));
    gone += span;
  });
  return cut;
}

export function turnCurve(from, fromDir, to, toDir, { bend, step, uTurn }) {
  const span = Math.hypot(to[0] - from[0], to[1] - from[1]);
  const back = fromDir[0] * toDir[0] + fromDir[1] * toDir[1] < -0.7;
  const pull = back ? Math.max(uTurn, span * bend) : span * bend * 0.75;
  const [b, c] = [[from[0] + fromDir[0] * pull, from[1] + fromDir[1] * pull], [to[0] - toDir[0] * pull, to[1] - toDir[1] * pull]];
  const count = Math.max(6, Math.ceil(span));
  const raw = Array.from({ length: count + 1 }, (_, index) => {
    const t = index / count;
    const u = 1 - t;
    return [0, 1].map((axis) => u * u * u * from[axis] + 3 * u * u * t * b[axis] + 3 * u * t * t * c[axis] + t * t * t * to[axis]);
  });
  return resampled(raw, step);
}
