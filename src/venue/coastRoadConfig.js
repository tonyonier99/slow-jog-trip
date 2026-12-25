import { coastPoint, coastRoadPoint } from "./coastLine.js";

const list = (...items) => Object.freeze(items);
export const COAST_SECTION = Object.freeze({
  kerb: 6.2,
  gutter: 5.22,
  white: Object.freeze([3.27, -3.71]),
  yellow: -0.12,
  walk: 10.4,
  parkKerb: -6.2,
  lamp: Object.freeze({ campus: 7.15, park: -7.2 }),
});
const D = COAST_SECTION;
const ENDS = Object.freeze({ south: -369, north: 113 });
const LINE = Object.freeze({ edge: 0.15, centre: 0.13, dash: 10.18 });
const DOUBLE = Object.freeze({ from: -352, gap: 0.26 });
const DASHES = Object.freeze([Object.freeze([-345, 0]), Object.freeze([1.1, ENDS.north])]);
const SKIP = Object.freeze({ step: 12, reach: 9, zebra: 131.3 });
const PARK = Object.freeze({ campus: 4.85, park: -5.1 });

const spot = (kind, from, to, width, pitch, extra = {}) => Object.freeze({ kind, from, to, width, pitch, tone: null, filled: null, park: null, ...extra });
const along = ([from, to], d, width, pitch, extra) => {
  const marks = from < 0 && to > 0 ? [from, 0, to] : [from, to];
  return marks.slice(1).map((end, index) => spot("line", coastRoadPoint(marks[index], d), coastRoadPoint(end, d), width, pitch, extra));
};

const skipAt = (s, reach) => {
  const [x, z] = coastRoadPoint(s, 0);
  return Object.freeze([x - reach, z - reach, x + reach, z + reach]);
};
export const COAST_PAINT_SKIP = Object.freeze([...Array.from({ length: Math.ceil((ENDS.north - ENDS.south) / SKIP.step) }, (_, index) => skipAt(ENDS.south + SKIP.step * (index + 0.5), SKIP.reach)), skipAt(SKIP.zebra, 4)]);

const AMBER = Object.freeze({ tone: "coastAmber" });
export const COAST_LINES = list(
  ...D.white.flatMap((d) => along([ENDS.south, ENDS.north], d, LINE.edge, 0)),
  ...DASHES.flatMap((run) => along(run, D.yellow, LINE.centre, LINE.dash, AMBER)),
  ...[-1, 1].flatMap((side) => along([ENDS.south, DOUBLE.from], D.yellow + (side * DOUBLE.gap) / 2, LINE.centre, 0, AMBER)),
);

export const COAST_BOX = spot("box", coastRoadPoint(90.2, 4.75), coastRoadPoint(81.2, 4.75), 2.4, 0.12, AMBER);

const row = (from, to, pitch, filled, park, d = PARK.campus) => spot("loose", coastRoadPoint(from, d), coastRoadPoint(to, d), 2, pitch, { filled: Object.freeze(filled), park });
export const COAST_PARKED = Object.freeze({
  plaza: row(76.2, 0.4, 6.3, [0, 1, 2, 3, 5, 6, 8, 9, 11], "coastMix"),
  south: row(-4.1, -27.8, 7.9, [0, 1], "coastMix"),
  dark: row(-30.2, -36.6, 6.2, [0], "darkSedan"),
  park: row(-8, -33, 6.2, [0, 3], "coastMix", PARK.park),
  parkNorth: row(99, 31, 6.4, [0, 1, 3, 6, 7, 10], "coastMix", PARK.park),
  parkCorner: row(146, 120, 6.4, [0, 1, 3], "coastMix", PARK.park),
  scooter: spot("loose", coastRoadPoint(70.1, 5.2), coastRoadPoint(69, 5.2), 1.9, 1, { filled: Object.freeze([0]) }),
});

