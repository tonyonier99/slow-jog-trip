const list = (items) => Object.freeze(items.map((item) => Object.freeze(item)));

export const MINNAN_LOOK = Object.freeze({
  redBrick: Object.freeze({ texture: "church_bricks_03", tint: 0xffc8b4, meters: 2.6 }),
  clayTile: Object.freeze({ texture: "clay_roof_tiles_02", tint: 0xb0623c, meters: 2.4 }),
  granite: Object.freeze({ texture: "granite_tile_04", tint: 0xe2dfd8, meters: 1.8 }),
  cream: Object.freeze({ texture: "white_stucco_02", tint: 0xa79d86, meters: 2.4 }),
  ridge: Object.freeze({ tint: 0x8f887c, roughness: 0.85 }),
  glaze: Object.freeze({ tint: 0x2f6e58, roughness: 0.35 }),
  doorRed: Object.freeze({ tint: 0x7c1f1a, roughness: 0.55 }),
});

const ROOF = Object.freeze({
  curve: 0.4,
  eaveLift: 0.25,
  ridgeLift: 0.75,
  power: 2.4,
  steps: Object.freeze([8, 16]),
  edge: Object.freeze({ glaze: 0.1, fascia: 0.16 }),
  ridge: Object.freeze({ size: Object.freeze([0.3, 0.62]), cap: Object.freeze([0.38, 0.1]), reach: 0.96 }),
  tail: Object.freeze({ length: 1.9, rise: 1.5, power: 1.7, steps: 5, root: 0.6, from: Object.freeze([0.26, 0.5]), to: Object.freeze([0.05, 0.07]), split: 0.16 }),
  verge: Object.freeze({ size: Object.freeze([0.34, 0.24]), lift: 0.1, inset: 0.17 }),
  dragon: Object.freeze({ from: 0.1, to: 0.5, wave: 0.2, waves: 1.5, lift: 0.34, size: Object.freeze([0.16, 0.2]), steps: 10, head: Object.freeze([0.36, 0.3, 0.2]), headLift: 0.22 }),
  finial: list([[0.02, 0], [0.26, 0.08], [0.3, 0.25], [0.12, 0.42], [0.18, 0.55], [0.2, 0.68], [0.06, 0.82], [0.02, 0.95]]),
  wall: Object.freeze({ steps: 12, gap: 0.05 }),
});

const LANTERN = Object.freeze({
  points: 10,
  neck: 0.4,
  bulge: 0.6,
  cap: Object.freeze([0.42, 0.07]),
  tassel: Object.freeze([0.025, 0.28]),
  cord: Object.freeze([0.012, 0.3]),
  sides: 12,
});

const CHENGHUANG = Object.freeze({
  platform: 0.45,
  wall: Object.freeze({ inset: 0.34, thick: 0.45, pier: Object.freeze([0.62, 0.5]) }),
  frontHall: Object.freeze({ share: 0.48, base: 4.5, rise: 1.9 }),
  rearHall: Object.freeze({ overlap: 0.5, base: 5.3, rise: 2.3, link: 0.2 }),
  porch: Object.freeze({ eave: 1.25, depth: 1.7, beam: Object.freeze([0.34, 0.26]), beamTop: 4.1, frieze: Object.freeze([0.24, 0.1]), ceiling: 0.1 }),
  columns: Object.freeze({ at: Object.freeze([-1.9, 1.9]), radius: 0.24, base: Object.freeze([0.7, 0.3]), capital: Object.freeze([0.56, 0.24]), sides: 16 }),
  doors: list([
    { x: 0, size: [2.4, 3.1] },
    { x: -4.9, size: [1.4, 2.7] },
    { x: 4.9, size: [1.4, 2.7] },
  ]),
  door: Object.freeze({ frame: 0.16, proud: 0.12, leaf: 0.06, gap: 0.03 }),
  windows: Object.freeze({ at: Object.freeze([-3.05, 3.05]), sill: 1.3, size: 1.15, bars: 5, bar: 0.045, frame: 0.12, proud: 0.1 }),
  dado: Object.freeze({ height: 1.1, proud: 0.04 }),
  frontWall: 0.3,
  plaque: Object.freeze({ text: "廟隍城海霞", size: Object.freeze([2.9, 0.66]), tilt: 0, proud: 0.06 }),
  lanterns: Object.freeze({ count: 9, span: 0.86, top: 3.5, radius: 0.3, height: 0.56, forward: 0.32 }),
  censer: Object.freeze({
    fromFront: 0.55,
    bowl: list([[0.05, 0.5], [0.34, 0.55], [0.52, 0.8], [0.56, 1.05], [0.5, 1.2], [0.58, 1.26], [0.58, 1.32], [0.44, 1.32]]),
    legs: 3,
    leg: Object.freeze([0.07, 0.56, 0.36]),
  }),
});

const FAZHU = Object.freeze({
  ground: Object.freeze({
    height: 4.4,
    inset: 0.3,
    passage: 4.5,
    pier: Object.freeze([0.9, 0.28]),
    door: Object.freeze({ size: Object.freeze([2, 2.9]), frame: 0.14, gap: 0.04 }),
    sideDoor: Object.freeze([1.6, 2.5]),
    lintel: 0.5,
    beams: 3,
    beam: Object.freeze([0.36, 0.3]),
    lanterns: 5,
    lanternInset: 0.9,
    plaque: Object.freeze({ text: "廟公主法", size: Object.freeze([3, 0.72]), tilt: 0, drop: 0.62 }),
  }),
  floors: Object.freeze({
    count: 3,
    height: 3.5,
    setback: 1.4,
    side: 0.6,
    sideWindow: Object.freeze({ size: Object.freeze([1.3, 1.5]), sill: 1, count: 3 }),
    slab: 0.26,
    rail: Object.freeze({ height: 1, top: Object.freeze([0.14, 0.12]), baluster: Object.freeze([0.1, 0.16]), spacing: 0.42, inset: 0.12 }),
    column: 0.2,
    columns: 6,
    opening: Object.freeze([2, 2.5]),
    beam: Object.freeze([0.3, 0.24]),
    skirt: Object.freeze({ reach: 0.95, drop: 0.5, edge: 0.1 }),
  }),
  top: Object.freeze({ height: 3.6, base: 0.2, rise: 3, upper: Object.freeze({ share: 0.56, depthShare: 0.72, lift: 1.5, rise: 2.2, wall: 0.2 }) }),
  plaque: Object.freeze({ text: "法主公廟", size: Object.freeze([0.95, 3.3]), tilt: 0, floor: 1, proud: 0.2 }),
  lanterns: Object.freeze({ perBay: 2, radius: 0.24, height: 0.44 }),
  panel: 0.08,
});

export const MINNAN_SHAPES = Object.freeze({ roof: ROOF, lantern: LANTERN, chenghuang: CHENGHUANG, fazhu: FAZHU });
