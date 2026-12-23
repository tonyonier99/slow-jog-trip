const look = (color, roughness = 0.8, metalness = 0) => Object.freeze({ color, roughness, metalness });
const see = (color, opacity) => Object.freeze({ color, roughness: 1, metalness: 0, opacity });
const chain = (color) => Object.freeze({ color, chain: true });

export const SURROUND_LOOK = Object.freeze({
  white: look(0xf2f1ec, 0.6),
  steel: look(0x9aa1a6, 0.45, 0.6),
  hoopPole: look(0x2f5f9e, 0.6, 0.3),
  ink: look(0x1d1f22, 0.7),
  rim: look(0xe2571f, 0.5, 0.3),
  tape: look(0xf4f4f0, 0.7),
  antenna: look(0xd2322a, 0.6),
  concrete: look(0xb9b8b0, 0.95),
  wood: look(0x9a7650, 0.8),
  block: look(0xeeede8, 0.6),
  blockTop: look(0x2c59a8, 0.8),
  ropeRed: look(0xd2322a, 0.5),
  ropeBlue: look(0x2a63c4, 0.5),
  ropeYellow: look(0xf0c419, 0.5),
  ropeGreen: look(0x2f9a52, 0.5),
  ropeWhite: look(0xf4f4f0, 0.5),
  hoopNet: see(0xf2f2ee, 0.35),
  courtNet: see(0x202224, 0.6),
  fenceMesh: chain(0x34493d),
  wallMesh: chain(0x8f9a9f),
  steelDark: look(0x1f2426, 0.45, 0.6),
  fenceFrame: look(0x23352e, 0.55, 0.3),
  screen: look(0x2c5640, 0.95),
  // 規則見 docs/技術規範.md 第 9 節第 146 條（擋風布相鄰兩幅深淺略不同、深色包邊）。
  screenAlt: look(0x30604a, 0.95),
  screenHem: look(0x1f3a2c, 0.8),
});

export const SURROUND_FLAT = Object.freeze({
  courtLine: Object.freeze({ color: 0xf2f0ea, roughness: 0.8, width: 0.08, lift: 0.01 }),
  lotLine: Object.freeze({ color: 0xeeece4, roughness: 0.85, width: 0.12, lift: 0.01 }),
  deck: Object.freeze({ color: 0x9c968a, roughness: 0.9, lift: 0.022 }),
  arcSteps: 32,
});

export const COURT_LAYOUT = Object.freeze({
  minScale: 0.85,
  edge: 0.3,
  dropShare: 0.05,
  samples: 8,
  otherInset: 1,
});

export const BASKETBALL = Object.freeze({
  size: Object.freeze([28, 15]),
  runoff: Object.freeze([1, 1]),
  centreCircle: 1.8,
  basket: 1.575,
  key: Object.freeze({ width: 4.9, length: 5.8 }),
  freeThrow: 1.8,
  three: Object.freeze({ radius: 6.75, side: 0.9 }),
  noCharge: 1.25,
  hoop: Object.freeze({
    rim: 3.05,
    ringRadius: 0.235,
    ringTube: 0.012,
    rimFromBoard: 0.15,
    board: Object.freeze([1.8, 1.05, 0.03]),
    boardBottom: 2.9,
    square: Object.freeze([0.59, 0.45]),
    stroke: 0.05,
    net: Object.freeze([[0.235, 0], [0.19, -0.2], [0.15, -0.42]]),
    reach: 1.6,
    pole: Object.freeze({ radius: 0.09, height: 3.4 }),
    arm: 0.1,
    base: Object.freeze([0.6, 0.12, 0.6]),
    blocker: 0.35,
  }),
});

export const TENNIS = Object.freeze({
  size: Object.freeze([23.77, 10.97]),
  runoff: Object.freeze([5.5, 3.05]),
  singles: 8.23,
  service: 6.4,
  centreMark: 0.1,
  net: Object.freeze({ post: 0.914, postHeight: 1.07, middle: 0.914, postRadius: 0.04, tape: 0.06, strap: 0.05, blocker: 0.2 }),
  fence: Object.freeze({ height: 4, postEvery: 3, post: 0.05, rail: 0.05, blocker: 0.2, step: 0.8 }),
});

// 規則見 docs/技術規範.md 第 9 節第 35 條。
export const COURT_FENCES = Object.freeze({ meilun: Object.freeze({ sports: Object.freeze(["tennis", "basketball"]), height: 4.5, gates: Object.freeze([Object.freeze({ at: Object.freeze([215.3, -184.4]), width: 3.2 })]) }),
  // 見第 198 條「圍網」：open 是 [x0, z0, x1, z1]，中點落在裡面的邊不設圍網（籃球場相鄰幾塊之間與對著磚步道的東邊敞開）。
  fengchia: Object.freeze({ sports: Object.freeze(["tennis", "basketball", "multi", "volleyball"]), height: 5.6, heights: Object.freeze({ volleyball: 3.8 }), looks: Object.freeze({ mesh: "fenceMesh", frame: "fenceFrame" }), open: Object.freeze([Object.freeze([28, 74, 62, 101])]), gates: Object.freeze([Object.freeze({ at: Object.freeze([64.54, 79.5]), width: 2 })]) }) });

