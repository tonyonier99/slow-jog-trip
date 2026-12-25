import { QUALITY } from "../quality.js";

const f = Object.freeze;
const span = (from, to) => f([from, to]);
const list = (...items) => f(items);

const NEAR = f([0, 1.6]);
const FAR = f([1.9, 30.6]);
const FLOOR = 3.35;
const BAND = span(9.2, 10.4);
const FIRST = span(11.3, 13);
const levels = (first, count) => f(Array.from({ length: count }, (_, index) => span(first[0] + index * FLOOR, first[1] + index * FLOOR)));

export const EIGHTH_FACADE = f({
  near: NEAR, far: FAR, top: 28.6, tile: "laneTile",
  deck: 8.2, corner: 3.47,
  band: f({ z: span(13.4, 30.6), y: BAND, out: 0.32, rib: 0.32, line: 0.035, cap: f({ high: 0.1, out: 0.42 }) }),
  upper: f({ z: span(13.4, 30.6), y: span(BAND[0], 28.6), rows: levels(FIRST, 5) }),
  side: f({ z: span(1.6, 13.4), low: 7.3, rows: levels(FIRST, 5), lower: f([span(4.75, 6.3)]) }),
  groups: list(
    f({ z: span(19, 22.2), slats: list("lanePale", "laneSlat", "laneSlat", "lanePale") }),
    f({ z: span(13.7, 16.7), slats: list("lanePale", "laneSlat", "laneSlat", "laneSlat") }),
    f({ z: span(25.2, 28.4), slats: list("laneSlat", "laneSlat", "lanePale", "lanePale") }),
    f({ z: span(8.7, 9.7), slats: list("laneSlat"), side: true }),
    f({ z: span(2.4, 5.2), slats: list("laneSlat", "laneSlat", "laneSlat"), side: true }),
  ),
  window: f({ deep: 0.24, gap: 0.05, rim: 0.05 }),
  arch: f({ z: span(15.7, 24.4), spring: 7.2, crown: 8.9, power: 2.7, steps: QUALITY.id === "low" ? 8 : 20, deep: 0.95 }),
  heads: list(f({ z: span(13.4, 15.7), y: 7.3 }), f({ z: span(24.4, 30.6), y: 7.3 })),
  hall: f({ z: span(8.2, 30.6), back: 6.8, ceiling: 9 }),
  piers: list(f({ z: span(8.6, 9.7), top: 7.4 }), f({ z: span(14.4, 15.7), top: 7.4 }), f({ z: span(24.4, 26.2), top: 7.4 }), f({ z: span(28.9, 30.6), top: 7.4 })),
  pier: f({ deep: 1.15, foot: 1, proud: 0.12, notch: 0.22, seam: 4, joint: 0.014, lamp: f({ size: list(0.12, 0.42, 0.26), ys: list(2.75, 3.2) }), tap: f({ size: list(0.12, 0.09, 0.5), y: 0.76 }) }),
  gate: f({ z: span(17.5, 19.9), high: 3.75, deep: 0.3, bar: 0.035, every: 0.16, bars: span(1.9, 2.9), sill: 1.75 }),
  shop: f({ z: span(26.4, 28.6), y: span(0.1, 2.9) }),
  lamp: f({ z: 20, x: 3.6, radius: 0.32, high: 0.16 }),
  floor: 0.12,
});

const WALL = 4.7;
export const EIGHTH_GALLERY = f({
  wall: WALL, soffit: 4.05, z: span(30.6, 65.96),
  windows: f([[31.9, 33.3, 2.1], [34.9, 36.5], [40.8, 42.5], [43.3, 44.9], [45.9, 47.5], [49.6, 51.2], [53, 54.6], [56.4, 58], [59.8, 61.4], [63, 64.6]].map((item) => f(item))),
  y: span(0.95, 3.2),
  blind: 0.45,
  door: f({ z: span(37.2, 39.2), high: 2.5, rim: 0.08 }),
  awning: f({ z: span(36.8, 39.6), y: span(2.62, 3.45), out: 1.05, inset: 0.5 }),
  lights: f({ every: 3.4, long: 1.5, wide: 0.14, x: 3.6, from: 32.5 }),
  cap: f({ y: span(6.12, 6.3), x: span(1.05, 3.5) }),
});
