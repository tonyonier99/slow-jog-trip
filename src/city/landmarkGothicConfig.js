const f = Object.freeze;
const list = (items) => f(items.map((item) => f(item)));

export const GOTHIC_LOOK = f({
  sandstone: f({ texture: "red_sandstone_wall", tint: 0xe2a08e, meters: 3.2 }),
  carve: f({ texture: "red_sandstone_wall", tint: 0xeab2a0, meters: 1.6 }),
  glass: f({ tint: 0x1b2026, roughness: 0.4, metalness: 0.25 }),
  door: f({ texture: "dark_wooden_planks", tint: 0xd8b090, meters: 1.5 }),
  copper: f({ tint: 0x2c463e, roughness: 0.7, metalness: 0.2 }),
  slate: f({ tint: 0x3d4248, roughness: 0.7 }),
  roofTile: f({ texture: "clay_roof_tiles_02", tint: 0x8a5442, meters: 2.4 }),
});

const KIT = f({
  arcSegments: 6, ringSegments: 20, tubeSides: 4, point: 1, round: 0.5, ridge: 0.3,
  frame: 0.35, frameDepth: 0.45, sillOut: 1.6, glassProud: 0.04,
  mullion: f({ width: 0.22, depth: 0.3 }), traceryShare: 0.2, traceryAt: 0.42, traceryRing: 10,
  pinnacle: f({ radius: 0.45, shaft: 2.4, spire: 3.2, flare: 1.15 }),
  parapet: f({ height: 1.2, rail: 0.22, spacing: 0.9, baluster: 0.16, base: 1.4 }),
  string: f({ width: 0.24, depth: 0.28 }),
  rose: f({ rim: 0.42, bar: 0.13, depth: 0.4, middle: 0.62, hub: 0.24, petal: 0.12, petalAt: 0.8, segments: 32, hubSegments: 12, petalSegments: 10 }),
  wimperg: f({ blades: 0.7, bladeCount: 5, crocket: 0.45, crocketEvery: 1.3, crocketFrom: 0.12, oculus: 0.16, oculusAt: 0.42, finial: 0.8 }),
  portal: f({ step: 0.6, depth: 0.35, column: 0.16, columnSides: 6, doorShare: 0.92, gableBar: 0.5, gableDrop: 2.2, figure: f([0.34, 0.62, 0.26]), figureEvery: 1, trumeau: 0.5, register: 0.32, registers: 2 }),
  arcade: f({ share: 0.7, frame: 0.18, column: 0.14, columnShare: 0.7 }),
});

