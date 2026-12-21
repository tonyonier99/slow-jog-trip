// 規則見 docs/技術規範.md 第 9 節第 53 條。數字都是照街景截圖目測（推測），依據列在規範。

const SILVER = 0xb9bfc3;
const BLACK = 0x2a2c2e;
const FAUX_WOOD = 0xe6eaf2;
const DARK_WOOD = 0x4a3a2c;
const PIPE_GREEN = 0x6f9a6a;
const PIPE_BLUE = 0x5f86a8;
const BAMBOO_GREEN = 0x4f7a45;
const BAMBOO_RAIL = Object.freeze({ post: BAMBOO_GREEN, top: BAMBOO_GREEN, bars: BAMBOO_GREEN, bar: "bamboo" });
const BROWN_RAIL = Object.freeze({ post: DARK_WOOD, top: DARK_WOOD, bars: DARK_WOOD, bar: "brown" });

export const PROMENADE = Object.freeze({
  probeStep: 0.25,
  probeReach: 24,
  skipNear: 0.6,
  walk: Object.freeze({ from: 0.32, lift: 0.035, tile: 3 }),
  verge: Object.freeze({ least: 0.4, most: 3.5, lift: 0.03, edge: 0.1 }),
  roadCurb: Object.freeze({ width: 0.2, height: 0.1, color: 0x8e8f8a }),
  coping: Object.freeze({ from: -0.06, to: 0.32, lift: 0.1, color: 0xa9aaa4 }),
  postLight: Object.freeze({ step: 12, at: 0.45, size: Object.freeze([0.13, 0.78]), color: 0x1c1d1f }),
  curb: Object.freeze({ width: 0.16, height: 0.13, color: 0x9c9d98 }),
  bollard: Object.freeze({ size: Object.freeze([1.0, 0.42, 0.4]), step: 2.2, gap: 0.55, color: 0xe6e6e1, clearHouse: 4, radius: 0.5 }),
  pole: Object.freeze({ step: 36, gap: 1.0, radius: 0.36, stripes: 8, stripe: 0.26, yellow: 0xd8b23a, black: 0x1f1f1f, lampEvery: 2 }),
  armLamp: Object.freeze({ height: 7.4, reach: 1.6, head: Object.freeze([0.55, 0.1, 0.24]), color: 0x8e9295 }),
  classicLamp: Object.freeze({ step: 24, back: 0.62, height: 3.6, post: 0.06, lantern: Object.freeze([0.26, 0.42]), base: Object.freeze([0.16, 0.6]), finial: 0.05, color: 0x1d1f21, glass: 0xf3e6c4, radius: 0.25 }),
  lampLight: Object.freeze({ drop: 0.35, share: 1 }),
  rail: Object.freeze({ back: 0.16, height: 1.1, panelFoot: 0.12 }),
  roundPost: Object.freeze({ radius: 0.075, flare: 1.08, sides: 10, cap: 0.06, twist: 1.7, texture: "bark_014", roughness: 0.95 }),
  walkWay: Object.freeze({ minLength: 3 }),
  styles: Object.freeze({
    silver: Object.freeze({
      roadMarks: Object.freeze({ cross: true, gate: true }),
      walk: Object.freeze({ width: 2.5, fit: null }),
      verge: true,
      postLights: true,
      paving: "greyBrick",
      bollards: true,
      lamp: "arm",
      rail: Object.freeze({ left: Object.freeze({ post: SILVER, top: BLACK, bars: SILVER, bar: "silver" }), right: Object.freeze({ post: SILVER, top: BLACK, bars: SILVER, bar: "silver" }), step: 2, post: 0.07, top: Object.freeze([0.09, 0.045]), mid: null, wood: false }),
    }),
    wood: Object.freeze({
      roadMarks: Object.freeze({ cross: false, gate: true, red: Object.freeze(["outer"]) }),
      walk: Object.freeze({ width: 3.0, fit: Object.freeze({ min: 1.0, max: 3.8 }) }),
      verge: false,
      postLights: false,
      paving: "redBrick",
      bollards: true,
      lamp: "classic",
      rail: Object.freeze({ left: Object.freeze({ post: FAUX_WOOD, top: PIPE_GREEN, bars: PIPE_GREEN, bar: "green" }), right: Object.freeze({ post: FAUX_WOOD, top: PIPE_BLUE, bars: PIPE_BLUE, bar: "blue" }), step: 1.8, post: 0.16, top: Object.freeze([0.06, 0.06]), mid: Object.freeze([0.22, 0.56]), barFoot: 0.24, wood: true, round: true }),
    }),
    faux: Object.freeze({
      roadMarks: Object.freeze({ cross: false, gate: false, centre: "right", red: Object.freeze(["outer", "inner"]) }),
      walk: Object.freeze({ width: 3.0, fit: Object.freeze({ min: 1.0, max: 3.8 }) }),
      verge: false,
      postLights: false,
      paving: "greyConcrete",
      leftPaving: "greenPaint",
      bollards: false,
      lamp: "classic",
      rail: Object.freeze({ left: BAMBOO_RAIL, right: BAMBOO_RAIL, step: 1.8, post: 0.15, top: Object.freeze([0.08, 0.08]), mid: 0.5, wood: true, round: true }),
    }),
    fauxBrown: Object.freeze({
      roadMarks: Object.freeze({ cross: false, gate: false, centre: "right", red: Object.freeze(["outer", "inner"]) }),
      walk: Object.freeze({ width: 3.0, fit: Object.freeze({ min: 1.0, max: 3.8 }) }),
      verge: false,
      postLights: false,
      paving: "greyConcrete",
      leftPaving: "greenPaint",
      bollards: false,
      lamp: "classic",
      rail: Object.freeze({ left: BROWN_RAIL, right: BROWN_RAIL, step: 1.8, post: 0.15, top: Object.freeze([0.08, 0.08]), mid: 0.5, wood: true, round: true }),
    }),
  }),
  bars: Object.freeze({
    silver: Object.freeze({ color: SILVER, spacing: 0.12, share: 0.18, roughness: 0.5, metalness: 0.15 }),
    green: Object.freeze({ color: PIPE_GREEN, spacing: 0.3, share: 0.13, roughness: 0.5, metalness: 0.2 }),
    blue: Object.freeze({ color: PIPE_BLUE, spacing: 0.3, share: 0.13, roughness: 0.5, metalness: 0.2 }),
    bamboo: Object.freeze({ color: BAMBOO_GREEN, spacing: 0.2, share: 0.35, roughness: 0.6, metalness: 0 }),
    brown: Object.freeze({ color: DARK_WOOD, spacing: 0.3, share: 0.18, roughness: 0.8, metalness: 0 }),
  }),
  paving: Object.freeze({
    greyBrick: Object.freeze({
      brick: Object.freeze([0.2, 0.1]),
      tones: Object.freeze([Object.freeze([0.31, 0.335, 0.36]), Object.freeze([0.27, 0.29, 0.315])]),
      dark: 0.5,
      mortar: 0.06,
      motif: Object.freeze({ kind: "chevron", period: 2.4, band: 0.42, slant: 0.2, edge: 0.12, light: Object.freeze([0.7, 0.73, 0.76]) }),
    }),
    redBrick: Object.freeze({
      brick: Object.freeze([0.2, 0.1]),
      tones: Object.freeze([Object.freeze([0.6, 0.33, 0.29]), Object.freeze([0.52, 0.28, 0.25])]),
      dark: 0.5,
      mortar: 0.06,
      motif: Object.freeze({
        kind: "panels",
        every: 6,
        panel: 1.35,
        border: 0.12,
        edge: 0.32,
        field: Object.freeze([0.55, 0.55, 0.53]),
        frameTone: Object.freeze([0.38, 0.38, 0.37]),
        diamond: Object.freeze([0.7, 0.69, 0.66]),
        edgeTone: Object.freeze([0.72, 0.66, 0.64]),
        stripes: Object.freeze({ span: 0.62, length: 0.5, pitch: 0.155, share: 0.55, tone: Object.freeze([0.93, 0.93, 0.91]) }),
      }),
    }),
    greyConcrete: Object.freeze({ brick: Object.freeze([0.4, 0.4]), tones: Object.freeze([Object.freeze([0.6, 0.6, 0.58]), Object.freeze([0.55, 0.55, 0.53])]), dark: 0.5, mortar: 0.03, mottle: Object.freeze({ scale: 0.6, tone: Object.freeze([0.46, 0.5, 0.45]), share: 0.25 }) }),
    greenPaint: Object.freeze({ brick: Object.freeze([0.4, 0.4]), tones: Object.freeze([Object.freeze([0.33, 0.45, 0.4]), Object.freeze([0.3, 0.42, 0.37])]), dark: 0.5, mortar: 0.03, mottle: Object.freeze({ scale: 0.8, tone: Object.freeze([0.55, 0.56, 0.54]), share: 0.4 }) }),
  }),
  pavingLook: Object.freeze({
    fade: Object.freeze([12, 60]),
    mortarDepth: 0.5,
    stain: Object.freeze({ scale: 0.3, depth: 0.15 }),
    roughness: 0.85,
    gain: 1.6,
    bevel: Object.freeze({ width: 0.018, depth: 0.15 }),
    grime: Object.freeze({ tone: Object.freeze([0.42, 0.4, 0.34]), share: 0.5, scale: 2.3 }),
    scuff: Object.freeze({ scale: 0.9, depth: 0.1, reach: 0.35 }),
  }),
  pavilion: Object.freeze({
    at: Object.freeze([-4618, -2552]),
    yaw: 0.05,
    size: Object.freeze([4.2, 4.2]),
    deck: 0.35,
    posts: 2.6,
    post: 0.16,
    roof: Object.freeze({ rise: 0.9, eave: 0.45, thick: 0.08 }),
    wood: 0x9a7650,
    roofWood: 0x6e5236,
    radius: 2.6,
  }),
});

