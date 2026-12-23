const list = (...items) => Object.freeze(items);
const spec = (values) => Object.freeze(values);
const pair = (x, r) => spec({ x, r });

export const RIDERS = spec({
  files: spec({ base: "assets/models/riders/riders_base.glb", close: "assets/models/riders/riders_close.glb" }),
  map: spec({ high: "assets/models/riders/riders.webp", low: "assets/models/riders/riders_1k.webp" }),
  hat: spec({ rough: 0.24, cloth: 0.86, from: list(0.375, 0.875), to: list(0.3985, 0.8985) }),
  frames: 8,
});

export const BODIES = spec({
  sedan: spec({ half: 2.32, wide: 0.9, wheels: list(pair(-1.366, 0.321), pair(1.394, 0.321)), head: list(2.14, 0.62, 0.58), tail: list(-2.2, 0.76, 0.6) }),
  hatch: spec({ half: 2.02, wide: 0.87, wheels: list(pair(-1.254, 0.304), pair(1.176, 0.304)), head: list(1.8, 0.66, 0.54), tail: list(-1.9, 0.86, 0.56) }),
  suv: spec({ half: 2.27, wide: 0.93, wheels: list(pair(-1.371, 0.353), pair(1.268, 0.353)), head: list(2.1, 0.8, 0.68), tail: list(-2.16, 0.98, 0.7) }),
  truck: spec({ half: 2.37, wide: 0.86, wheels: list(pair(-1.31, 0.305), pair(1.21, 0.305)), head: list(2.33, 0.68, 0.62), tail: list(-2.34, 0.56, 0.62) }),
  scooter: spec({ half: 0.95, wide: 0.37, wheels: list(pair(-0.622, 0.236), pair(0.692, 0.236)), head: list(0.5, 0.96, 0), tail: list(-0.86, 0.72, 0) }),
  scooter_retro: spec({ half: 0.92, wide: 0.37, wheels: list(pair(-0.565, 0.212), pair(0.565, 0.212)), head: list(0.47, 0.98, 0), tail: list(-0.85, 0.58, 0) }),
  bike_lady: spec({ half: 0.9, wide: 0.3, wheels: list(pair(-0.542, 0.333), pair(0.542, 0.333)), crank: spec({ x: -0.08, y: 0.288, rest: -0.391 }) }),
  bike_city: spec({ half: 0.86, wide: 0.3, wheels: list(pair(-0.511, 0.33), pair(0.511, 0.33)), crank: spec({ x: -0.084, y: 0.285, rest: -2.571 }) }),
});

export const CASTING = spec({
  car: list("sedan", "suv", "truck", "hatch", "sedan", "suv", "hatch"),
  scooter: list(list("scooter", "rider_1"), list("scooter_retro", "rider_4"), list("scooter", "rider_2"), list("scooter", "rider_8"), list("scooter_retro", "rider_5"), list("scooter", "rider_3"), list("scooter_retro", "rider_7"), list("scooter", "rider_6")),
  bike: list(list("bike_lady", "cyclist_1"), list("bike_city", "cyclist_2")),
  boxed: list("rider_1", "rider_3"),
});

export const PAINTS = spec({
  car: list(0xf0f0ed, 0x9aa0a6, 0x1c1d20, 0xf0f0ed, 0x5b6068, 0xc4c7ca, 0x24324a, 0x7a1f1c),
  truck: list(0x2c5a9c, 0xe6e6e2),
  scooter: list(0xf0f0ed, 0x9fc2b4, 0x1c1d20, 0x2d62a8, 0xe9dcc0, 0xb3281f, 0xc4c7ca, 0x5b6068, 0x1c1d20),
  bike: list(0x5d8f8a, 0x2a2b2e, 0xa33a31),
});

const tiers = (...items) => list(...items.map(([level, upTo = Infinity]) => spec({ level, upTo })));
export const LEVELS = spec({
  high: spec({ car: tiers([0, 22], [1, 60], [2]), scooter: tiers([0, 16], [1, 45], [2]), bike: tiers([0, 14], [1]), rider: tiers([0, 11], [1, 38], [2]) }),
  low: spec({ car: tiers([1, 40], [2]), scooter: tiers([1, 26], [2]), bike: tiers([1]), rider: tiers([1, 22], [2]) }),
});

export const MOTION = spec({
  perTurn: 5,
  steerMost: 0.5,
  steerEase: 6,
  leanMost: 0.32,
  leanEase: 4,
  gravity: 9.8,
  liftEase: 14,
  carSteer: 2,
});

export const GLOW = spec({
  shadow: spec({ alpha: 0.62, grow: 0.16, inner: 0.35, lift: 0.025 }),
  head: spec({ color: list(1, 0.93, 0.8), size: 0.34, night: 6, day: 1.6 }),
  tail: spec({ color: list(1, 0.07, 0.04), size: 0.26, night: 1.6, brake: 4.5, dayBrake: 1.7 }),
  pool: spec({ color: list(1, 0.9, 0.74), night: 0.5, near: 1.2, length: 13, wide: 3.1, lift: 0.03, scooter: 0.7 }),
});