const FRONT = f({
  left: -28, right: 24.7, back: 35, face: 52, wall: 50.3, height: 66,
  porch: f({ x: f([-28, -24]), z: f([39.2, 48.6]), top: 14 }),
  buttress: f({ at: f([-22.6, -10, 6.65, 18.95]), steps: list([{ top: 22, proj: 3.6, width: 3.3 }, { top: 44, proj: 2.6, width: 2.9 }, { top: 66, proj: 1.6, width: 2.4 }, { top: 69, proj: 0.9, width: 1.6 }]), pinnacle: 1.3 }),
  portals: list([{ x: -16.3, width: 5.2, height: 10, rings: 3, gable: 19 }, { x: -1.65, width: 7, height: 13.5, rings: 4, gable: 26 }, { x: 12.8, width: 5.2, height: 10, rings: 3, gable: 19 }]),
  galleries: list([{ y: 22, height: 1.1, proj: 0.9 }, { y: 44, height: 0.9, proj: 0.9 }]),
  apostles: f({ y: 44.9, height: 3.4, spans: f([f([-21, -11.6]), f([-8.4, 5]), f([8.3, 17.3])]), count: f([6, 9, 6]) }),
  rose: f({ x: -1.65, y: 33.6, radius: 6.5, lights: 16, frame: 0.5 }),
  windows: list([
    { x: -18.6, y: 24.5, width: 3, height: 17, lights: 2 }, { x: -14, y: 24.5, width: 3, height: 17, lights: 2 },
    { x: 10.5, y: 24.5, width: 3, height: 17, lights: 2 }, { x: 15.1, y: 24.5, width: 3, height: 17, lights: 2 },
    { x: -18.6, y: 49.2, width: 3, height: 15.5, lights: 2 }, { x: -14, y: 49.2, width: 3, height: 15.5, lights: 2 },
    { x: -1.65, y: 49.2, width: 7.5, height: 15.5, lights: 4 },
    { x: 10.5, y: 49.2, width: 3, height: 15.5, lights: 2 }, { x: 15.1, y: 49.2, width: 3, height: 15.5, lights: 2 },
  ]),
  sideWindows: list([{ z: 43.5, y: 24.5, width: 3.6, height: 17, lights: 2 }, { z: 43.5, y: 49.2, width: 3.6, height: 15.5, lights: 2 }]),
  harp: f({ spacing: 0.95, proud: 0.75, spans: list([
    { from: -28, to: -24.3, bottom: 1, top: 21.5 }, { from: 20.7, to: 24.7, bottom: 1, top: 21.5 },
    { from: -28, to: -24.1, bottom: 23.2, top: 43.8 }, { from: -21.1, to: -11.5, bottom: 23.2, top: 43.8 },
    { from: 8.2, to: 17.4, bottom: 23.2, top: 43.8 }, { from: 20.5, to: 24.7, bottom: 23.2, top: 43.8 },
    { from: -28, to: -23.8, bottom: 48.4, top: 65.6 }, { from: -21.4, to: -11.2, bottom: 48.4, top: 65.6 },
    { from: -8.8, to: 5.4, bottom: 48.4, top: 65.6 }, { from: 7.9, to: 17.7, bottom: 48.4, top: 65.6 }, { from: 20.2, to: 24.7, bottom: 48.4, top: 65.6 },
  ]) }),
  sideHarp: f([f([23.2, 43.8]), f([48.4, 65.6])]),
  house: f({ x: 14, z: 42, size: f([6, 3.4, 7]), rise: 2.4 }),
});

const TOWER = f({
  x: -16.3, z: 43.5, base: 66, top: 100, radius: 6.6,
  window: f({ y: 70, width: 2.6, height: 21, lights: 2 }),
  gable: f({ y: 93.5, base: 4.2, rise: 5.2, bar: 0.35, depth: 0.5 }),
  turret: f({ out: 1.0, radius: 1.25, core: 0.35, top: 103, colonnettes: 6, colonnette: 0.1, bands: 9, band: 0.22, turns: 4, steps: 10, tread: f([0.35, 0.18]), cap: 4.5 }),
  spire: f({ base: 100, top: 136.5, levels: 8, from: 5.6, to: 0.7, core: 0.5, post: f([0.55, 0.32]), postShare: 0.82, cap: 1.2, capRise: 0.55, bar: f([0.32, 0.28]) }),
  lantern: f({ radius: 1.1, height: 2.6, cap: 3.2, cross: f([0.22, 2.4, 1.3, 0.6]) }),
});

const NAVE = f({
  axis: -0.85, from: -0.5, to: 35, bays: 7, half: 8.5, height: 32, rise: 9, eave: 0.6,
  aisle: f({ half: 21.5, height: 19, rise: 3 }),
  pier: f({ out: 29.35, width: 1.6, split: 26, inner: 26.5, outer: 12, pinnacle: 1.3, ledge: 1.0 }),
  flyers: list([{ from: f([24.4, 25.5]), to: f([8.5, 30.6]), size: f([0.7, 0.9]) }, { from: f([24.4, 21.4]), to: f([8.5, 25.2]), size: f([0.6, 0.8]) }]),
  clerestory: f({ y: 23, width: 3.5, height: 8.4, lights: 4 }),
  aisleWindow: f({ y: 4.5, width: 3.3, height: 11, lights: 3 }),
  topPinnacle: 0.9,
});

