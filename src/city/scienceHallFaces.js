// 見 docs/技術規範.md 第 9 節第 183 條「第二輪」：把每一面的（沿牆、高度、離牆）換成遊戲座標的四邊形，以及窗帶立面。
import { SCIENCE_BAND as B, SCIENCE_COLORS as C, SCIENCE_LEVELS as L } from "./scienceHallConfig.js";

export const range = (count) => Array.from({ length: count }, (_, index) => index);
export const pair = (a, b) => [a, b];

export function faceOf([a, b]) {
  const length = Math.hypot(b[0] - a[0], b[1] - a[1]);
  const along = [(b[0] - a[0]) / length, (b[1] - a[1]) / length];
  return Object.freeze({ origin: a, along, out: [-along[1], along[0]], length });
}

export const pointOn = ({ origin, along, out }, s, t) => [origin[0] + along[0] * s + out[0] * t, origin[1] + along[1] * s + out[1] * t];

export function quad(face, corners, [ns, ny, nt], color) {
  const size = Math.hypot(ns, ny, nt);
  const points = corners.map(([s, y, t]) => {
    const [x, z] = pointOn(face, s, t);
    return [x, y, z];
  });
  const { along, out } = face;
  return { points, normal: [(along[0] * ns + out[0] * nt) / size, ny / size, (along[1] * ns + out[1] * nt) / size], color };
}

const SIDES = Object.freeze({
  f: ([s0, s1], [y0, y1], [, t1]) => [[[s0, y0, t1], [s1, y0, t1], [s1, y1, t1], [s0, y1, t1]], [0, 0, 1]],
  l: ([s0], [y0, y1], [t0, t1]) => [[[s0, y0, t0], [s0, y0, t1], [s0, y1, t1], [s0, y1, t0]], [-1, 0, 0]],
  r: ([, s1], [y0, y1], [t0, t1]) => [[[s1, y0, t0], [s1, y0, t1], [s1, y1, t1], [s1, y1, t0]], [1, 0, 0]],
  u: ([s0, s1], [, y1], [t0, t1]) => [[[s0, y1, t0], [s1, y1, t0], [s1, y1, t1], [s0, y1, t1]], [0, 1, 0]],
  d: ([s0, s1], [y0], [t0, t1]) => [[[s0, y0, t0], [s1, y0, t0], [s1, y0, t1], [s0, y0, t1]], [0, -1, 0]],
});

export const block = (face, s, y, t, color, sides = "flrud") => [...sides].map((side) => quad(face, ...SIDES[side](s, y, t), color));

const glassTone = (seed) => C.glass[(seed * 7 + Math.floor(seed / 3)) % C.glass.length];

export function pane(face, [s0, s1], [y0, y1], t, panes, seed) {
  const { width, out, transom } = B.frame;
  const step = (s1 - s0) / panes;
  const bar = y0 + (y1 - y0) * transom;
  const front = (s, y, color, lift = 0) => block(face, s, y, [t, t + lift], color, "f");
  return [
    ...range(panes).flatMap((index) => front([s0 + step * index, s0 + step * (index + 1)], [y0, bar], glassTone(seed + index))),
    ...front([s0, s1], [bar, y1], C.glass[0]),
    ...front([s0, s1], [bar - width / 2, bar + width / 2], C.frame, out),
    ...range(panes - 1).flatMap((index) => front([s0 + step * (index + 1) - width / 2, s0 + step * (index + 1) + width / 2], [y0, y1], C.frame, out)),
  ];
}

export function coolerBox(face, s, y, t, { size: [width, height, depth], fan }) {
  const mid = [s + width / 2, y + height / 2];
  return [
    ...block(face, [s, s + width], [y, y + height], [t, t + depth], C.unit, "flru"),
    ...block(face, [mid[0] - fan / 2, mid[0] + fan / 2], [mid[1] - fan / 2, mid[1] + fan / 2], [t, t + depth + 0.02], C.unitFan, "f"),
  ];
}

function storeyStrips(face, span, color, crown) {
  const strip = (y, out, tone, sides) => block(face, span, y, [0, out], tone, sides);
  const last = L.heads.length - 1;
  return [
    ...strip([L.base, L.firstSill], B.wall, color, "fud"),
    ...L.heads.flatMap((head, index) => [
      ...strip([head, head + L.ledge], B.ledge, C.white, "fud"),
      ...strip([head + L.ledge, head + L.ledge + L.band], B.maroon, C.maroon, "f"),
      ...strip([head + L.ledge + L.band, index === last ? L.roof - L.coping : head + L.sill], B.wall, index === last ? crown : color, "fud"),
    ]),
    ...strip([L.roof - L.coping, L.roof + 0.02], B.ledge, C.coping, "fud"),
    ...strip([0, L.baseHead], B.glass, C.glass[0], "f"),
    ...strip([L.baseHead, L.base], B.maroon, C.maroon, "f"),
  ];
}

const windowRows = () => [L.firstSill, ...L.heads.slice(0, -1).map((head) => head + L.sill)].map((low, index) => [low, L.heads[index]]);

function bayWindows(face, [s0, s1], bay, panes) {
  return windowRows().flatMap((rows, storey) => pane(face, [s0, s1], rows, B.glass, panes, bay * 5 + storey * 3));
}

function bayUnits(face, s0, bay) {
  const { every } = B.unit;
  return windowRows().flatMap(([low, high], storey) => {
    const pick = (bay * 5 + storey * 7) % (every * 2);
    if (pick === 0) return coolerBox(face, s0 + 0.2, low - 0.75, B.wall, B.unit);
    return pick === 3 ? coolerBox(face, s0 + 0.1, high - 0.6, B.glass, { ...B.unit, fan: 0.3 }) : [];
  });
}

export function bandFace(face, { ribs: [from, to], bays, panes, units = false, crown = C.white }, color = C.white) {
  const step = (to - from) / bays;
  const { width, out, above } = B.rib;
  const rib = (s) => block(face, [s - width / 2, s + width / 2], [0, L.roof + above], [0, out], C.rib, "flru");
  return [
    ...storeyStrips(face, [0, face.length], color, crown),
    ...range(bays + 1).flatMap((index) => rib(from + step * index)),
    ...range(bays).flatMap((bay) => bayWindows(face, [from + step * bay + width / 2, from + step * (bay + 1) - width / 2], bay, panes)),
    ...(units ? range(bays).flatMap((bay) => bayUnits(face, from + step * bay + width / 2, bay)) : []),
  ];
}
