import { hash } from "../planMath.js";
import { DRESS } from "./dressConfig.js";
import { panesOf } from "./windowPanes.js";

const wide = ([a, b]) => b - a;
const mid = ([a, b]) => (a + b) / 2;
const pick = (list, seed, salt) => list[Math.floor(hash(seed, salt) * list.length)];
export const nearest = (sizes, size) => Object.entries(sizes).reduce((best, entry) => (Math.abs(Math.log(entry[1] / size)) < Math.abs(Math.log(best[1] / size)) ? entry : best))[0];

export const frameFrom = ({ origin, along, out, base = 0 }, length) => Object.freeze({
  length,
  yaw: Math.atan2(out[0], out[1]),
  at: (s, y, t = 0) => [origin[0] + along[0] * s + out[0] * t, base + y, origin[1] + along[1] * s + out[1] * t],
});

export function wallFrame(from, to) {
  const length = Math.hypot(to[0] - from[0], to[1] - from[1]);
  const [ax, az] = [(to[0] - from[0]) / length, (to[1] - from[1]) / length];
  return frameFrom({ origin: from, along: [ax, az], out: [-az, ax] }, length);
}

const WINDOW_WIDE = Object.freeze({ ...DRESS.windows, ...DRESS.darkWindows });

function windowSpot(frame, { s, y, part, t = 0, deep = 1 }) {
  const name = part ?? nearest(DRESS.windows, wide(s));
  return { part: name, at: frame.at(mid(s), y[0], t), yaw: frame.yaw, size: [wide(s) / WINDOW_WIDE[name], wide(y) / DRESS.windowHigh, deep] };
}

function cageSpot(frame, { s, y, part, tint, deep = 1 }) {
  return { part, tint, at: frame.at(mid(s), y[0]), yaw: frame.yaw, size: [wide(s) / DRESS.cages[part], wide(y) / DRESS.cageHigh, deep] };
}

const hoodSpot = (frame, { s, y, tint, deep = 1 }) => {
  const name = nearest(DRESS.hoods, wide(s));
  return { part: name, tint, at: frame.at(mid(s), y), yaw: frame.yaw, size: [wide(s) / DRESS.hoods[name], 1, deep] };
};

const looseSpot = (frame, { part, s, y, t = 0, turn = 0, size = [1, 1, 1], tint }) => ({ part, tint, at: frame.at(s, y, t), yaw: frame.yaw + turn, size });

function runMark(frame, { s, top, high, strength, seed, layer = 0 }) {
  const share = Math.min(1, wide(s) / DRESS.run.span);
  const from = hash(seed, 11) * (1 - share);
  return { cell: pick(DRESS.run.cells, seed, 12), crop: [from, from + share], turned: hash(seed, 13) < 0.5, at: frame.at(mid(s), top - high), yaw: frame.yaw, wide: wide(s), high, strength, layer };
}

const shadeMark = (frame, cell, s, y, strength, layer = 1) => ({ cell, at: frame.at(mid(s), y[0]), yaw: frame.yaw, wide: wide(s), high: wide(y), strength, layer });

function windowMarks(frame, { s, y }, seed) {
  const { sill, head } = DRESS.marks;
  const grow = [s[0] - 0.08, s[1] + 0.08];
  return [
    runMark(frame, { s: grow, top: y[0] - 0.04, high: sill.high[0] + hash(seed, 3) * wide(sill.high), strength: sill.strength[0] + hash(seed, 4) * wide(sill.strength), seed }),
    ...[s[0] + 0.03, s[1] - 0.03].map((at, side) => ({ cell: pick(["drip", "dripB"], seed + side, 5), at: frame.at(at, y[0] - 0.95), yaw: frame.yaw, wide: 0.3, high: 0.95, strength: hash(seed + side, 6) * sill.drip, layer: 2 })),
    shadeMark(frame, "edge", grow, [y[0] - head, y[0] - 0.02], 0.5),
  ];
}

