import { coastPoint } from "./coastLine.js";
import { sixthPoint } from "./sixthStreetConfig.js";

const f = Object.freeze;
const list = (...items) => f(items);
const span = (from, to) => f([from, to]);

export const FENCE_WEAR = f({
  columns: 8, rows: list(0, 0.09, 0.2, 0.42, 0.7, 0.9, 1), proud: 0.012, salt: 274,
  bleach: f({ scale: list(3.4, 0.9), from: 0.42, to: 0.72, tint: list(1.8, 1.42, 1.5) }),
  streak: f({ every: 0.42, share: 0.34, dark: 0.62 }),
  rust: f({ low: 0.05, high: 0.55, scale: 0.8, tint: list(0.95, 0.44, 0.27) }),
});

export const STONE_HEAD = f({ half: list(0.74, 0.7, 0.62), across: 16, up: 11, rough: 0.035, flat: 0.62, brow: f({ y: 0.34, high: 0.16, out: 0.13 }), nose: f({ wide: 0.17, y: span(-0.32, 0.34), out: 0.17 }), socket: f({ x: 0.4, y: 0.06, reach: 0.27, deep: 0.12 }), chin: f({ y: -0.62, high: 0.2, out: 0.1 }), shade: 3.2, gain: 1.5 });

export const P60_GRATES = f({ spots: list(list(175.6, 5.72), list(176.7, 5.72)), size: list(0.92, 0.5), bars: 9, bar: 0.035, rim: 0.05, lift: 0.055 });
export const P60_PATCHES = f([[176.4, 7.0], [167, 7.0], [179.6, 7.0]].map(([s, o]) => { const [x, z] = coastPoint(s, o); return f({ x, z, yaw: 0.824 }); }));

export const BLOCK_STAIN = f({
  line: list(sixthPoint(48, 11.6), sixthPoint(12.4, 11.6)),
  look: f({ every: 0.5, front: 0.106, thick: 0.008, tones: list(0x34322e, 0x4f4c46), cap: f({ y: 1.95, high: span(0.1, 0.5) }), streak: f({ share: 0.9, width: span(0.05, 0.3), drop: span(0.4, 1.6) }) }),
});
