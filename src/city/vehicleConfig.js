// 規則見 docs/技術規範.md 第 9 節第 66 條。
const tiers = (...list) => Object.freeze(list.map(([level, upTo = Infinity]) => Object.freeze({ level, upTo })));
const dims = (length, width, weight) => Object.freeze({ length, width, weight });

export const VEHICLES = Object.freeze({
  file: "assets/models/vehicles/vehicles.glb",
  atlas: "vehicle_atlas",
  cars: Object.freeze({ sedan: dims(4.6, 1.78, 0.36), hatch: dims(4.0, 1.72, 0.22), suv: dims(4.55, 1.84, 0.27), truck: dims(4.7, 1.69, 0.15) }),
  scooters: Object.freeze({ scooter: dims(1.9, 0.72, 0.62), scooter_round: dims(1.8, 0.7, 0.38) }),
  levels: Object.freeze({
    car: Object.freeze({ high: tiers([0, 12], [1, 45], [2]), low: tiers([0, 8], [2]) }),
    scooter: Object.freeze({ high: tiers([0, 8], [1, 24], [2]), low: tiers([0, 5], [2]) }),
  }),
  truckTints: Object.freeze([0x2c5a9c, 0x2a5398, 0x3567ad, 0x26497f, 0x2c5a9c, 0xe6e6e2]),
  scooterTints: Object.freeze([0xe9e9e6, 0xe9e9e6, 0x1c1d20, 0x2a2b2e, 0x8e9196, 0xb9bcc0, 0x9a2a22, 0x24324a, 0x3e5a46, 0xd8d2c2, 0x5b6068]),
  shadow: Object.freeze({ opacity: 0.85, reach: Object.freeze({ high: 70, low: 40 }), car: 4.6, scooter: 1.9 }),
  plate: Object.freeze({ variants: 8, from: 0.125, to: 0.25, step: 0.125 }),
  salt: 6601,
});
