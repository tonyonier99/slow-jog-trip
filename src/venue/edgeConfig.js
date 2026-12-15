const span = (from, to) => Object.freeze({ from, to });

export const RAILING = Object.freeze({
  post: Object.freeze([0.18, 1.1, 0.18]),
  cap: 0.02,
  postEvery: 2,
  rails: Object.freeze([0.3, 0.65, 1]),
  pipe: 0.06,
  gateGap: 0.4,
  minPosts: 2,
  radius: 0.3,
  stopEvery: 1,
});

export const PALISADE = Object.freeze({
  height: 1.5,
  curb: Object.freeze([0.28, 0.22]),
  postEvery: 2.5,
  post: 0.08,
  rail: 0.06,
  railLifts: Object.freeze([0.12, 1.38]),
  bars: Object.freeze({ color: 0x8d969b, pitch: 0.125, wire: 0.2, far: Object.freeze([0.25, 0.6]), opacity: 1, roughness: 0.5, metalness: 0.55, diagonal: false, bars: true }),
  radius: 0.35,
  stopEvery: 1,
});

export const WALK = Object.freeze({
  pavers: Object.freeze({ texture: "concrete_pavers", tint: 0xb4b4b0, tile: 1.8, roughness: 0.9 }),
  lift: 0.055,
  edgeFromLane: 2.5,
  width: 4.2,
  kerb: Object.freeze({ width: 0.18, height: 0.14 }),
  plazaReach: 2.5,
  trees: Object.freeze({ offset: 5.4, every: 9, clear: 1.6, frontageGrow: 4 }),
});

export const STAND_BACK = Object.freeze({
  face: 11.2,
  wingFace: 11.5,
  skin: Object.freeze({ proud: 0.1, height: 3.1 }),
  band: Object.freeze({ lift: 3.1, height: 1.2, proud: 0.28 }),
  lettering: Object.freeze({ text: "花蓮縣美崙田徑場", ground: 0xe2e0d8, ink: 0xb08a3e, share: 0.86, height: 0.8, gap: 0.01 }),
  shutter: Object.freeze({ from: 0.9, to: 5.2, height: 2.7, proud: 0.05, housing: Object.freeze([0.4, 0.38]) }),
  entry: Object.freeze({ from: -5.6, to: -0.6, steps: 5, rise: 0.15, tread: 0.32, door: Object.freeze([3.2, 2.5]), lintel: Object.freeze([0.2, 0.12, 0.08]) }),
  vending: Object.freeze({ x: 0.1, size: Object.freeze([1, 1.85, 0.8]), glass: Object.freeze([0.62, 1.1]), glassShift: 0.12, glassLift: 0.3, band: Object.freeze([0.82, 0.12]) }),
  pilasters: Object.freeze({ count: 5, width: 0.6, proud: 0.35, top: 12.4 }),
  eave: Object.freeze({ span: 32, from: 10.7, depth: 2.2, lift: 13.2, thick: 0.32, fascia: 0.55, rafterEvery: 1.3, rafter: Object.freeze([0.24, 0.6]) }),
  planters: Object.freeze([span(8, 20), span(-20, -8)]),
  planter: Object.freeze({ depth: 0.9, height: 0.42, rim: 0.12, shrubEvery: 1.6, shrubScale: 0.62, tints: Object.freeze([0x5f7a3e, 0x6b8442, 0x56703a]) }),
});

export const EDGE = Object.freeze({
  meilun: Object.freeze({
    railings: Object.freeze([
      Object.freeze({ from: 84, to: 186, offset: 32.4, lift: 0 }),
      Object.freeze({ from: 306, to: 398.2, offset: 32.4, lift: 0 }),
    ]),
    terraceRails: true,
    palisade: Object.freeze({ from: Object.freeze([-95, 53.76]), to: Object.freeze([95, 53.76]) }),
    lane: Object.freeze({ name: "民權路", class: "lane", beyond: 42 }),
    standBack: 0,
  }),
});
