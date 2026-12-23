const tiers = (...list) => Object.freeze(list.map(([level, upTo = Infinity]) => Object.freeze({ level, upTo })));
const dims = (length, width, weight) => Object.freeze({ length, width, weight });

export const VEHICLES = Object.freeze({
  files: Object.freeze({ base: "assets/models/vehicles/vehicles_base.glb", close: "assets/models/vehicles/vehicles_close.glb" }),
  units: Object.freeze({ size: 4, uv: 4, tags: 16 }),
  atlas: "vehicle_atlas",
  bake: Object.freeze({
    map: Object.freeze({ high: "assets/models/vehicles/car_bake.webp", low: "assets/models/vehicles/car_bake_1k.webp" }),
    mask: Object.freeze({ high: "assets/models/vehicles/car_bake_mask.webp", low: "assets/models/vehicles/car_bake_mask_1k.webp" }),
    from: 2.9,
    painted: 0.4,
    shift: 3,
    anisotropy: 8,
  }),
  cars: Object.freeze({ sedan: dims(4.6, 1.78, 0.36), hatch: dims(4.0, 1.72, 0.22), suv: dims(4.55, 1.84, 0.27), truck: dims(4.7, 1.69, 0.15) }),
  scooters: Object.freeze({ scooter: dims(1.86, 0.74, 0.76), scooter_retro: dims(1.78, 0.74, 0.24) }),
  accessories: Object.freeze({ box: 0.16, helmetA: 0.14, helmetB: 0.1, screen: 0 }),
  pose: Object.freeze({
    yaw: 0.08,
    along: 0.09,
    leaning: Object.freeze({ share: 0.5, roll: -0.12 }),
    steer: Object.freeze({ unit: 16, middle: 8, reach: 7, step: 0.068, locked: 0.4, loose: 3, accessories: 4, parts: 3, pivot: Object.freeze([0.36, 0.95]), axis: Object.freeze([-0.42, 0.9075]) }),
  }),
  near: Object.freeze({
    high: Object.freeze({
      level: 0,
      behind: 4,
      margin: 0.22,
      shadowReach: 60,
      car: Object.freeze({ heroes: 1, reach: 8.5, casts: true }),
      scooter: Object.freeze({ heroes: 2, reach: 5, casts: true }),
    }),
  }),
  coat: Object.freeze({ roughness: 0.05, paint: 1, glossy: 0.8, glossyBelow: 0.2 }),
  dust: Object.freeze({ texture: "asphalt_02", color: 0x827a6e, tile: 0.55, from: 0.95, to: 0.12, low: 0.16, top: 0.05, rough: 0.35, contrast: Object.freeze([0.25, 0.75]) }),
  clear: Object.freeze({ edge: 0.75, power: 4 }),
  levels: Object.freeze({
    car: Object.freeze({ high: tiers([0, 12], [1, 45], [2]), low: tiers([0, 8], [2]) }),
    scooter: Object.freeze({ high: tiers([0, 0.5], [1, 25], [2, 60]), low: tiers([1, 0.5], [2, 30]) }),
  }),
  castShadow: Object.freeze({ car: true, scooter: false }),
  shared: Object.freeze({
    scooter: Object.freeze({
      high: Object.freeze({ 2: Object.freeze({ scooter_retro: "scooter" }) }),
      low: Object.freeze({ 2: Object.freeze({ scooter_retro: "scooter" }) }),
    }),
  }),
  truckTints: Object.freeze([0x2c5a9c, 0x2a5398, 0x3567ad, 0x26497f, 0x2c5a9c, 0xe6e6e2]),
  scooterTints: Object.freeze([0x1c1d20, 0x1c1d20, 0x2a2b2e, 0x24324a, 0x2d62a8, 0x5b6068, 0x8e9196, 0xc4c7ca, 0xc4c7ca, 0xf0f0ed, 0xf0f0ed, 0xf0f0ed, 0xb3281f, 0xb3281f, 0x3e5a46, 0x93b83c]),
  shadow: Object.freeze({ opacity: 0.85, reach: Object.freeze({ high: 70, low: 40 }), car: 4.6, scooter: 1.9 }),
  plate: Object.freeze({ variants: 8, columns: 4, from: 0.24, to: 0.635, across: 0.25, down: 0.125, sharpen: -1.0 }),
  paint: Object.freeze({ from: 0.4, to: 0.85, keep: 0.76 }),
  salt: 6601,
});
