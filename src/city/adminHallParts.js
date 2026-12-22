// 規則見 docs/技術規範.md 第 9 節第 189 條：行政大樓、行政二館共用的零件工具。館內座標 u 往東、v 往南（原點是西北屋角），轉一個小角度後才是遊戲座標；一面牆用 s 沿牆、t 往外。
export const pair = (a, b) => Object.freeze([a, b]);
export const range = (count) => Array.from({ length: count }, (_, index) => index);
export const steps = (list) => list.slice(1).map((to, index) => [list[index], to]);
export const mix = (a, b, share) => a + (b - a) * share;
export const raised = ([low, high], by) => pair(low + by, high + by);
export const pickFrom = (tones, a, b) => tones[Math.floor((Math.abs(Math.sin(a * 12.9898 + b * 78.233) * 43758.5453) % 1) * tones.length)];

// 見第 189 條「近看才有的細部」：標了 fine 的面只在走近時由細節格建，遠看只剩牆、柱與整排玻璃。
export const fine = (quads) => quads.map((item) => ({ ...item, fine: true }));

export function placeOf({ origin: [x, z], tilt }) {
  const [cos, sin] = [Math.cos(tilt), Math.sin(tilt)];
  const at = (u, v) => Object.freeze([x + u * cos + v * sin, z - u * sin + v * cos]);
  return Object.freeze({
    tilt,
    at,
    point: ([u, y, v]) => { const [px, pz] = at(u, v); return [px, y, pz]; },
    turn: ([u, y, v]) => [u * cos + v * sin, y, v * cos - u * sin],
    ring: (points) => Object.freeze(points.map(([u, v]) => at(u, v))),
  });
}

const SIDES = Object.freeze({
  north: Object.freeze({ out: Object.freeze([0, 0, -1]), along: Object.freeze([1, 0, 0]), at: ([u, v], s, t) => [u + s, v - t] }),
  south: Object.freeze({ out: Object.freeze([0, 0, 1]), along: Object.freeze([1, 0, 0]), at: ([u, v], s, t) => [u + s, v + t] }),
  east: Object.freeze({ out: Object.freeze([1, 0, 0]), along: Object.freeze([0, 0, 1]), at: ([u, v], s, t) => [u + t, v + s] }),
  west: Object.freeze({ out: Object.freeze([-1, 0, 0]), along: Object.freeze([0, 0, 1]), at: ([u, v], s, t) => [u - t, v + s] }),
});
const scaled = (vector, by) => vector.map((value) => value * by);

export function quad(place, points, normal, color) {
  return { points: points.map(place.point), normal: place.turn(normal), color };
}

// 只畫看得到的面：pane 一片、ledge 正面＋上下、fin 正面＋兩側、block 五面。
export function faceOf(place, side, corner) {
  const { out, along, at } = SIDES[side];
  const p = (s, y, t) => { const [u, v] = at(corner, s, t); return [u, y, v]; };
  const pane = ([a, b], [y0, y1], t, color) => quad(place, [p(a, y0, t), p(b, y0, t), p(b, y1, t), p(a, y1, t)], out, color);
  const lid = ([a, b], y, [t0, t1], color, up) => quad(place, [p(a, y, t0), p(b, y, t0), p(b, y, t1), p(a, y, t1)], [0, up, 0], color);
  const cheek = (s, [y0, y1], [t0, t1], color, sign) => quad(place, [p(s, y0, t0), p(s, y0, t1), p(s, y1, t1), p(s, y1, t0)], scaled(along, sign), color);
  const ledge = (span, y, reach, color) => [pane(span, y, reach[1], color), lid(span, y[1], reach, color, 1), lid(span, y[0], reach, color, -1)];
  const fin = (span, y, reach, color) => [pane(span, y, reach[1], color), cheek(span[0], y, reach, color, -1), cheek(span[1], y, reach, color, 1)];
  const block = (span, y, reach, color) => [...ledge(span, y, reach, color), cheek(span[0], y, reach, color, -1), cheek(span[1], y, reach, color, 1)];
  return Object.freeze({ pane, lid, cheek, ledge, fin, block, p });
}

const shares = ([a, b], list) => steps(list).map(([from, to]) => pair(mix(a, b, from), mix(a, b, to)));

