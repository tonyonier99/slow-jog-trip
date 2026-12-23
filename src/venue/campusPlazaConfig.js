import { daisEdges, daisPads } from "./daisPlan.js";
import { DAIS_RISE, RAMP_GAP, STAIR_SPAN, YARD_EDGE, YARD_HEDGES, YARD_HEDGE_VIEW } from "./renyanYardConfig.js";
import { yardEdges, yardPads, yardSolids } from "./renyanYardPlan.js";
import { scienceEntryEdges, scienceEntryPads } from "./scienceEntry.js";
const at = (x, z) => Object.freeze([x, z]);
const list = (...items) => Object.freeze(items.map((item) => Object.freeze(item)));
const line = (...points) => Object.freeze(points.map(([x, z]) => at(x, z)));
const EAST = Math.PI / 2;
const NORTH = Math.PI;
const SOUTH = 0;

export const PLAZA_KIT = Object.freeze({
  bench: Object.freeze({ length: 1.8, seat: 0.43, depth: 0.45, slats: 4, slat: Object.freeze([0.09, 0.035]), back: Object.freeze([0.62, 0.8]), leg: Object.freeze([0.07, 0.4]), legInset: 0.15, frame: "metal", wood: "timber", stops: Object.freeze([0.55, 0.45]) }),
  bin: Object.freeze({ radius: 0.24, height: 0.85, lid: 0.04, sides: 12, body: "metal", top: "steel", stop: 0.35 }),
  lamp: Object.freeze({
    height: 4.2,
    pole: Object.freeze([0.075, 0.05]),
    plinth: line([0.14, 0], [0.14, 0.3], [0.13, 0.42], [0.001, 0.5]),
    cup: line([0.001, 0], [0.07, 0], [0.12, 0.05], [0.25, 0.2], [0.36, 0.34], [0.38, 0.4], [0.34, 0.4], [0.06, 0.12]),
    glow: Object.freeze([0.09, 0.02]),
    sides: 18,
    look: "metal",
    stop: 0.25,
  }),
  edge: Object.freeze({ every: 0.8, radius: 0.3 }),
  treeRing: Object.freeze({ radius: 1.7, height: 0.42, soil: 1.48, sides: 28, look: "granite", soilLook: "trodden", stop: 1.75 }),
  stud: Object.freeze({ profile: line([0.15, 0], [0.15, 0.5], [0.135, 0.56], [0.09, 0.6], [0.001, 0.615]), sides: 16, look: "granite", stop: 0.3 }),
  post: Object.freeze({ profile: line([0.06, 0], [0.06, 0.68], [0.045, 0.72], [0.001, 0.73]), sides: 12, look: "darkPost", stop: 0.22 }),
  pot: Object.freeze({ stop: 0.35 }),
  stopRadius: 0.35,
});

export const PLAZA_MODELS = Object.freeze({
  folder: "assets/models",
  kinds: Object.freeze({
    benches: Object.freeze({ file: "campus_bench/campus_bench", scale: 1 }),
    bins: Object.freeze({ file: "campus_bin/campus_bin", scale: 1 }),
    pots: Object.freeze({ file: "potted_plant_04/potted_plant_04_lite", scale: 3.5 }),
  }),
});

const pad = (x, z, yaw, xs, zs, low, high, steps, lowSide) => Object.freeze({ at: at(x, z), yaw, x: Object.freeze(xs), z: Object.freeze(zs), low, high, steps, lowSide });
const ACROSS_X = Math.PI / 2;

const LIBRARY_RAMP_PADS = list(
  pad(-43.75, 215.05, ACROSS_X, [-0.65, 0.65], [-8.75, 8.75], 0.6, 2.0, 0, -1),
  pad(-40.3, 216.35, ACROSS_X, [-0.65, 0.65], [-5.3, 5.3], 2.0, 2.85, 0, 1),
  pad(-34.2, 215.7, 0, [-0.8, 0.8], [-1.3, 1.3], 2.0, 2.0, 0, 1),
  pad(-46.4, 216.35, 0, [-0.8, 0.8], [-0.65, 0.65], 2.85, 2.85, 0, 1),
  pad(-8.25, 215.05, ACROSS_X, [-0.65, 0.65], [-8.75, 8.75], 0.6, 2.0, 0, 1),
  pad(-11.7, 216.35, ACROSS_X, [-0.65, 0.65], [-5.3, 5.3], 2.0, 2.85, 0, -1),
  pad(-17.8, 215.7, 0, [-0.8, 0.8], [-1.3, 1.3], 2.0, 2.0, 0, 1),
  pad(-5.6, 216.35, 0, [-0.8, 0.8], [-0.65, 0.65], 2.85, 2.85, 0, 1),
);
const LIBRARY_NORTH_PADS = list(
  ...LIBRARY_RAMP_PADS,
  pad(-26, 214.45, 0, [-6.2, 6.2], [-2.55, 2.55], 0.6, 2.85, 17, -1),
  pad(-26, 219.25, 0, [-26.5, 26.5], [-2.3, 2.3], 2.85, 2.85, 0, 1),
  pad(-26, 213.37, 0, [-26.5, 26.5], [-3.63, 3.63], 0.6, 0.6, 0, 1),
  pad(-26, 209.14, 0, [-11.5, 11.5], [-0.6, 0.6], 0, 0.6, 4, -1),
);

