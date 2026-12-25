const list = (...items) => Object.freeze(items);

const WHITE = 0xeceef0;

export const STAND_END = Object.freeze({
  wall: Object.freeze({ x: 35.2, thick: 0.22, color: WHITE, tops: list(list(11.5, 6.6), list(6.4, 4.75), list(3.9, 4), list(2.2, 3.55), list(0, 3.2)) }),
  stair: Object.freeze({ x: list(37.35, 38.2), foot: 14.1, count: 9, rise: 0.183, run: 0.36, material: "stairBlue", side: WHITE }),
  parapet: Object.freeze({ x: list(38.2, 38.85), foot: 14.15, low: 0.25, high: 2.45, color: WHITE }),
  landing: Object.freeze({ x: list(35.3, 38.2), z: list(8.4, 10.86), rail: Object.freeze({ height: 0.95, lifts: list(0.45, 0.95), pipe: 0.05 }), down: Object.freeze({ count: 9, run: 0.3 }) }),
  low: Object.freeze({ x: list(38, 43.8), z: 3.2, thick: 0.22, height: 1.5, color: WHITE }),
  gate: Object.freeze({ x: list(40.5, 42.5), z: 13.9, height: 0.85, post: list(0.28, 1), bars: 14, bar: 0.035, frame: 0.06, metal: "steel", postLook: "concrete" }),
  floors: list(Object.freeze({ x: list(35.5, 43), z: list(6.4, 16.5), rise: 0.075, material: "islandKerb" }), Object.freeze({ x: list(38.9, 43.8), z: list(3.4, 6.4), rise: 0.07, color: 0xb0645a })),
  boards: list(Object.freeze({ x: 44.6, z: 5.4, size: list(0.9, 1.35), lift: 0.35 }), Object.freeze({ x: 48, z: 5, size: list(1.5, 1.1), lift: 0.35 })),
  board: Object.freeze({ color: 0x1f7a4f, line: 0x9fc7b2, thick: 0.06, leg: 0.06 }),
});
