// 規則見 docs/技術規範.md 第 9 節第 89 條。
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
  pot: Object.freeze({ stop: 0.35 }),
  stopRadius: 0.35,
});

// 見 docs/技術規範.md 第 9 節第 90 條「長椅、垃圾桶換模型」：設了的種類改用模型檔（plazaModels.js），沒設的照舊畫零件。
export const PLAZA_MODELS = Object.freeze({
  folder: "assets/models",
  kinds: Object.freeze({
    benches: Object.freeze({ file: "campus_bench/campus_bench", scale: 1 }),
    bins: Object.freeze({ file: "campus_bin/campus_bin", scale: 1 }),
    pots: Object.freeze({ file: "potted_plant_04/potted_plant_04_lite", scale: 3.5 }),
  }),
});

// 見 docs/技術規範.md 第 9 節第 89 條「入口可走」。
const pad = (x, z, yaw, xs, zs, low, high, steps, lowSide) => Object.freeze({ at: at(x, z), yaw, x: Object.freeze(xs), z: Object.freeze(zs), low, high, steps, lowSide });
const ACROSS_X = Math.PI / 2;

const ENTRY_PADS = list(
  pad(-245, -62.2, ACROSS_X, [-10.5, 10.5], [-2, 2], 0, 1.5, 10, 1),
  pad(-192.1, -14.9, 0, [-1.3, 1.3], [-3, 3], 0.45, 0.45, 0, 1),
  pad(-193.91, -14.9, ACROSS_X, [-2.5, 2.5], [-0.51, 0.51], 0, 0.45, 3, -1),
  pad(-191.55, -7.4, 0, [-0.75, 0.75], [-4.5, 4.5], 0, 0.45, 0, 1),
  pad(10, 111.04, 0, [-9, 9], [-1.3, 1.3], 0.75, 0.75, 0, 1),
  pad(10, 108.94, 0, [-3.2, 3.2], [-0.8, 0.8], 0, 0.75, 5, -1),
  pad(-14.2, 168, 0, [-1.1, 1.1], [-3.8, 3.8], 0.75, 0.75, 0, 1),
  pad(-16.1, 168, ACROSS_X, [-3.2, 3.2], [-0.8, 0.8], 0, 0.75, 5, -1),
  pad(-13.8, 175.8, 0, [-0.75, 0.75], [-4, 4], 0, 0.75, 0, 1),
  pad(-90.1, 176.3, ACROSS_X, [-3.5, 3.5], [-0.53, 0.53], 0, 0.45, 3, 1),
  pad(91.1, 177.8, ACROSS_X, [-3, 3], [-0.51, 0.51], 0, 0.45, 3, 1),
  pad(-52.875, 250, ACROSS_X, [-5, 5], [-0.875, 0.875], 0, 0.75, 5, -1),
);

// 見 docs/技術規範.md 第 9 節第 89 條「擋邊」。
const ENTRY_EDGES = list(
  line([-192.4, -11.9], [-192.4, -3.2]),
  line([-190.9, -17.9], [-193.4, -17.9], [-193.4, -17.5]),
  line([1, 112.2], [1, 109.6], [6.7, 109.6]),
  line([13.3, 109.6], [19, 109.6], [19, 112.2]),
  line([-13.2, 164.2], [-15.3, 164.2], [-15.3, 164.7]),
  line([-14.65, 172], [-14.65, 179.6]),
);

const ENTRY_STOPS = list(at(-87.7, 172.05), at(-87.7, 180.55), at(93.55, 174.05), at(93.55, 181.55));
const ENTRY_SOLIDS = Object.freeze([line([90.6, 189.8], [92.2, 189.8], [92.2, 194.8], [90.6, 194.8])]);

const bench = (x, z, yaw) => Object.freeze({ at: at(x, z), yaw });
const planter = (x0, z0, x1, z1, look = "concrete") => Object.freeze({ look, capped: true, ring: line([x0, z0], [x0, z1], [x1, z1], [x1, z0]) });

export const PLAZA_SITES = Object.freeze({
  fengchia: list(
    { view: 140, stepPads: ENTRY_PADS, stops: ENTRY_STOPS, edgeStops: ENTRY_EDGES, solids: ENTRY_SOLIDS },
    {
      view: 110,
      benches: list(bench(100.5, 166, EAST), bench(100.5, 190, EAST)),
      bins: list(at(100.5, 171)),
      lamps: list(at(106, 160), at(106, 178), at(106, 196)),
      planters: list(planter(92.4, 158.6, 94.4, 172.2), planter(92.4, 184, 94.4, 189.4), planter(92.4, 195.2, 94.4, 197)),
    },
    {
      view: 110,
      benches: list(bench(160, 60, NORTH), bench(195, 60, NORTH), bench(230, 60, NORTH)),
      bins: list(at(177.5, 60), at(212.5, 60)),
      lamps: list(at(150, 79), at(170, 79), at(190, 79), at(210, 79), at(230, 79)),
      planters: list(planter(150, 81.6, 180, 83.6), planter(195, 81.6, 225, 83.6)),
    },
    {
      view: 100,
      benches: list(bench(-200.3, -18, EAST)),
      bins: list(at(-200.3, -22.5)),
      lamps: list(at(-197, -28), at(-197, -6)),
    },
    {
      view: 90,
      benches: list(bench(-178, -81.6, SOUTH), bench(-146, -81.6, SOUTH)),
      bins: list(at(-162, -81.6)),
      lamps: list(at(-186, -84), at(-162, -84), at(-138, -84)),
    },
    {
      view: 90,
      benches: list(bench(47, 136.6, SOUTH), bench(59, 136.6, SOUTH)),
      pots: list(at(43.5, 136.6), at(50.5, 136.6), at(55.5, 136.6), at(62.5, 136.6)),
      bins: list(at(53, 136.6)),
    },
    {
      view: 120,
      treeRings: list(at(-46, 211), at(-38, 211), at(-14, 211), at(-6, 211)),
      studs: list(at(-48, 204.5), at(-44, 204.5), at(-40, 204.5), at(-12, 204.5), at(-8, 204.5), at(-4, 204.5)),
    },
  ),
});

// 見 docs/技術規範.md 第 9 節第 89 條「廣場」。
export const RENYAN_PLAZA_DRESS = Object.freeze({
  benches: list(bench(-77, 177.3, SOUTH), bench(-66, 177.3, SOUTH), bench(-77, 185.1, NORTH), bench(-66, 185.1, NORTH)),
  bins: list(at(-61, 177.5), at(-82, 184)),
  lamps: list(at(-71.5, 170.5), at(-71.5, 181.2), at(-58, 181.2), at(-58, 192)),
});
