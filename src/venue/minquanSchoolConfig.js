import { COS, SIN, slab, spot } from "../city/minquanFrame.js";

const freeze = (rows) => Object.freeze(rows.map((row) => Object.freeze(row)));

export const SCHOOL_BARE = freeze([slab(218, 350, -35, -9), slab(209, 262, 9, 17), slab(284, 330, 11, 17.5)]);

const planted = (kit, dim) => ([a, o, scale, squash = 1]) => Object.freeze({ at: spot(a, o), kit, scale, squash, dim, free: true, boxed: true });
const WIND = Object.freeze([0.05, 0.11, 0.08, 0.03]);
const windAt = (a) => { const push = WIND[Math.abs(Math.round(a)) % WIND.length]; return Object.freeze([-SIN * push, COS * push]); };
export const tieredTree = ([a, o, scale, squash = 1]) => Object.freeze({ at: spot(a, o), kit: "tiered", scale, squash, lean: windAt(a), dim: 0.82, free: true, boxed: true });
const CANOPY = [[229.6, -21.2, 1.25, 0.8], [243, -23.4, 0.72], [283, -18.6, 1.65, 0.8], [287.5, -19.2, 1.7, 0.8], [305, -21, 1], [171, -20.8, 1.1, 0.9]];
const TIERED = [[199.5, -13.5, 1.2], [242.5, 14.8, 1.1], [338, 16, 1.1]];
const SPREAD = [[293.8, -14.7, 1.55], [326, -19.2, 1.25], [345, -18.4, 1.1]];
const BANYAN = [[348, 17, 1.02], [355, 17.6, 1.08], [362, 17, 1.05]];
export const SCHOOL_SIDE_TREES = Object.freeze([...CANOPY.map(planted("canopy", 0.6)), ...TIERED.map(tieredTree), ...SPREAD.map(planted("spread", 0.85)), ...BANYAN.map(planted("banyan", 0.7))]);

const tier = (material, thick, height) => Object.freeze({ material, thick, height });
const wallKind = (tiers) => Object.freeze({ tiers: Object.freeze(tiers), radius: 0.4, stopEvery: 0.8 });
export const FAR_WALL_KINDS = Object.freeze({
  dormWall: wallKind([tier("cobbleWall", 0.5, 1.1), tier("concrete", 0.24, 1.1)]),
  yardStone: wallKind([tier("cobbleWall", 0.5, 1.4), tier("stainWall", 0.24, 0.85)]),
  yardPlaster: wallKind([tier("stainWall", 0.24, 1.9)]),
  paleBox: Object.freeze({ box: Object.freeze([1.35, 1.6, 0.95]), doors: 2, radius: 0.6, stopEvery: 0.6, body: "columnGrey", dark: "boxGrey", base: "concrete", plinth: 0.22, lid: Object.freeze([0.07, 0.06]), seam: 0.015, inset: 0.05, vents: Object.freeze({ count: 6, pitch: 0.055, slat: 0.02, share: 0.62, from: 0.24 }), handle: Object.freeze([0.035, 0.16, 0.03]), proud: 0.006 }),
});
const run = (kind, from, to) => ({ line: Object.freeze([spot(...from), spot(...to)]), kind });
const box = (a) => run("paleBox", [a - 0.7, -16.6], [a + 0.7, -16.6]);
const DORM_RUN = [[88, -17.7], [207, -17.7]];
export const FAR_WALLS = freeze([
  run("dormWall", ...DORM_RUN), run("dormWall", [207, -17.7], [207, -24]),
  run("yardStone", [228.5, -30], [228.5, -19.4]), run("yardStone", [228.5, -19.4], [276.8, -17.7]),
  run("yardPlaster", [280.6, -17.1], [372, -17.1]),
  box(195), box(196.7), box(198.6),
]);
export const FAR_BARS = Object.freeze({ line: Object.freeze(DORM_RUN.map(([a, o]) => spot(a, o))), foot: 2.2, height: 1.05, view: 120, color: 0x716c62, look: Object.freeze({ pitch: 0.14, wire: 0.42, far: Object.freeze([0.25, 0.6]), opacity: 0.95, roughness: 0.7, metalness: 0.2, diagonal: false, bars: true }) });
export const DORM_SHED = Object.freeze({ from: 172, to: 194.8, front: -26.4, back: -34, low: 7.4, high: 9.7, drop: 0.5, thick: 0.12, post: 0.09, posts: 6 });
export const YARD_STEPS = Object.freeze({ at: spot(278.7, -16.1), width: 3.4, count: 6, tread: 0.32, rise: 0.17, rail: 0.95, pipe: 0.05 });

export const GATE_DRIVES = freeze([
  { ring: Object.freeze([spot(263.5, 10.5), spot(277, 10.5), spot(274.4, 16.5), spot(266.2, 16.5)]) },
  { ring: Object.freeze([spot(266.2, 16.5), spot(274.4, 16.5), spot(274.3, 31), spot(266.4, 31)]) },
]);
export const GATE_KERB_GAP = Object.freeze({ ring: slab(264, 276.5, 11, 13) });

const around = (a, o, half) => { const [x, z] = spot(a, o); return Object.freeze([x - half, z - half, x + half, z + half]); };
export const JUNCTION_PAINT_SKIP = Object.freeze([around(222, -1.5, 10.5), around(271.5, 6, 11), around(271.5, 24, 9), around(387, 0, 10.5)]);
