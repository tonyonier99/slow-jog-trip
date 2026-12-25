import { COAST_GREENS } from "./coastGreensConfig.js";
import { MINQUAN_GREENS } from "./minquanGreens.js";
import { coastPoint } from "./coastLine.js";
import { MINWU_GREENS } from "./minwuStreetConfig.js";
import { CORNER_YARD_GREENS } from "./cornerYardConfig.js";
import { SEVENTH_GREENS, SEVENTH_LOW_HEDGE } from "./seventhStreetConfig.js";
import { DORM_GREENS } from "./dormHouseConfig.js";
import { EIGHTH_IVY } from "./eighthIvyConfig.js";
import { SIXTH_GREENS } from "./sixthStreetConfig.js";

const at = (x, z) => Object.freeze([x, z]);
const list = (...items) => Object.freeze(items.map((item) => Object.freeze(item)));
const seat = (x, z, yaw) => Object.freeze({ at: at(x, z), yaw });
const line = (...points) => Object.freeze(points.map(([x, z]) => at(x, z)));
const NONE = Object.freeze([]);

const FACING_GYM = -2.32;
const FACING_COURT = 0.885;
const FACING_LAWN = 2.456;
const FACING_PLAZA = 2.678;
const BED = Object.freeze({ scale: 0.58, lift: 0.348 });

const GYM_FACE = Object.freeze({ from: at(127.8, -154.7), along: at(0.614, -0.789), out: at(-0.789, -0.614), near: 1.2, far: 2.4 });
const gymPoint = (t, o) => at(GYM_FACE.from[0] + GYM_FACE.along[0] * t + GYM_FACE.out[0] * o, GYM_FACE.from[1] + GYM_FACE.along[1] * t + GYM_FACE.out[1] * o);
const gymBed = (t0, t1) => ({ look: "concrete", capped: true, ring: line(gymPoint(t0, GYM_FACE.near), gymPoint(t1, GYM_FACE.near), gymPoint(t1, GYM_FACE.far), gymPoint(t0, GYM_FACE.far)) });
const gymHedge = (t0, t1) => ({ line: line(gymPoint(t0 + 0.4, (GYM_FACE.near + GYM_FACE.far) / 2), gymPoint(t1 - 0.4, (GYM_FACE.near + GYM_FACE.far) / 2)), ...BED });
const GYM_BEDS = Object.freeze([[8, 20], [30, 42]]);

const XINYI_FACE = Object.freeze({ from: at(179.8, -315.9), along: at(0.775, 0.632), out: at(-0.632, 0.775), near: 6.0, far: 7.6 });
const xinyiPoint = (t, o) => at(XINYI_FACE.from[0] + XINYI_FACE.along[0] * t + XINYI_FACE.out[0] * o, XINYI_FACE.from[1] + XINYI_FACE.along[1] * t + XINYI_FACE.out[1] * o);
const XINYI_HEDGE = Object.freeze({ box: Object.freeze({ width: 1.0, height: 0.95 }) });
const xinyiBed = ([t0, t1]) => ({ look: "concrete", capped: true, boxHedge: XINYI_HEDGE, ring: line(xinyiPoint(t0, XINYI_FACE.near), xinyiPoint(t0, XINYI_FACE.far), xinyiPoint(t1, XINYI_FACE.far), xinyiPoint(t1, XINYI_FACE.near)) });
const XINYI_BEDS = Object.freeze([[5, 15], [19, 29], [33, 41]]);
const FACING_COURTYARD = -0.684;
const XINYI_SEATS = Object.freeze({ out: 8.5, along: Object.freeze([10, 24, 37]), bin: 17 });
const FACING_COAST = 0.824;
const COAST_PLAZA_SEATS = Object.freeze([71.7, 64.7, 58.3, 51.4, 44.4, 37.2, 30, 22.5, 15.2].map((s) => coastPoint(s, 10.45)));
const COAST_SEAT_SIZE = Object.freeze([0.62, 0.92, 0.92]);

export const MEILUN_CAMPUS_SITES = list(
  { view: 55, benches: list(seat(194.0, -172.73, FACING_GYM), seat(187.21, -165.39, FACING_GYM), seat(180.42, -158.05, FACING_GYM)), bins: list(at(200.11, -179.33)) },
  { view: 50, benches: list(seat(210.8, -207.2, FACING_COURT), seat(229.8, -230.4, FACING_COURT)), bins: list(at(208.0, -183.0)) },
  { view: 50, boards: list({ at: at(146, -246), yaw: FACING_PLAZA, notice: true }), pots: list(at(173.27, -255.83), at(170.64, -252.82), at(168.01, -249.81)) },
  {
    view: 50,
    benches: list(seat(90.4, -188.6, FACING_LAWN), seat(96.6, -183.5, FACING_LAWN)),
    lawnDress: list({ circles: NONE, stones: NONE, paths: NONE }),
  },
  { view: 50, planters: list(...GYM_BEDS.map(([t0, t1]) => gymBed(t0, t1))), hedges: list(...GYM_BEDS.map(([t0, t1]) => gymHedge(t0, t1))) },
  {
    view: 50,
    planters: list(...XINYI_BEDS.map(xinyiBed)),
    benches: list(...XINYI_SEATS.along.map((t) => seat(...xinyiPoint(t, XINYI_SEATS.out), FACING_COURTYARD))),
    bins: list(xinyiPoint(XINYI_SEATS.bin, XINYI_SEATS.out)),
  },
  { view: 55, benches: list(...COAST_PLAZA_SEATS.map(([x, z]) => ({ ...seat(x, z, FACING_COAST), size: COAST_SEAT_SIZE }))) },
  ...COAST_GREENS,
  ...MINWU_GREENS,
  ...SIXTH_GREENS,
  ...DORM_GREENS,
  ...MINQUAN_GREENS,
  ...SEVENTH_GREENS,
  ...SEVENTH_LOW_HEDGE,
  ...CORNER_YARD_GREENS,
  ...EIGHTH_IVY,
);
