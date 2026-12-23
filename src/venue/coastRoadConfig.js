import { coastPoint } from "./coastLine.js";

const list = (...items) => Object.freeze(items);
const CENTRE = Object.freeze([[-185, 0.6], [0, 0.85], [113, 0.6]].map((spot) => Object.freeze(spot)));
const EDGES = Object.freeze([3.2, -3.35]);
const LINE = Object.freeze({ edge: 0.15, centre: 0.13, dash: 10, join: Object.freeze([-195, 4.1]) });
const SKIP = Object.freeze({ from: -186, to: 113, step: 12, reach: 7.5 });
const PARK = 5.15;

const spot = (kind, from, to, width, pitch, extra = {}) => Object.freeze({ kind, from, to, width, pitch, tone: null, filled: null, park: null, ...extra });
const spans = CENTRE.slice(1).map((to, index) => [CENTRE[index], to]);
const along = (offset, width, pitch, extra) => spans.map(([a, b]) => spot("line", coastPoint(a[0], a[1] + offset), coastPoint(b[0], b[1] + offset), width, pitch, extra));
const joinLine = (offset) => spot("line", coastPoint(LINE.join[0], Math.sign(offset) * LINE.join[1]), coastPoint(CENTRE[0][0], CENTRE[0][1] + offset), LINE.edge, 0);

export const COAST_PAINT_SKIP = Object.freeze(Array.from({ length: Math.ceil((SKIP.to - SKIP.from) / SKIP.step) }, (_, index) => {
  const [x, z] = coastPoint(SKIP.from + SKIP.step * (index + 0.5), CENTRE[1][1]);
  return Object.freeze([x - SKIP.reach, z - SKIP.reach, x + SKIP.reach, z + SKIP.reach]);
}));

export const COAST_LINES = list(
  ...EDGES.flatMap((offset) => [...along(offset, LINE.edge, 0), joinLine(offset)]),
  ...along(0, LINE.centre, LINE.dash, { tone: "coastAmber" }),
);

export const COAST_BOX = spot("box", coastPoint(90.2, 5.17), coastPoint(81.2, 5.17), 1.68, 0.12, { tone: "coastAmber" });

const row = (from, to, pitch, filled, park, o = PARK) => spot("loose", coastPoint(from, o), coastPoint(to, o), 2, pitch, { filled: Object.freeze(filled), park });
export const COAST_PARKED = Object.freeze({
  plaza: row(76.2, 50.9, 6.3, [0, 1, 2, 3], "paleSedan"),
  south: row(-12, -27.8, 7.9, [0], "paleSedan"),
  dark: row(-30.2, -36.6, 6.2, [0], "darkSedan"),
  park: row(-8, -33, 6.2, [0, 3], "paleSedan", -3.55),
  scooter: spot("loose", coastPoint(70.1, 5.6), coastPoint(69, 5.6), 1.9, 1, { filled: Object.freeze([0]) }),
});

const CLIP = Object.freeze([100, 330, -260, 0]);
export const COAST_KERB = 6.1;
const FILL = Object.freeze({ near: 4.3, lift: 0.045 });
const fill = (from, to) => Object.freeze({ ring: list(coastPoint(from, FILL.near), coastPoint(to, FILL.near), coastPoint(to, COAST_KERB), coastPoint(from, COAST_KERB)), lift: FILL.lift });
export const COAST_FILL = list(fill(-186, -90), fill(-90, 10), fill(10, 113));
const walk = (from, to, o0, o1, paving, lift) => Object.freeze({ path: list(coastPoint(from, 0), coastPoint(to, 0)), from: o0, to: o1, clip: CLIP, kerb: false, paving, lift });
const GUTTER = Object.freeze({ texture: "concrete_slab_wall", tint: 0xc4c6c6, tile: 2.6 });
const DRIVE = Object.freeze({ texture: "granite_tile_04", tint: 0xd5dde2, tile: 0.9 });
export const COAST_GROUND = list(
  walk(113, 0, 5.45, 6.02, GUTTER, 0.051),
  walk(0, -185, 5.45, 6.02, GUTTER, 0.051),
  walk(90.6, 80.4, 6.15, 14.2, DRIVE, 0.07),
);

const ROADWARD = Object.freeze({ campus: -0.749, park: 2.393 });
const FLAG_LAMP = 75.5;
const lamp = (yaw, o) => (s) => Object.freeze({ at: coastPoint(s, o), yaw, coast: true, band: s === FLAG_LAMP });
export const COAST_LAMPS = list(...[106, 75.5, 46, 0.1, -14.2].map(lamp(ROADWARD.campus, 7.9)), ...[108, 77, 45, 13.8, -18, -43, -67.7, -100, -132].map(lamp(ROADWARD.park, -5.4)));
