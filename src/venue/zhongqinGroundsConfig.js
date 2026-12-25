const at = (x, z) => Object.freeze([x, z]);
const list = (...items) => Object.freeze(items.map((item) => Object.freeze(item)));
const LEAF = 0x35521f;
const tree = (x, z, kit, scale, squash, dim) => ({ free: true, at: at(x, z), kit, scale, squash, dim });

const conifer = (x, z, high, planted = {}) => [[1, 0.68, 0.3, "araucaria", 15], [0.8, 0.5, 0.25, "juniper", 5]].map(([share, squash, dim, kit, tall], index) => ({ ...tree(x + index * 0.08, z + index * 0.06, kit, (high * share) / tall, squash, dim), ...planted }));
const CONIFERS = [[-264.4, 127.4, 20.9], [-264.6, 134.9, 14.6], [-264.2, 153.2, 17.6, { boxed: true }], [-264.4, 157, 13.4], [-264.6, 160.7, 15]].flatMap((spot) => conifer(...spot));
const WEST_ROW = [
  tree(-261.6, 168.4, "round", 1.05, 0.62, 0.7), tree(-261.4, 172.0, "round", 0.9, 0.62, 0.75),
  tree(-260.6, 175.8, "canopy", 1.95, 1.0, 0.55), tree(-260.6, 180.6, "canopy", 2.0, 1.0, 0.52), tree(-260.8, 187.1, "round", 2.05, 1.0, 0.55),
  tree(-260.5, 202.5, "round", 2.0, 1.0, 0.6),
];
const RAIN_SPOTS = [[-225.9, 228.6, 10.4, 14.5, 3.9], [-208.2, 226.7, 10.7, 12.6, 3.9], [-198.8, 220.6, 11.2, 14.2, 4.6], [-181.6, 224.8, 12, 16, 4.2]];
const RAIN_TREES = RAIN_SPOTS.map(([x, z, high, wide]) => tree(x, z, "round", (high * 0.93) / 6.7, ((wide * 0.88) / 7.1) * (6.7 / (high * 0.93)), 0.85));
const FRONT_TREES = [tree(-250.6, 215.6, "round", 2.1, 1.1, 0.5), tree(-242, 215.2, "round", 1.7, 1, 0.75)];
const COURT_TREES = [tree(-214.4, 157.2, "banyan", 1.2, 0.72, 0.7), tree(-238, 145, "banyan", 1.4, 1, 0.72), tree(-189.8, 172.4, "banyan", 1.45, 0.95, 0.66)];
const RING_TREE = at(-183.3, 156.5);

const hedge = (width, height, ...lines) => Object.freeze({ box: Object.freeze({ width, height }), tint: LEAF, lines: Object.freeze(lines) });

export const CROWN = Object.freeze({
  density: 26, size: Object.freeze([0.95, 1.7]), depth: Object.freeze([0.9, 1.03]), lowBias: 0.95, flat: 0.85, lump: 0.045, bump: 0.05, turn: 1.1, sag: 0.5,
  underEvery: 5, underShade: 0.6, tint: 0x86a163, shades: Object.freeze([0.62, 1.15]), jitter: 0.45,
  core: Object.freeze({ sides: 20, tiers: 5, shrink: 0.84, color: 0x34491d, leafMeters: 1.3 }),
});

export const ZQ_GROUNDS = Object.freeze({
  view: 130,
  crownView: 66,
  crowns: list(...RAIN_SPOTS.map(([x, z, high, wide, base]) => ({ at: at(x, z), y: Object.freeze([base, high]), radius: wide / 2 }))),
  trees: list(...CONIFERS, ...WEST_ROW, ...RAIN_TREES, ...FRONT_TREES, ...COURT_TREES, tree(...RING_TREE, "banyan", 1.9, 1, 0.62)),
  hedges: list(
    hedge(0.8, 0.7, [at(-259.0, 169.2), at(-259.0, 188.6)]),
    hedge(1.0, 0.85, [at(-192.4, 168), at(-192.4, 182.4)]),
    hedge(1.4, 0.9, [at(-238, 213.6), at(-229, 213.4)], [at(-219, 213.2), at(-210.4, 213)]),
  ),
  ringBed: Object.freeze({ centre: RING_TREE, radius: 3.7, height: 0.45, width: 0.4, sides: 28 }),
  treeSkip: list(...[[-241, 211.5], [-236, 212.5], [-228, 213.5], [-237, 224.5], [-236, 236], [-229, 230], [-221, 225], [-220, 236], [-214, 230]].map((spot) => ({ at: Object.freeze(spot), radius: 0.4 }))),
  lane: Object.freeze({
    start: at(-265.8, 17.9), next: at(-265.7, 20.2), laneWidth: 4.4,
    line: Object.freeze([at(-265.8, 17.9), at(-265.7, 20.2), at(-264.4, 112.3), at(-265.8, 120), at(-265.8, 168), at(-265.2, 190), at(-264.4, 204), at(-261.5, 218.9), at(-260.7, 226), at(-259.3, 231.4)]),
  }),
  lawns: list(
    { name: "忠勤廣場草島西", ring: Object.freeze([at(-213, 225.2), at(-208.6, 223.4), at(-203.6, 224.6), at(-202.8, 226.6), at(-207, 228.6), at(-212, 227.8)]) },
    { name: "忠勤廣場草島中", ring: Object.freeze([at(-204, 219.8), at(-198.6, 218.6), at(-191.4, 219.4), at(-190.2, 222.2), at(-194.6, 225), at(-201.4, 224.6)]) },
    { name: "忠勤北側車道邊草地", ring: Object.freeze([at(-205.2, 151.0), at(-203.2, 150.6), at(-199.8, 152.0), at(-196.2, 154.6), at(-194, 157.2), at(-205.2, 157.2)]) },
  ),
});