const STAIR_PADS = list(
  pad(-132.86, 266.4, ACROSS_X, [-1.8, 1.8], [-0.34, 0.34], 0, 0.3, 2, 1),
  pad(-93.5, 276.9, 0, [-5.5, 5.5], [-0.5, 0.5], 3.3, 3.3, 0, 1),
  pad(-93.5, 274.3, 0, [-5.5, 5.5], [-2.1, 2.1], 1.2, 3.3, 14, -1),
  pad(-93.5, 271.2, 0, [-12, 12], [-1, 1], 1.2, 1.2, 0, 1),
  pad(-93.5, 269, 0, [-12, 12], [-1.2, 1.2], 0, 1.2, 8, -1),
);

const SCIENCE_NORTH_PADS = list(
  pad(-114.5, -33.73, 0, [-6.25, 6.25], [-1.7, 1.7], 0.6, 0.6, 0, 1),
  pad(-114.5, -35.88, 0, [-5.85, 5.85], [-0.45, 0.45], 0, 0.6, 4, -1),
  pad(-124.5, -32.98, ACROSS_X, [-0.75, 0.75], [-3.75, 3.75], 0.04, 0.6, 0, -1),
);

const LAKE_DECK_PADS = list(pad(-193.4, -66.3, 0, [-4.2, 4.2], [-3.8, 3.8], 0.14, 0.14, 0, 1));

const ENTRY_PADS = list(
  ...scienceEntryPads(),
  ...LAKE_DECK_PADS,
  ...LIBRARY_NORTH_PADS,
  ...STAIR_PADS,
  ...SCIENCE_NORTH_PADS,
);

const ENTRY_EDGES = list(
  ...scienceEntryEdges(),
  line([-52.5, 221.3], [-52.5, 217.25], [-47.2, 217.25]),
  line([-45.6, 217.25], [-33.4, 217.25], [-33.4, 211.9]),
  line([-35.0, 215.7], [-47.2, 215.7], [-47.2, 217.25]),
  line([-51.5, 214.4], [-33.4, 214.4]),
  line([0.5, 221.3], [0.5, 217.25], [-4.8, 217.25]),
  line([-6.4, 217.25], [-18.6, 217.25], [-18.6, 211.9]),
  line([-17.0, 215.7], [-4.8, 215.7], [-4.8, 217.25]),
  line([-0.5, 214.4], [-18.6, 214.4]),
  line([-105.6, 267.8], [-105.6, 272.2], [-99.6, 272.2], [-99.6, 277.4]),
  line([-81.4, 267.8], [-81.4, 272.2], [-87.4, 272.2], [-87.4, 277.4]),
  line([-128.3, -33.8], [-120.8, -33.8], [-120.8, -35.45]),
  line([-108, -32], [-108, -36.5]),
  line([-46.3, 209.6], [-52.8, 209.6], [-52.8, 217.25]),
  line([-5.7, 209.6], [0.8, 209.6], [0.8, 217.25]),
  line([34, 241.4], [32.7, 244.3], [33.4, 245.2], [34.6, 246.8]),
);

const WENHWA_PLANTER = line([-290.15, -97.25], [-289.25, -97.25], [-286.97, -52.55], [-287.87, -52.55]);
const rect = (x0, z0, x1, z1) => line([x0, z0], [x1, z0], [x1, z1], [x0, z1]);
const LIBRARY_STEP_SOLIDS = list(rect(-33.4, 211.9, -32.2, 217.0), rect(-19.8, 211.9, -18.6, 217.0), rect(-46.0, 208.6, -37.5, 209.9), rect(-14.5, 208.6, -6.0, 209.9));
const GOAL_SOLIDS = list(rect(47.3, -4.75, 49.4, 2.75), rect(-49.4, -2.75, -47.3, 4.75));
const ENTRY_SOLIDS = Object.freeze([WENHWA_PLANTER, ...GOAL_SOLIDS, ...LIBRARY_STEP_SOLIDS]);