export const ROAD_MARKS = Object.freeze({
  lift: 0.056,
  roughness: 0.75,
  white: 0xe6e4dc,
  yellow: 0xd6a92e,
  gateReach: 14,
  cross: Object.freeze({ step: 60, along: 2.6, across: 1.6, width: 0.18 }),
  checker: Object.freeze({ cell: 0.6, gap: 0.04 }),
  slow: Object.freeze({ text: "慢", width: 1.4, length: 2.6, before: 3.5 }),
  centre: Object.freeze({ width: 0.1, gap: 0.12 }),
  red: Object.freeze({ width: 0.12, inset: 0.08, color: 0xb8443a }),
  nameReach: 60,
  names: Object.freeze([Object.freeze({ text: "吉祥十二街", at: Object.freeze([-2181.1, -1328.0]), heading: 120, width: 1.5, length: 8.5 })]),
});

export const FIXTURES = Object.freeze({
  snap: 14,
  benches: Object.freeze([Object.freeze([-2698.2, -1566.8]), Object.freeze([-1803.5, -1146.5])]),
  stairs: Object.freeze([Object.freeze([-3785.8, -2228.1])]),
  bench: Object.freeze({ size: Object.freeze([1.8, 0.5, 0.45]), back: 0.35, color: 0xe8e7e2 }),
  stair: Object.freeze({ width: 0.75, gap: 0.08, run: 4.2, steps: 14, tread: 0.24, stringer: 0.06, rail: Object.freeze({ posts: 4, height: 0.95 }), color: 0x8a8f93 }),
});