const TRANSEPT = f({
  from: -25, to: -0.5, north: -37.5, south: 36.9, height: 30, rise: 11, eave: 0.5, gableThick: 0.6,
  rose: f({ y: 22.5, radius: 3.4, lights: 12, frame: 0.35 }),
  doors: f({ width: 2.6, height: 6, apart: 3.6, rings: 2 }),
  window: f({ y: 10.5, width: 2.2, height: 7, lights: 1 }),
  faceWindows: f({ west: f([-33, -27, 27, 32.5]), east: f([31, 34.5]) }),
  corner: f({ width: 2.2, proj: 0.5, height: 31 }),
});

const CROSSING = f({
  x: -0.85, z: -12.75, radius: 8.4, base: 28, drum: 47, roof: 11.5,
  arcade: f({ y: 41, height: 4.6, count: 3, span: 5.6 }),
  window: f({ y: 33.5, width: 1.8, height: 5.5 }),
  cross: f([0.2, 2.2, 1.2]),
});

const EAST = f({
  choir: f({ half: 11, from: -54.7, to: -25, height: 24, rise: 9, window: f({ y: 9, width: 2.6, height: 8 }), rose: f({ y: 26.5, radius: 2.6, lights: 8, frame: 0.3 }) }),
  sides: list([{ x: f([-21.8, -11.85]), z: f([-54.7, -25]), height: 15, rise: 3 }, { x: f([10.15, 18.4]), z: f([-54.7, -25]), height: 15, rise: 3 }]),
  annexes: list([
    { x: f([-39.8, -21.8]), z: f([-44, -25]), height: 14, pitch: 0.75 },
    { x: f([-36.1, -25.2]), z: f([-52.9, -44]), height: 12, pitch: 0.9 },
    { x: f([18.4, 28.1]), z: f([-41.5, -25]), height: 14, pitch: 0.75 },
    { x: f([25.8, 28.1]), z: f([-49.5, -41.5]), height: 13, pitch: 0.75 },
    { x: f([28.1, 39.6]), z: f([-54.8, -39.7]), height: 15, pitch: 0.75 },
  ]),
  annexWindow: f({ y: 4, width: 1.8, height: 5, spacing: 5.5 }),
});

const CHURCH = f({
  axis: -2.45,
  hall: f({ west: -18.1, east: 13.3, from: -16.7, to: 20.5, height: 18.5, rise: 15, eave: 0.7, bays: 6 }),
  choir: f({ x: f([-18.4, 4.0]), z: f([-25, -16.7]), height: 17, rise: 10, thick: 0.5 }),
  buttress: f({ width: 1.2, proj: 1.0, height: 15, pinnacle: 0.8 }),
  window: f({ y: 4.5, width: 2.6, height: 11, lights: 2 }),
  chapel: f({ x: f([13.3, 19.6]), z: f([-10, 4]), height: 11, pitch: 0.8 }),
  sacristy: f({ x: f([-17.4, -11.3]), z: f([-32, -25]), height: 8, pitch: 0.8 }),
  apse: f({ x: -0.9, z: -25, radius: 4.4, height: 15, rise: 5, faces: f([3, 4, 5]), window: f({ y: 4, width: 1.6, height: 8.5 }) }),
  front: f({ west: -15.5, east: 9.7, from: 20.5, to: 31.0, height: 21, rise: 4 }),
  tower: f({ x: -2.9, z: 24.8, half: 6.2, height: 37, roof: 7.5, band: f([0.5, 0.35]), bands: f([21, 29]), lombard: f({ spacing: 0.8, size: 0.3, pilaster: 0.9 }),
    belfry: f({ y: 29.8, width: 1.5, height: 5, apart: 2.3 }), rose: f({ y: 15, radius: 2.6, lights: 8, frame: 0.3 }),
    door: f({ width: 3.2, height: 6.5, rings: 3 }), sideWindow: f({ y: 9, width: 1.6, height: 5, apart: 9 }) }),
  octagon: f({ x: -7.2, z: -20.85, radius: 3.0, base: 22, height: 16, spire: 9, window: f({ y: 30.5, width: 1.3, height: 5 }), cross: f([0.15, 1.6, 0.9]) }),
});

export const GOTHIC_SHAPES = f({ kit: KIT, front: FRONT, tower: TOWER, nave: NAVE, transept: TRANSEPT, crossing: CROSSING, east: EAST, church: CHURCH });
