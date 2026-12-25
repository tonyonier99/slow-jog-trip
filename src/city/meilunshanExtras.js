import { QUALITY } from "../quality.js";

const HIGH = QUALITY.id === "high";
const point = (x, z) => Object.freeze([x, z]);
const line = (...points) => Object.freeze(points.map((item) => Object.freeze(item)));
const box = (values) => Object.freeze({ skin: "stone", ...values, size: Object.freeze(values.size) });
const shifted = ([x, z], [fx, fz], side, front) => point(x + fz * side + fx * front, z - fx * side + fz * front);

const PALE = Object.freeze([0xb4b5b2, 0x69665f]);
const DARK = Object.freeze([0x7c7f81, 0x43474a]);
const MOSSY = Object.freeze([0x6d685c, 0x5a564b]);
const arm = (points, colors, foot) => Object.freeze({ line: line(...points), colors, foot, top: 0.2, band: 0.42, sink: 0.2, rough: 0.03, mottle: 0.14, steps: HIGH ? 16 : 8, skin: "rubble" });
const ARMS = Object.freeze([
  arm([[112.8, 71.5, 2.5], [113.1, 73.4, 1.95], [113.5, 76.2, 1.35], [113.9, 79, 0.85], [114.3, 81.4, 0.3]], PALE, 0.8),
  arm([[112.8, 71.5, 2.4], [110.4, 70.5, 1.7], [107.8, 69.2, 1.1], [105.2, 68.1, 0.3]], PALE, 0.7),
  arm([[112.8, 71.5, 2], [110.6, 71.3, 1.4], [108.4, 70.3, 0.95], [106.1, 69.4, 0.25]], DARK, 0.6),
  arm([[112.8, 71.5, 1.9], [110.8, 72.3, 1.05], [109, 72.2, 0.25]], PALE, 0.4),
  arm([[97.7, 83.95, 1.6], [98.63, 85.11, 1.55], [106.16, 94.47, 1.4], [111.26, 100.57, 1.2], [120.4, 111.7, 0.8]], MOSSY, 0.3),
]);

const MAP_FACING = point(-0.99, -0.15);
const MAP_AT = point(115.5, 80.2);
const mapBox = (side, front, size, lift, color, skin = "metal") => box({ at: shifted(MAP_AT, MAP_FACING, side, front), facing: MAP_FACING, foot: MAP_AT, size, lift, color, skin });
const mapBoard = (side, blots) => [
  mapBox(side, 0, [1.12, 1.75, 0.08], 1.5, 0xe4dcc6),
  ...blots.map(([dx, lift, w, h, color]) => mapBox(side + dx, 0.05, [w, h, 0.01], lift, color)),
];
const MAPS = [
  ...[-1.34, 0, 1.34].map((side) => mapBox(side, 0, [0.12, 3.5, 0.12], -0.2, 0x333c4a)),
  ...mapBoard(-0.67, [[0, 2.98, 0.95, 0.16, 0xd9a24a], [-0.15, 1.65, 0.6, 1.15, 0xcfe0bf], [0.3, 1.85, 0.3, 0.8, 0xe6b9a4]]),
  ...mapBoard(0.67, [[0, 2.98, 0.95, 0.16, 0xd9a24a], [0, 2.3, 0.9, 0.5, 0xe6c9b0], [0, 1.65, 0.9, 0.5, 0xd8dcc4]]),
];

const HUT_AT = point(-74.2, 163.6);
const HUT_FACING = point(-0.1, -0.995);
const hutBox = (side, front, size, lift, color, extra = {}) => box({ at: shifted(HUT_AT, HUT_FACING, side, front), facing: HUT_FACING, foot: HUT_AT, size, lift, color, ...extra });
const HUT = [
  hutBox(0, 0, [3, 2.7, 2.4], -0.3, 0x8fa3a5),
  hutBox(0, 0.1, [3.5, 0.14, 3], 2.42, 0x3c4245, { skin: "metal", lean: 0.08 }),
  hutBox(0.6, 1.21, [0.85, 2, 0.04], 0, 0x5d6b6d, { skin: "metal" }),
];