// 一扇窗：cols、rows 是分格的比例；tints 由下往上每排一組玻璃色；heavy 是較粗的直框（第幾條）。
export function windowQuads(face, span, y, { cols, rows, tints, depth, bar, frame, reveal, heavy = [], heavyBar = bar }, salt = 0) {
  const back = -depth;
  const front = back + 0.04;
  const far = shares(y, rows).map((row, r) => face.pane(span, row, back, tints[r][Math.floor(tints[r].length / 2)]));
  const glass = shares(y, rows).flatMap((row, r) => shares(span, cols).map((col, c) => face.pane(col, row, back + 0.015, pickFrom(tints[r], salt + c * 1.7, y[0] + r))));
  const uprights = cols.map((share, index) => {
    const half = (heavy.includes(index) ? heavyBar : bar) / 2;
    const s = mix(span[0] + half, span[1] - half, share);
    return face.pane([s - half, s + half], y, front, frame);
  });
  const rails = rows.map((share) => { const at = mix(y[0] + bar / 2, y[1] - bar / 2, share); return face.pane(span, [at - bar / 2, at + bar / 2], front, frame); });
  const reach = [back, 0];
  const hole = [face.lid(span, y[0], reach, reveal, 1), face.lid(span, y[1], reach, reveal, -1), face.cheek(span[0], y, reach, reveal, 1), face.cheek(span[1], y, reach, reveal, -1)];
  return [...far, ...fine([...glass, ...uprights, ...rails, ...hole])];
}

const gaps = ([a, b], holes) => {
  const sorted = [...holes].sort((m, n) => m[0] - n[0]);
  const from = [a, ...sorted.map(([, end]) => end)];
  const to = [...sorted.map(([start]) => start), b];
  return from.map((start, index) => pair(start, to[index])).filter(([start, end]) => end - start > 0.01);
};

// 開洞牆：rows 是由下往上的窗列 { y, holes }，洞以外的牆補滿。
export function wallQuads(face, span, [low, high], rows, color) {
  const sorted = [...rows].sort((m, n) => m.y[0] - n.y[0]);
  const bands = gaps([low, high], sorted.map(({ y }) => y)).map((y) => face.pane(span, y, 0, color));
  return [...bands, ...sorted.flatMap(({ y, holes }) => gaps(span, holes).map((part) => face.pane(part, y, 0, color)))];
}

export function postQuads(place, [u, v], [y0, y1], radius, sides, color, cap = color) {
  const at = (index) => { const angle = (index / sides) * Math.PI * 2; return [u + Math.cos(angle) * radius, v + Math.sin(angle) * radius]; };
  return range(sides).flatMap((index) => {
    const [[a, c], [b, d]] = [at(index), at(index + 1)];
    const mid = ((index + 0.5) / sides) * Math.PI * 2;
    return [quad(place, [[a, y0, c], [b, y0, d], [b, y1, d], [a, y1, c]], [Math.cos(mid), 0, Math.sin(mid)], color), quad(place, [[u, y1, v], [a, y1, c], [b, y1, d], [u, y1, v]], [0, 1, 0], cap)];
  });
}

export const boxQuads = (place, [u0, u1], y, [v0, v1], color) => {
  const face = faceOf(place, "south", [0, v0]);
  return [...face.block([u0, u1], y, [0, v1 - v0], color), faceOf(place, "north", [0, v0]).pane([u0, u1], y, 0, color)];
};

// 冷氣室外機：箱子加一片深色圓扇（六邊形兩片四邊形）。
export function coolerQuads(face, s, y, { size: [wide, high, deep], gap, fan, color, dark }) {
  const front = gap + deep + 0.01;
  const [cx, cy] = [s - wide * 0.14, y + high / 2];
  const spot = (step) => face.p(cx + Math.cos((step * Math.PI) / 3) * fan, cy + Math.sin((step * Math.PI) / 3) * fan, front);
  return { body: face.block([s - wide / 2, s + wide / 2], [y, y + high], [gap, gap + deep], color), fan: { spots: [[0, 1, 2, 3], [3, 4, 5, 0]].map((list) => list.map(spot)), dark } };
}
