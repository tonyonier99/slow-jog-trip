const f = Object.freeze;
const list = (...items) => f(items);

export const CARRY = f({
  model: "carry.glb",
  fits: "carry.json",
  tiers: f({ eco: list(), low: list("pack", "tote", "cap", "bucket", "umbrella"), high: null, max: null }),
  within: f({ worn: 60, cup: 24, umbrella: 75 }),
  shadowWithin: 16,
  roughness: 0.85,
  strapUv: list(0.90625, 0.46875),
  strapShade: 0.72,
  strapThick: 0.008,
});

export const WORN = f({
  pack: f({ bone: "DEF-spine.003", shift: list(0, 0.035, 0) }),
  tote: f({ bone: "DEF-spine.003", shift: list(0, 0, -0.02) }),
  cap: f({ bone: "DEF-head", shift: list(0, 0, 0) }),
  bucket: f({ bone: "DEF-head", shift: list(0, 0, 0) }),
  glasses: f({ bone: "DEF-head", shift: list(0, 0, -0.0725) }),
});

export const HELD = f({
  cup: f({ grip: 0.075, at: list(0, 0.085, 0.05), tilt: 0, lean: 0 }),
  umbrella: f({ grip: 0.09, at: list(0, 0.08, 0.028), tilt: -7, lean: -13 }),
});

const TONES = f({
  pack: list(0x1b1d22, 0x1b1d22, 0x24324f, 0x3b3f45, 0x6a6d70, 0x5b6042, 0x7a3b3f, 0x2f5a66, 0xb79f7c),
  tote: list(0xffffff, 0xfff1dc, 0xe8e2d8, 0x6d7378, 0x9aa88c),
  cap: list(0x1b1c20, 0x1b1c20, 0xe8e6e0, 0x24324f, 0x7d7f82, 0xb7a27e, 0x7a3b3f),
  bucket: list(0xd9ccb0, 0x1f2024, 0xe9e6df, 0x59624a, 0x8fa3b8),
  cup: list(0xb98a5e, 0xc79a6a, 0x8a4b22, 0x9fae5c, 0xe3cfa8),
  umbrella: list(0x26304a, 0x1d1f24, 0x9c6a78, 0x6d8a98, 0x8c8a6a, 0xb9a48c),
});
export const tonesOf = (item) => TONES[item] ?? list(0xffffff);

const kind = (spec) => f({ pack: 0, tote: 0, cap: 0, bucket: 0, glasses: 0, cup: 0, umbrella: 0, ...spec });
export const ODDS = f({
  m: f({ casual: kind({ pack: 0.5, cap: 0.16, bucket: 0.05, glasses: 0.42, cup: 0.12 }), sport: kind({ pack: 0.2, cap: 0.35, glasses: 0.15 }), business: kind({ pack: 0.4, glasses: 0.5, cup: 0.12 }), party: kind({ glasses: 0.3 }) }),
  f: f({ casual: kind({ pack: 0.32, tote: 0.3, cap: 0.08, bucket: 0.1, glasses: 0.32, cup: 0.14, umbrella: 0.14 }), sport: kind({ pack: 0.15, cap: 0.25, glasses: 0.1 }), business: kind({ tote: 0.5, glasses: 0.35, cup: 0.14, umbrella: 0.14 }), party: kind({ tote: 0.4, umbrella: 0.2 }) }),
});
export const HOLD_MANNER = f({ cup: "cup", umbrella: "parasol", tote: "tote" });
export const WALKING = list("walk", "pair");
export const SEATED_SKIPS = list("pack", "tote");
