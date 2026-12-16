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

export const STONE_WALL = Object.freeze({ material: "rock", cap: Object.freeze([0.55, 0.08]), radius: 0.35, stopEvery: 1 });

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
  median: Object.freeze({ kind: "green", edge: 2.9, every: 6, minWidth: 1.5, trees: Object.freeze({ step: 2, clear: 1.6 }) }),
  verge: Object.freeze({ reach: 2.75, depth: 1.5, clear: 10, shrubEvery: 1.1, shrubScale: 0.55, tints: Object.freeze([0x56763c, 0x6b8a45, 0x4f6b35]) }),
});

export const STAND_BACK = Object.freeze({
  face: 11.2,
  wingFace: 11.5,
  skin: Object.freeze({ proud: 0.1, height: 4.4 }),
  steps: Object.freeze({ count: 6, rise: 0.16, tread: 0.36, podium: 2.2 }),
  band: Object.freeze({ lift: 4.4, height: 1.25, proud: 0.35, grooves: Object.freeze([0.3, 0.62, 0.94]), groove: Object.freeze([0.025, 0.02]) }),
  lettering: Object.freeze({ text: "花蓮縣美崙田徑場", ground: null, ink: 0xb08a3e, share: 0.86, height: 0.8, gap: 0.01 }),
  shutter: Object.freeze({ width: 4, height: 2.9, proud: 0.05, housing: Object.freeze([0.4, 0.38]) }),
  portholes: Object.freeze({ xs: Object.freeze([-5, -3.2, 3.2, 5]), radius: 0.4, glass: 0.3, lift: 1.75, ring: 0.12, sides: 20 }),
  sign: Object.freeze({ x: 7.6, size: Object.freeze([0.62, 1.75, 0.14]) }),
  mural: Object.freeze({ low: 5.85, high: 11, inset: 0.15, frame: 0.16, proud: 0.14 }),
  columns: Object.freeze({ width: 0.75, proud: 0.4, back: 0.45, every: 5.6, low: 10.6 }),
  eave: Object.freeze({ span: 32, from: 10.7, depth: 2.2, lift: 13.2, thick: 0.32, fascia: 0.55, rafterEvery: 1.3, rafter: Object.freeze([0.24, 0.6]), material: "terraceShade" }),
  planters: Object.freeze([span(8, 20), span(-20, -8)]),
  planter: Object.freeze({ depth: 0.9, height: 0.42, rim: 0.12, shrubEvery: 1.6, shrubScale: 0.62, tints: Object.freeze([0x5f7a3e, 0x6b8442, 0x56703a]) }),
});

export const MOSAIC = Object.freeze({
  tile: 0.05,
  joint: 0.12,
  jitter: 0.2,
  patchScale: 0.6,
  roughness: 0.62,
  band: Object.freeze({ origin: Object.freeze([6, 2.4]), normal: Object.freeze([-0.34, 1]), half: 0.75, laneEvery: 0.19, wobble: 0.25, wobbleScale: 0.45 }),
  colors: Object.freeze({ green: 0x5a7848, greenDeep: 0x47633b, pale: 0xc9c6bc, grey: 0x9c978e, grout: 0xb3afa6 }),
});

export const EDGE = Object.freeze({
  meilun: Object.freeze({
    railings: Object.freeze([
      Object.freeze({ from: 84, to: 186, offset: 32.4, lift: 1.2, wall: Object.freeze([0.3, 1.2]) }),
      Object.freeze({ from: 306, to: 398.2, offset: 32.4, lift: 0 }),
    ]),
    terraceRails: true,
    palisade: Object.freeze({ from: Object.freeze([-95, 53.76]), to: Object.freeze([95, 53.76]) }),
    lane: Object.freeze({ name: "民權路", class: "lane", beyond: 42 }),
    areas: Object.freeze([Object.freeze({ kind: "lot", ring: Object.freeze([[-55.7, -98.9], [-103.4, -47.6], [-133.8, -75.9], [-86.1, -127.1], [-55.7, -98.9]].map((point) => Object.freeze(point))), lowCars: false })]),
    standBack: 0,
    stoneWalls: Object.freeze([Object.freeze({ line: Object.freeze([Object.freeze([25.2, -202.8]), Object.freeze([-37.5, -122.8])]), size: Object.freeze([0.45, 1.25]), hedge: 0.9 })]),
  }),
});