// 見 docs/技術規範.md 第 9 節第 175 條「人言北面圍網」：bare 是 [x0, z0, x1, z1]，B22 網球場南邊（車道側）只有黑色鐵網。
export const TENNIS_SCREEN = Object.freeze({ fengchia: Object.freeze({ height: 3.7, lift: 0.05, thick: 0.03, out: 0.06, bare: Object.freeze([Object.freeze([-92, 98, -10, 108]), Object.freeze([-36, 80, -32, 92])]), bareLooks: Object.freeze({ mesh: "fenceMesh", frame: "steelDark" }) }), meilun: Object.freeze({ height: 1.8, lift: 0.05, thick: 0.03, out: 0.06, sports: Object.freeze(["tennis", "basketball"]), panels: Object.freeze({ every: 2.5, hem: 0.07, seam: 0.05, proud: 2 }) }) });

export const VOLLEYBALL = Object.freeze({
  size: Object.freeze([18, 9]),
  runoff: Object.freeze([2, 2]),
  attack: 3,
  net: Object.freeze({ top: 2.43, depth: 1, half: 5, postOut: 1, postHeight: 2.55, postRadius: 0.05, tape: 0.07, antenna: Object.freeze([0.01, 1.8, 0.8]), blocker: 0.2 }),
});

export const POOL = Object.freeze({
  rectShare: 0.9,
  deck: 1.8,
  edgeGap: 0.25,
  lane: 2.5,
  rope: Object.freeze({ thick: 0.1, bead: 0.5, endZone: 5, colors: Object.freeze(["ropeGreen", "ropeBlue", "ropeBlue", "ropeYellow", "ropeYellow", "ropeBlue", "ropeBlue", "ropeGreen"]), end: "ropeRed", spacer: "ropeWhite" }),
  block: Object.freeze({ body: Object.freeze([0.32, 0.66, 0.36]), top: Object.freeze([0.5, 0.06, 0.6]), tilt: 0.17, fromEdge: 0.35, blocker: 0.4 }),
  ladder: Object.freeze({ gap: 0.5, height: 0.9, reach: 0.4, inWater: 0.15, tube: 0.045, fromEnd: 2 }),
});

export const LOT = Object.freeze({
  stall: Object.freeze([2.5, 5]),
  aisle: 6,
  parallel: Object.freeze([6, 2.5]),
  parallelBelow: 4.5,
  inset: 0.1,
});

export const BENCH_FACING = Object.freeze({ reach: 30 });

// 見 docs/技術規範.md 第 9 節第 133 條「走得穿的物件」：沒設定的城市照舊（球網只擋兩根柱、車只有頭尾兩個圓）。
export const NET_STOPS = Object.freeze({ fengchia: Object.freeze({ every: 0.35 }) });

// 見 docs/技術規範.md 第 9 節第 176 條「籃框圈」：籃框鐵圈的管面數與一圈的段數；沒列的場地照舊 6、28。
export const HOOP_RING = Object.freeze({ default: Object.freeze({ tubeSides: 6, segments: 28 }), meilun: Object.freeze({ tubeSides: 4, segments: 18 }) });

export const LOT_PARKED = Object.freeze({
  fengchia: Object.freeze({ car: 0.62, scooter: 0.18, bumpers: 3 }),
  // 規則見 docs/技術規範.md 第 9 節第 125 條（D03 對面停車場車多）。
  meilun: Object.freeze({ car: 0.4, scooter: 0.05 }),
  scooters: 3,
  scooterGap: 0.78,
  flip: 0.3,
  treeClear: 2.2,
  salt: 83,
});

export const LOT_CAR_LOOK = Object.freeze({
  tints: Object.freeze([0xd9dadb, 0xbfc2c4, 0x2a2c30, 0x6f7479, 0x1f2b44, 0x7a1f1f, 0xb4ab98, 0x3b4740, 0xe9e8e3, 0x4b4f54, 0xd5d0c4, 0x8e2f26]),
});

export const FAR_DETAIL = Object.freeze({ lowView: 120 });

// 車輛模型：Kenney Car Kit（CC0，https://kenney.nl/assets/car-kit）。
export const LOT_CAR = Object.freeze({
  folder: "assets/models/kenney_car_kit",
  bodyNode: "body",
  lowRange: 150,
  wheelPrefix: "wheel",
  models: Object.freeze({
    sedan: Object.freeze({ file: "sedan.glb", size: Object.freeze([4.3, 1.72, 1.42]), weight: 0.42 }),
    hatch: Object.freeze({ file: "hatchback-sports.glb", size: Object.freeze([3.95, 1.68, 1.4]), weight: 0.2 }),
    suv: Object.freeze({ file: "suv.glb", size: Object.freeze([4.4, 1.8, 1.68]), weight: 0.24 }),
    van: Object.freeze({ file: "van.glb", size: Object.freeze([4.4, 1.72, 1.9]), weight: 0.14 }),
  }),
  paint: Object.freeze({ minSaturation: 0.4, bands: 3, darkest: 0.78, roughness: 0.4, metalness: 0.08 }),
  glass: Object.freeze({ minValue: 0.85, color: 0x1f272d, roughness: 0.12, metalness: 0.3 }),
  cladding: Object.freeze({ minValue: 0.4, level: 0.7 }),
  trim: Object.freeze({ color: 0x26282b, roughness: 0.7 }),
  wheel: Object.freeze({ radius: 0.31, width: 0.2, segments: 12, inset: 0.06, roughness: 0.9 }),
});