const LEAN_FACING = point(0.549, 0.838);
const LEANERS = [
  box({ at: point(73.36, 67.61), facing: LEAN_FACING, size: [0.09, 2.3, 0.07], color: 0x6f6b64, tilt: 0.3, lean: -0.12, skin: "metal" }),
  box({ at: point(73.12, 67.76), facing: LEAN_FACING, size: [0.2, 1.6, 0.03], color: 0xd8d5cc, tilt: 0.3, lean: -0.12, skin: "metal" }),
];

const wall = (points, height, thick, color) => Object.freeze({ line: line(...points), height, thick, piece: 3, sink: 0.4, color, skin: "stone" });
const WALLS = Object.freeze([
  wall([[147, 74], [141, 94]], 1.9, 0.24, 0x7d3b2d),
  wall([[-74.9, 159.5], [-76.6, 159.2]], 1.3, 0.2, 0xc9c8c1),
  wall([[-73.1, 158.4], [-73.6, 159.3]], 1.3, 0.2, 0xc9c8c1),
]);

export const SLOPE_BANYAN = point(-63.8, 145.6);
const ROOT_PATH = line([0.08, 1], [0.2, 0.5], [0.36, 0.2], [0.55, 0.08], [0.78, 0.04], [1, 0]);
const ROOTS = Object.freeze([
  Object.freeze({ at: SLOPE_BANYAN, count: HIGH ? 64 : 14, reach: 3.9, radius: HIGH ? 0.055 : 0.08, climb: 1.25, bend: 2.2, wander: 0.9, path: ROOT_PATH, sink: 0.12, steps: HIGH ? 12 : 6, color: 0x7a6856, skin: "wood", salt: 11 }),
]);

export const HILL_EXTRAS = Object.freeze({ boxes: Object.freeze([...MAPS, ...HUT, ...LEANERS]), walls: WALLS, arms: ARMS, roots: ROOTS });

const STOP_STEP = 1.5;
const stopsAlong = (points, radius) => points.slice(1).flatMap((to, index) => {
  const from = points[index];
  const count = Math.max(1, Math.round(Math.hypot(to[0] - from[0], to[1] - from[1]) / STOP_STEP));
  return Array.from({ length: count }, (_, k) => Object.freeze({ at: point(from[0] + ((to[0] - from[0]) * (k + 0.5)) / count, from[1] + ((to[1] - from[1]) * (k + 0.5)) / count), radius }));
});
export const EXTRA_STOPS = Object.freeze([
  ...WALLS.flatMap(({ line: points }) => stopsAlong(points, 0.75)),
  ...ARMS.flatMap(({ line: points }) => stopsAlong(points, 0.7)),
  Object.freeze({ at: HUT_AT, radius: 1.7 }),
  Object.freeze({ at: MAP_AT, radius: 1.6 }),
]);

const RIVER_PATH = Object.freeze({ kind: "shrineOldLot", name: "新興路河邊步道", ring: line([-78.9, 148.6], [-74.2, 156.4], [-73.8, 159.2], [-74.4, 161.6], [-76.2, 161.4], [-76.7, 159.2], [-77.2, 157.6], [-81.9, 151.2]), bare: true });

const DRY_RINGS = [
  line([-61.33, 155.45], [-65.12, 153.44], [-74.43, 141.31], [-85.27, 125.9], [-78, 121], [-67, 137], [-58, 144], [-54, 153]),
  line([74.5, 65.1], [68.8, 68.7], [57.8, 75.9], [45.9, 83.8], [43.2, 79.6], [55, 71.7], [66, 64.5], [71.5, 60.9]),
];
export const DRY_SLOPE_LOOK = Object.freeze({ color: 0x75693f, lift: HIGH ? 0.06 : 0.1, dense: HIGH ? 1.8 : 4, variety: true, texture: "scattered_leaves_009", tile: 2.2, tint: 0x959a72, matte: true });
export const ISLAND_FLOOR_LOOK = Object.freeze({ ...DRY_SLOPE_LOOK, color: 0x7d7646, lift: 0.1, dense: 0.5, tint: 0x98ac74 });
export const HILL_AREAS = Object.freeze([RIVER_PATH, ...DRY_RINGS.map((ring) => Object.freeze({ kind: "drySlope", name: "乾草坡", ring }))]);