const CLIP = Object.freeze([-70, 330, -260, 130]);
const GRATES = Object.freeze({ every: 6.3, pair: 0.8, wide: 0.7 });
const walk = (from, to, d0, d1, paving, lift, extra = {}) => Object.freeze({ path: list(coastRoadPoint(from, 0), coastRoadPoint(to, 0)), from: d0, to: d1, clip: CLIP, kerb: false, paving, lift, ...extra });
const GUTTER = Object.freeze({ texture: "brushed_concrete", tint: 0xf4efe4, tile: 2.6 });
const GUTTER_LIFT = 0.03;
const DRIVE = Object.freeze({ texture: "granite_tile_04", tint: 0xd5dde2, tile: 0.9 });
const TRAIL = Object.freeze({ texture: "brushed_concrete", tint: 0xc9c2b2, tile: 2.6 });
const TRAIL_SPOTS = [[-343, -11.5], [-327.5, -17.4], [-300, -18.6], [-273, -20.5], [-240.1, -18.4], [-223.7, -22.8], [-200.9, -27.6], [-188.4, -25.1], [-173.8, -25.4], [-153.2, -18.1], [-113.5, -16], [-102.8, -12.6]];
const LANE = Object.freeze({ texture: "brushed_concrete", tint: 0xa9adb0, tile: 2.6 });
const PARK_PATH = Object.freeze({ texture: "brushed_concrete", tint: 0x9a7a68, tile: 2.2 });
export const COAST_GROUND = list(
  Object.freeze({ path: list(...TRAIL_SPOTS.map(([s, d]) => coastRoadPoint(s, d))), from: -0.75, to: 0.75, clip: CLIP, kerb: false, paving: TRAIL, lift: 0.075 }),
  walk(ENDS.north, 0, D.gutter, D.kerb - 0.08, GUTTER, GUTTER_LIFT),
  walk(0, ENDS.south, D.gutter, D.kerb - 0.08, GUTTER, GUTTER_LIFT),
  Object.freeze({ path: list(coastPoint(3, 0), coastPoint(-4, 0)), from: 4.8, to: 24, clip: CLIP, kerb: false, paving: LANE, lift: 0.07 }),
  Object.freeze({ path: list(coastPoint(-37, 0), coastPoint(-62.5, 0)), from: 5, to: 11.8, clip: CLIP, kerb: false, paving: LANE, lift: 0.07 }),
  walk(108, 0, -9.7, -7.85, PARK_PATH, 0.065),
  Object.freeze({ path: list(coastPoint(90.6, 0), coastPoint(80.4, 0)), from: 4.8, to: 14.2, clip: CLIP, kerb: false, paving: DRIVE, lift: 0.07 }),
);
export const COAST_GRATES = GRATES;

const KERB = { width: 0.2, every: 1, joint: 0.014, depth: 0.55, roughness: 0.92, tint: 0x7b7a74 };
export const COAST_KERB = Object.freeze({
  campus: Object.freeze({ ...KERB, key: "campus", height: 0.12, slope: null, grass: null }),
  park: Object.freeze({ ...KERB, key: "park", height: 0.15, slope: Object.freeze({ reach: 0.3, foot: 0.062 }), grass: 0x7d9440 }),
});

const ROADWARD = Object.freeze({ campus: -0.749, park: 2.393 });
const FLAG_LAMP = 75.8;
const lamp = (yaw, d) => (s) => Object.freeze({ at: coastRoadPoint(s, d), yaw, coast: true, band: s === FLAG_LAMP });
export const COAST_LAMPS = list(
  ...[105, 75.8, 48.5, 19.7, -14, -31, -62, -103.5, -142, -182.5, -217.7, -257.2, -294.3, -336].map(lamp(ROADWARD.campus, D.lamp.campus)),
  ...[125, 78, 42, -40, -79, -117, -159, -198.4, -237.5, -277.5, -317, -357].map(lamp(ROADWARD.park, D.lamp.park)),
  lamp(ROADWARD.campus, 8)(177.9),
);