export const UPRIGHT_WALL = Object.freeze({ tone: Object.freeze([3.2, 3.3, 3.5]) });

export const TREE_GROUND = Object.freeze({
  range: 90,
  stake: Object.freeze({ count: 3, foot: 0.62, grip: 0.07, height: 1.55, radius: 0.028, sides: 5, tie: 0.12, color: 0x1f1d1b, roughness: 0.85 }),
  pit: Object.freeze({
    size: 1.15,
    rim: 0.1,
    rimHeight: 0.1,
    rimColor: 0x9a9a94,
    fillRoughness: 1,
    rimRoughness: 0.9,
    looks: Object.freeze({ grass: Object.freeze({ color: 0x4d6531, lift: 0.06 }), soil: Object.freeze({ color: 0x3e3429, lift: 0.05 }) }),
  }),
});

const parapet = (height, thick, color, cap) => Object.freeze({ custom: true, guard: Object.freeze({ kind: "parapet", height, thick, color, cap, capHeight: 0.06 }) });

export const BRIDGE_LOOKS = Object.freeze([
  Object.freeze({ near: Object.freeze([-4690, -2578]), style: parapet(0.68, 0.22, 0xe7e7e2, 0xc9cac5) }),
  Object.freeze({ near: Object.freeze([-4372, -2572]), style: parapet(0.9, 0.25, 0xe7e7e2, 0xcfd0cb) }),
  Object.freeze({ near: Object.freeze([-4130, -2430]), style: parapet(0.8, 0.25, 0xdcdcd6, 0xc6c7c2) }),
  Object.freeze({ near: Object.freeze([-3892, -2288]), style: parapet(0.8, 0.28, 0xd8d8d2, 0xc3c4bf) }),
  Object.freeze({ near: Object.freeze([-3654, -2146]), style: Object.freeze({ custom: true, guard: Object.freeze({ kind: "pickets", height: 1.05, post: 0.07, step: 2, picket: 0.022, gap: 0.12, color: 0xb9bfc3, top: 0x8d9296, pipes: Object.freeze({ count: 2, radius: 0.09, color: 0x8fc3bd, below: 0.35 }) }) }) }),
  Object.freeze({ near: Object.freeze([-3176, -1858]), style: Object.freeze({ custom: true, guard: Object.freeze({ kind: "balusters", height: 0.9, spacing: 0.24, width: 0.12, base: 0.12, cap: 0.12, capWidth: 0.26, color: 0xe9e8e2, capColor: 0xf0efea, pillar: Object.freeze({ size: 0.5, height: 1.15, every: 6 }) }) }) }),
  Object.freeze({ near: Object.freeze([-2452, -1447]), style: Object.freeze({ custom: true, guard: Object.freeze({ kind: "wave", height: 1.1, base: 0.3, post: 0.32, step: 2.4, panel: 0.05, arch: 0.05, baseColor: 0xd39b86, grille: 0x4c84b8, archColor: 0xf2f1ec, arches: Object.freeze({ width: 0.6, rise: 0.3, segments: 12, thick: 0.03 }) }) }) }),
]);

export const BRIDGE_LOOK_REACH = 30;
