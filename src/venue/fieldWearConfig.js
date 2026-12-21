// 出處：docs/技術規範.md 第 9 節第 38 條。
const f = (fields) => Object.freeze(fields);
const v3 = (r, g, b) => Object.freeze([r, g, b]);

export const SAND_BED = f({
  wet: f({ reach: 0.32, noiseMeters: 0.4, tint: v3(0.8, 0.76, 0.72), rough: 0.25, under: 0.5 }),
  rake: f({ pitch: 0.028, stroke: 1.15, skew: 0.18, depth: 0.004, shade: 0.24, fade: f([0.25, 0.6]) }),
  churn: f({ from: 1.4, to: 7.6, ramp: 1.3, half: 1.05, core: 0.55, jitter: 0.35, noiseMeters: 0.7, shade: 0.4, tint: v3(0.8, 0.77, 0.74), lumpMeters: 0.16, lumpDepth: 0.014 }),
  prints: f({
    cell: f([0.36, 0.3]),
    jitter: 0.15,
    turn: 1.2,
    length: 0.125,
    width: 0.048,
    toe: 0.055,
    heel: 0.075,
    depth: 0.026,
    lip: 0.005,
    lipWidth: 0.018,
    inside: v3(0.62, 0.58, 0.55),
    rim: v3(1.12, 1.1, 1.06),
    share: f({ churn: 0.8, path: 0.55, rest: 0.07 }),
    path: f({ across: 0.55, width: 0.45 }),
    fade: f([0.2, 0.5]),
  }),
  crust: f({ meters: 0.6, from: 0.55, to: 0.8, lift: 1.06 }),
  pebbles: f({ meters: 0.018, from: 0.93, to: 0.97, tint: v3(0.62, 0.58, 0.54) }),
  spill: f({ reach: 0.4, meters: 0.02, coarse: 0.1, fineShare: 0.7, tint: v3(0.9, 0.86, 0.8), edgeLift: 0.016 }),
});

export const SHOT_RING = f({
  band: f({ thick: 0.014, proud: 0.02, depth: 0.035, skirt: 0.028, shoulder: 0.006 }),
  pad: f({ drop: 0.02, base: 0.035 }),
  board: f({ arc: 1.21, width: 0.112, height: 0.1, pieces: 9 }),
  lines: f({ reach: 0.75, width: 0.05 }),
  arcs: f({ from: 6, to: 14, every: 2, stepDeg: 2.5 }),
  marks: f({
    lift: 0.032,
    order: -3.5,
    padLift: 0.0005,
    sectorReach: 16,
    steps: 24,
    roughness: 0.95,
    dents: f({ cell: 0.42, jitter: 0.5, raggedMeters: 0.02, from: 5.5, to: 13.5, peak: 9.5, spread: 3.2, density: 0.5, radius: f([0.03, 0.055]), skid: 1.6, ragged: 0.45, shade: 0.4, ring: 0.06, pit: v3(0.1, 0.05, 0.045), dust: v3(0.62, 0.5, 0.44) }),
    scuffs: f({ arcMeters: 0.05, chalkMeters: 0.35, inner: 0.35, outer: 1.02, arcs: 7, width: 0.012, alpha: 0.38, color: v3(0.18, 0.17, 0.16), chalk: v3(0.86, 0.84, 0.8), chalkAlpha: 0.22, front: 0.4 }),
    dust: f({ meters: 1.6, alpha: 0.16, color: v3(0.55, 0.45, 0.38) }),
    // 規則見 docs/技術規範.md 第 9 節第 146 條（鉛球落地區粉塵）。
    dustByVenue: f({ meilun: f({ meters: 0.45, alpha: 0.08, color: v3(0.5, 0.26, 0.22) }) }),
  }),
});

export const LINE_PAINT = f({
  repaint: f({ cell: 7.5, share: 0.32, bright: 1.08, wearKeep: 0.25 }),
  scrub: f({ meters: 0.9, from: 0.62, to: 0.86, alpha: 0.55 }),
});

