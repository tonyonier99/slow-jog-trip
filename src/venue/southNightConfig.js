const f = (spec) => Object.freeze(spec);
const pair = (a, b) => Object.freeze([a, b]);
const list = (...items) => Object.freeze(items.map((item) => (typeof item === "object" ? Object.freeze(item) : item)));
const look = (tint, roughness, extra = {}) => f({ tint, roughness, metalness: 0, weather: null, ...extra });

const FLAT_ROUGH = 0.9;
export const NIGHT_LOOK = f({
  nightWood: look(0x6f5a48, FLAT_ROUGH),
  nightPole: look(0x9a958a, FLAT_ROUGH),
  nightSteel: look(0x5a4038, FLAT_ROUGH),
  nightWire: look(0x141416, FLAT_ROUGH),
  nightBlack: look(0x1c1c1f, FLAT_ROUGH),
  nightYellow: look(0xe0a808, FLAT_ROUGH),
  nightPink: look(0xd9a3a0, FLAT_ROUGH),
  nightLamp: look(0xd98f86, FLAT_ROUGH),
  nightGrey: look(0x9d9da0, FLAT_ROUGH),
  nightSmoke: look(0x3c3d42, FLAT_ROUGH),
  nightNavy: look(0x343c4c, FLAT_ROUGH),
  nightPale: look(0xc9c7c4, FLAT_ROUGH),
  nightRed: look(0xa8322c, FLAT_ROUGH),
});

export const NIGHT_BRICK = f({
  look: look(0xf6eee0, 0.9, { texture: "whitewashed_brick", meters: 1.7, gain: 1.75 }),
  fields: list(
    list(271.4, 1.4, 3.6, 3.0, list(1.0, 0.42, 0.52)), list(275.9, 0.85, 1.5, 0.95, list(0.78, 0.14, 0.12)), list(277.4, 1.75, 0.9, 0.4, list(0.9, 0.86, 0.82)), list(278.0, 1.1, 0.7, 0.35, list(0.8, 0.5, 0.66)),
    list(281.2, 1.6, 1.5, 0.62, list(0.95, 0.62, 0.08)), list(283.2, 1.2, 0.9, 0.6, list(0.62, 0.55, 0.55)), list(284.9, 1.6, 1.3, 0.6, list(0.9, 0.66, 0.62)),
  ),
  bite: f({ meters: 0.34, depth: 0.75 }), flake: f({ meters: 0.07, from: 0.66, to: 0.72 }), grime: f({ high: 0.5, depth: 0.45 }),
});

export const NIGHT_GLOW = f({ at: pair(-271.5, 279), reach: 6.5, fade: 14, color: Object.freeze([1.0, 0.86, 0.68]), wall: 0.46, goods: 0.36, road: 0.42 });
export const NIGHT_LIGHTS = list(f({ at: pair(-267.2, 278.8), y: 9.4 }));

export const NIGHT_LEDGE = f({ z: pair(272, 286), high: 1.12, out: 0.14, cap: 0.05, planter: f({ z: pair(280.4, 282.6), high: 0.62, out: 0.42 }) });
export const NIGHT_WALL_X = f({ line: Object.freeze([pair(-270, 272), pair(-269.3, 286)]), half: 0.15 });

export const NIGHT_POLES = f({
  wood: f({ at: pair(-268.6, 285.0), radius: pair(0.19, 0.14), high: 9.2, sides: 10, arm: f({ y: 8.5, long: 1.7, size: 0.1 }), box: f({ y: 3.0, size: list(0.34, 0.95, 0.3) }) }),
  slim: f({ at: pair(-268.9, 284.1), radius: 0.055, high: 5.2, arm: f({ y: 3.35, reach: 0.85 }), shade: f({ radius: 0.27, high: 0.13, bulb: 0.13, tall: 0.24 }) }),
  concrete: f({ at: pair(-270.75, 284.9), radius: pair(0.2, 0.15), high: 9.6, sides: 14, bands: f({ from: 0.55, to: 1.75, every: 0.2 }) }),
  wires: list(f({ y: 8.6, side: -0.7 }), f({ y: 8.6, side: 0 }), f({ y: 8.6, side: 0.7 }), f({ y: 7.2, side: 0.1 }), f({ y: 6.9, side: 0.1 })), wire: 0.022, sag: 0.35, steps: 8,
  far: list(f({ y: 8.6, side: -0.7, to: list(-270.6, 7.6, 258) }), f({ y: 8.6, side: 0, to: list(-270.4, 7.5, 258) }), f({ y: 7.2, side: 0.1, to: list(-270.2, 6.3, 258) }), f({ y: 6.9, side: 0.1, to: list(-270.2, 6.0, 258) })),
});

export const NIGHT_CART = f({ at: pair(-270.75, 275.35), yaw: 0.1, size: list(0.55, 0.66, 0.98), lift: 0.2, lid: list(0.66, 0.2, 1.24), wheel: 0.15, sign: f({ post: 1.98, plate: list(0.02, 0.29, 0.25) }), rows: 4 });
export const NIGHT_RACK = f({
  at: pair(-270.95, 279.1), wide: 1.95, rails: list(f({ y: 1.95, x: 0.18 }), f({ y: 1.02, x: -0.2 })), tube: 0.03, shelf: f({ y: 1.0, size: list(0.42, 0.06, 1.5) }),
  coat: f({ wide: 0.5, tall: 0.78, thick: 0.13, sleeve: 0.13 }),
  upper: list("nightGrey", "nightBlack", "nightNavy", "nightPale"), lower: list("nightBlack", "nightPale", "nightSmoke", "nightGrey", "nightBlack"), caps: list("nightGrey", "nightBlack", "nightBlack", "nightPale"),
});
export const NIGHT_TABLE = f({ at: pair(-271.0, 282.2), size: list(0.62, 0.03, 1.15), high: 0.76, leg: 0.025, goods: 14, salt: 641 });

export const NIGHT_GROUND = f({ ring: Object.freeze([pair(-273.0, 272), pair(-270.05, 272), pair(-269.35, 286.2), pair(-269.3, 291), pair(-272.3, 291)]), lift: 0.082, red: Object.freeze([pair(-271.9, 272.2), pair(-271.5, 290.8)]) });
export const NIGHT_STOPS = list(f({ x: -270.95, z: 275.3, radius: 0.75 }), f({ x: -270.95, z: 278.6, radius: 0.55 }), f({ x: -270.95, z: 279.6, radius: 0.55 }), f({ x: -271.0, z: 282.2, radius: 0.65 }), f({ x: -270.75, z: 284.9, radius: 0.3 }));
