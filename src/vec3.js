export const add = (one, other) => [one[0] + other[0], one[1] + other[1], one[2] + other[2]];
export const sub = (one, other) => [one[0] - other[0], one[1] - other[1], one[2] - other[2]];
export const scale = (vector, by) => [vector[0] * by, vector[1] * by, vector[2] * by];
export const dot = (one, other) => one[0] * other[0] + one[1] * other[1] + one[2] * other[2];
export const cross = (one, other) => [one[1] * other[2] - one[2] * other[1], one[2] * other[0] - one[0] * other[2], one[0] * other[1] - one[1] * other[0]];
export const length = (vector) => Math.hypot(vector[0], vector[1], vector[2]);
export const mix = (from, to, share) => add(from, scale(sub(to, from), share));

export function unit(vector) {
  const size = length(vector);
  return size === 0 ? null : scale(vector, 1 / size);
}

export const angleBetween = (one, other) => Math.acos(Math.min(1, Math.max(-1, dot(one, other))));

export const across = (vector, axis) => unit(sub(vector, scale(axis, dot(vector, axis))));