export const CAST_CONCRETE = f({
  keys: Object.freeze(["concrete", "wallGrey", "slab", "roof", "wallWhite", "whitewash", "column", "beige"]),
  panel: f({ size: f([1.8, 0.9]), width: 0.008, shade: 0.28, fade: f([0.015, 0.06]) }),
  ties: f({ inset: f([0.3, 0.225]), radius: 0.011, shade: 0.55 }),
  damp: f({ height: 0.85, ragged: 0.35, meters: 0.6, shade: 0.3 }),
  moss: f({ meters: 1.1, fine: 0.16, from: 0.48, to: 0.72, low: 0.8, ledge: 0.7, tint: v3(0.58, 0.68, 0.46), dark: 0.62 }),
  tide: f({ meters: 0.3, length: 2.4, from: 0.6, to: 0.84, shade: 0.34, mask: 3 }),
});

export const SEAT_MARKS = f({
  skip: Object.freeze(["blueStep"]),
  every: 0.48,
  width: 0.018,
  reach: 0.11,
  ink: v3(0.86, 0.85, 0.8),
  wear: f({ meters: 0.06, from: 0.35, to: 0.75 }),
  major: f({ every: 10, reach: 0.22 }),
  fade: f([0.008, 0.03]),
});

export const GRIME_BREAK = f({ columns: 0.07, length: 0.8, from: 0.25, to: 0.75, keep: 0.35, moss: v3(0.72, 0.95, 0.62) });

const path = (from, to, width, depth) => f({ from: f(from), to: f(to), width, depth });

export const GRASS_WEAR = f({
  soil: f({ texture: "ground_102", tile: 1.7, mix: 0.85 }),
  tints: f({ meilun: v3(1.05, 0.98, 0.86), fengchia: v3(0.92, 0.8, 0.7) }),
  maxPaths: 4,
  pathRagged: f({ meters: 0.9, share: 0.45 }),
  paths: f({
    meilun: Object.freeze([path([-24, -34.5], [18, 34], 1.3, 0.55), path([30, -34.5], [44, -6], 1.1, 0.45), path([-58, 3], [-44, 3], 2.2, 0.5)]),
    fengchia: Object.freeze([path([-28, -34.5], [30, 34.5], 1.2, 0.15), path([46, 34.5], [58, 8], 1.1, 0.12)]),
  }),
  weeds: f({ from: -2, to: -0.25, meters: 0.32, fine: 0.11, threshold: f([0.5, 0.68]), tint: v3(0.78, 0.98, 0.62), dark: 0.78, flowers: f({ meters: 0.05, from: 0.9, to: 0.96, color: v3(0.86, 0.84, 0.52) }) }),
  flattened: f({ lift: 1.1, tint: v3(1.06, 1.05, 0.92) }),
  kerbBald: f({ width: 0.55, ragged: 0.3, meters: 0.55, fine: 0.09, depth: f({ meilun: 0.85, fengchia: 0.15 }) }),
});

export const KIT_DETAIL = f({
  hurdle: f({ weight: f([0.09, 0.07, 0.16]), weightAt: 0.42, cap: f([0.045, 0.03, 0.03]), inner: 0.6, innerTube: 0.014, knot: f([0.03, 0.022]), knotAt: 0.46, brace: 0.016 }),
  bin: f({ ribs: 10, rib: f([0.02, 0.012]), lip: f([0.015, 0.03]), slot: f([0.22, 0.012, 0.09]), bag: f([0.008, 0.05]), base: f([0.02, 0.04]) }),
  tap: f({ post: f([0.26, 0.82, 0.22]), basin: f([0.5, 0.06, 0.4]), wall: 0.025, depth: 0.12, drain: 0.03, pipe: 0.012, riser: 0.32, reach: 0.14, drop: 0.08, handle: f([0.07, 0.012]), sides: 10 }),
  fence: f({ spanSegments: 4, sag: 0.05, bottomDrop: 0.03, ties: Object.freeze([0.3, 0.9, 1.5, 2.1, 2.7, 3.3, 3.9, 4.5, 5.1, 5.7]), tie: f([0.016, 0.03, 0.016]), footing: f([0.11, 0.06]), cap: f([0.034, 0.03]), tension: 0.006, sides: 8 }),
});

export const NET_WEAR = f({
  rail: f({ rust: f({ meters: 0.05, from: 0.62, to: 0.82, tint: v3(0.62, 0.38, 0.24), blotch: 0.6, blotchFrom: 0.5 }) }),
});
