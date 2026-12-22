// 規則見 docs/技術規範.md 第 9 節第 196 條（第一招待所、逢甲智慧創新港共用的小工具：直接用世界座標的方塊與四邊形，零件種類 world）。
const SIDES = Object.freeze({
  north: Object.freeze({ normal: Object.freeze([0, 0, -1]), at: (line, s, t) => [s, line - t] }),
  south: Object.freeze({ normal: Object.freeze([0, 0, 1]), at: (line, s, t) => [s, line + t] }),
  west: Object.freeze({ normal: Object.freeze([-1, 0, 0]), at: (line, s, t) => [line - t, s] }),
  east: Object.freeze({ normal: Object.freeze([1, 0, 0]), at: (line, s, t) => [line + t, s] }),
});

const ordered = (a, b) => Object.freeze([Math.min(a, b), Math.max(a, b)]);
export const rangeOf = (count) => Array.from({ length: count }, (_, index) => index);
export const box = (x, y, z, color) => ({ x, y, z, color });

// 一面牆：s 沿牆（x 或 z 的世界座標）、t 往外。
export function faceOf(side, line) {
  const { normal, at } = SIDES[side];
  const point = (s, y, t) => {
    const [x, z] = at(line, s, t);
    return [x, y, z];
  };
  const slab = ([s0, s1], y, [t0, t1], color) => {
    const [a, b] = [at(line, s0, t0), at(line, s1, t1)];
    return box(ordered(a[0], b[0]), y, ordered(a[1], b[1]), color);
  };
  const pane = ([s0, s1], [y0, y1], t, color) => ({ points: [point(s0, y0, t), point(s1, y0, t), point(s1, y1, t), point(s0, y1, t)], normal, color });
  return Object.freeze({ point, slab, pane, normal });
}

// 窗：外框凸出、玻璃平貼、直橫框條；sill 有設就加一道外凸窗台與窗頂。
export function windowOf(face, span, y, { cols, rows = [], bar = 0.07, out = 0.05, glass, frame, sill = null }) {
  const [s0, s1] = span;
  const uprights = rangeOf(cols + 1).map((index) => s0 + ((s1 - s0) * index) / cols);
  const levels = [y[0], ...rows.map((share) => y[0] + (y[1] - y[0]) * share), y[1]];
  const trims = sill ? [[y[0] - sill.thick, y[0]], [y[1], y[1] + sill.thick]].map((band) => face.slab([s0 - sill.wide, s1 + sill.wide], band, [0, sill.out], sill.color)) : [];
  return {
    boxes: trims,
    quads: [
      face.pane(span, y, out, glass),
      ...uprights.map((s) => face.pane([s - bar / 2, s + bar / 2], y, out + 0.02, frame)),
      ...levels.map((level) => face.pane(span, [level - bar / 2, level + bar / 2], out + 0.02, frame)),
    ],
  };
}

const minus = (a, b) => a.map((value, axis) => value - b[axis]);
const cross = (a, b) => [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]];

export function slopeQuad(points, color) {
  const raw = cross(minus(points[1], points[0]), minus(points[2], points[0]));
  const size = Math.hypot(...raw) * (raw[1] < 0 ? -1 : 1);
  return { points, normal: raw.map((value) => value / size), color };
}

// 四坡頂：屋脊沿長邊（x 方向），兩端各收進 run。
export function hipRoof({ x: [x0, x1], z: [z0, z1], eave, ridge, over, run, fascia }, { tile, edge, soffit }) {
  const [a, b, c, d] = [x0 - over, x1 + over, z0 - over, z1 + over];
  const mid = (c + d) / 2;
  const [r0, r1] = [a + run, b - run];
  const at = (x, y, z) => [x, y, z];
  const [nw, ne, se, sw] = [at(a, eave, c), at(b, eave, c), at(b, eave, d), at(a, eave, d)];
  const [west, east] = [at(r0, ridge, mid), at(r1, ridge, mid)];
  return {
    boxes: [
      box([a, b], [eave - fascia, eave], [c, c + 0.05], edge), box([a, b], [eave - fascia, eave], [d - 0.05, d], edge),
      box([a, a + 0.05], [eave - fascia, eave], [c, d], edge), box([b - 0.05, b], [eave - fascia, eave], [c, d], edge),
      box([r0 - 0.1, r1 + 0.1], [ridge - 0.02, ridge + 0.1], [mid - 0.12, mid + 0.12], tile),
    ],
    quads: [
      slopeQuad([nw, ne, east, west], tile), slopeQuad([sw, se, east, west], tile), slopeQuad([nw, sw, west, west], tile), slopeQuad([ne, se, east, east], tile),
      { points: [at(a, eave - fascia, c), at(b, eave - fascia, c), at(b, eave - fascia, d), at(a, eave - fascia, d)], normal: [0, -1, 0], color: soffit },
    ],
  };
}

export function worldModel(near, parts, extra = {}) {
  const gather = (key) => Object.freeze(parts.flatMap((part) => part[key] ?? []));
  return Object.freeze({ kind: "world", near: Object.freeze(near), span: Object.freeze([0, 0]), fixed: true, boxes: gather("boxes"), quads: gather("quads"), ...extra });
}
