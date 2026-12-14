const span = (from, to) => Math.hypot(to[0] - from[0], to[1] - from[1]);

export const NO_WIDTH = Object.freeze([0, 0, 0]);

export function acrossOf([a, b, c, d]) {
  const lengthwise = span(a, b) > span(b, c);
  const partners = lengthwise ? [d, c, b, a] : [b, a, d, c];
  const sides = lengthwise ? [1, 1, -1, -1] : [1, -1, -1, 1];
  return [a, b, c, d].map((point, index) => [partners[index][0] - point[0], partners[index][1] - point[1], sides[index]]);
}