function boxMarks(frame, s, y, seed, { blob, drip = 0 }) {
  const [grown, tall] = [wide(s) * 0.42, wide(y) * 0.42];
  const shade = shadeMark(frame, "blob", [s[0] - grown, s[1] + grown], [y[0] - tall - 0.12, y[1] + tall * 0.5], blob, 3);
  const run = runMark(frame, { s: [s[0] - 0.05, s[1] + 0.05], top: y[0] + 0.05, high: 0.7 + hash(seed, 7) * 0.9, strength: 0.75, seed, layer: 2 });
  const tail = { cell: "rust", at: frame.at(s[1] - 0.12, y[0] - 1.1), yaw: frame.yaw, wide: 0.22, high: 1.1, strength: drip * hash(seed, 8), layer: 4 };
  return [shade, run, ...(drip > 0 ? [tail] : [])];
}

function longRun(frame, [from, to], { top, high, strength }, seed) {
  const count = Math.max(1, Math.round((to - from) / DRESS.run.span));
  const step = (to - from) / count;
  return Array.from({ length: count }, (_, index) => runMark(frame, { s: [from + step * index, from + step * (index + 1)], top, high, strength, seed: seed + index * 7, layer: 0 }));
}

const signFilm = (frame, { s, y, t, strength = DRESS.film.strength }, seed) => longRun(frame, s, { top: y[1], high: wide(y), strength }, seed).map((mark) => ({ ...mark, proud: t + DRESS.film.out }));

function footRun(frame, [from, to], { y, high, strength }, seed) {
  const count = Math.max(1, Math.round((to - from) / DRESS.foot.span));
  const step = (to - from) / count;
  return Array.from({ length: count }, (_, index) => ({ cell: pick(DRESS.foot.cells, seed + index, 21), at: frame.at(from + step * (index + 0.5), y), yaw: frame.yaw, wide: step, high, strength, turned: hash(seed + index, 22) < 0.5, layer: 0 }));
}

export function dressFrame(frame, { windows = [], cages = [], hoods = [], coolers = [], loose = [], runs = [], feet = [], shades = [], films = [], glazing = [], seed = 1 }) {
  const size = (part) => DRESS.coolers[part];
  const units = coolers.map(({ part = "acA", s, y, t = 0, tint }) => ({ part, t, tint, s: [s, s + size(part)[0]], y: [y, y + size(part)[1]] }));
  return Object.freeze({
    spots: [
      ...windows.map((item) => windowSpot(frame, item)),
      ...cages.map((item) => cageSpot(frame, item)),
      ...hoods.map((item) => hoodSpot(frame, item)),
      ...units.map(({ part, s, y, t, tint }) => looseSpot(frame, { part, t, tint, s: mid(s), y: y[0] })),
      ...loose.map((item) => looseSpot(frame, item)),
    ],
    panes: [
      ...windows.flatMap((item, index) => panesOf(frame, { ...item, part: item.part ?? nearest(DRESS.windows, wide(item.s)) }, seed * 53 + index * 29)),
      ...glazing.flatMap((item, index) => panesOf(frame, item, seed * 59 + index * 31)),
    ],
    marks: [
      ...runs.flatMap(({ s = [0, frame.length], ...run }, index) => longRun(frame, s, run, seed * 31 + index * 101)),
      ...feet.flatMap(({ s = [0, frame.length], ...foot }, index) => footRun(frame, s, foot, seed * 37 + index * 103)),
      ...windows.flatMap((item, index) => windowMarks(frame, item, seed * 41 + index * 13)),
      ...hoods.map(({ s, y }) => shadeMark(frame, "edge", s, [y - 0.7, y + 0.3], 0.75, 2)),
      ...cages.flatMap(({ s, y }, index) => boxMarks(frame, s, y, seed * 43 + index * 17, { blob: 0.6, drip: 0.8 })),
      ...units.filter(({ t }) => t === 0).flatMap(({ s, y }, index) => boxMarks(frame, s, y, seed * 47 + index * 19, { blob: 0.85, drip: 0.9 })),
      ...films.flatMap((item, index) => signFilm(frame, item, seed * 61 + index * 23)),
      ...shades.map(({ cell = "edge", s, y, strength, layer = 1, proud }) => ({ ...shadeMark(frame, cell, s, y, strength, layer), proud })),
    ],
  });
}

export const dressWall = ([from, to], spec) => dressFrame(wallFrame(from, to), spec);