const bench = (x, z, yaw) => Object.freeze({ at: at(x, z), yaw });

const span = (a, b) => Object.freeze([a, b]);
const RENYAN_SOUTH_EDGE = YARD_EDGE;
export const RENYAN_DAIS = Object.freeze({
  rect: Object.freeze([-84, 140.6, -22, RENYAN_SOUTH_EDGE]),
  height: DAIS_RISE,
  walled: Object.freeze(["south", "west", "east"]),
  wall: Object.freeze({ look: "redTile", thick: 0.3 }),
  coping: Object.freeze({ look: "granite", height: 0.06, over: 0.03 }),
  stair: Object.freeze({ rise: 0.15, run: 0.3, look: "renyanStep" }),
  stairs: list({ side: "south", span: STAIR_SPAN }, { side: "west", span: span(172.6, 180) }, { side: "east", span: span(164.5, 171.5) }),
  gaps: list({ side: "south", span: RAMP_GAP }),
  rail: Object.freeze({ look: "renyanRail", height: 1.1, every: 1.6, post: 0.03, sides: 8, bar: 0.045, bars: Object.freeze([0.5, 1]), inset: 0.18 }),
  railed: list({ side: "south", span: span(-84, RAMP_GAP[0]) }, { side: "west", span: span(142, 172.6) }, { side: "west", span: span(180, RENYAN_SOUTH_EDGE) }, { side: "east", span: span(142, 164.5) }, { side: "east", span: span(171.5, RENYAN_SOUTH_EDGE) }),
});

export const PLAZA_SITES = Object.freeze({
  fengchia: list(
    { view: 140, stepPads: ENTRY_PADS, edgeStops: ENTRY_EDGES, solids: ENTRY_SOLIDS },
    {
      view: 100,
      benches: list(bench(-200.3, -18, EAST)),
      bins: list(at(-200.3, -22.5)),
      lamps: list(at(-197, -28), at(-197, -6)),
    },
    {
      view: 90,
      benches: list(bench(-178, -83.1, SOUTH), bench(-146, -83.1, SOUTH), bench(-170, -83.1, SOUTH), bench(-154, -83.1, SOUTH), bench(-138, -83.1, SOUTH)),
      bins: list(at(-163.5, -83.1), at(-142, -83.1)),
      pots: list(at(-174, -83.1), at(-150, -83.1), at(-134, -83.1)),
      lamps: list(at(-186, -83.2), at(-162, -83.2), at(-138, -83.2)),
    },
    {
      view: 40,
      benches: list(bench(-241.5, -38.6, SOUTH)),
      bins: list(at(-246.5, -38.6)),
      pots: list(at(-244.5, -38.6)),
    },
    { view: 90, stops: list(at(-155.3, -39.7), at(-153.7, -39.3), at(-154.6, -38.1)) },
    { view: 60, posts: list(at(-157.5, 24.4), at(-153.9, 24.4)) },
    {
      view: 120,
      treeRings: list(at(-46, 211), at(-38, 211), at(-14, 211), at(-6, 211)),
      studs: list(at(-12, 204.5), at(-8, 204.5), at(-4, 204.5)),
    },
    {
      view: 140,
      daises: list(RENYAN_DAIS),
      stepPads: Object.freeze([...daisPads(RENYAN_DAIS), ...yardPads()]),
      edgeStops: Object.freeze([...daisEdges(RENYAN_DAIS), ...yardEdges()].map((points) => line(...points))),
      renyanYards: list({}),
      solids: Object.freeze(yardSolids().map((points) => line(...points))),
    },
    { view: YARD_HEDGE_VIEW, hedges: YARD_HEDGES },
  ),
});

export const RENYAN_PLAZA_DRESS = Object.freeze({
  benches: list(bench(-33, 177.3, SOUTH), bench(-44, 177.3, SOUTH), bench(-33, 185.1, NORTH), bench(-44, 185.1, NORTH)),
  bins: list(at(-49, 177.5), at(-28, 184)),
  lamps: list(at(-38.5, 170.5), at(-38.5, 181.2), at(-52, 181.2), at(-53.6, 193.1), at(-53.9, 200.8), at(-47, 197.8)),
  lampLook: "darkPost",
});
