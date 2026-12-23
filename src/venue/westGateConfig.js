// 見 docs/技術規範.md 第 9 節第 172 條、第 205 條「路口鋪面」。
const at = (x, z) => Object.freeze([x, z]);
const line = (...points) => Object.freeze(points.map(([x, z]) => at(x, z)));
const look = (tint, roughness, extra = {}) => Object.freeze({ tint, roughness, metalness: 0, weather: null, ...extra });
const PLAIN = 0.85;
const plain = (tint) => look(tint, PLAIN);
const paint = (tint) => look(tint, PLAIN, { flat: true });

export const WEST_LOOK = Object.freeze({
  westBrick: look(0xb26a55, 0.9, { texture: "brick_4", meters: 1.6, gain: 1.1, flat: true }),
  westTile: look(0xa4b0bd, 0.9, { texture: "concrete_pavers", meters: 1.8, gain: 1.35, flat: true }),
  westSett: look(0xb9afa4, 0.9, { texture: "concrete_pavers", meters: 1.9, gain: 1.6, flat: true }),
  westForecourt: look(0xd2c0ac, 0.9, { texture: "concrete_pavers", meters: 2.2, gain: 1.75, flat: true }),
  westGranite: look(0xf6dfcf, 0.85, { texture: "granite_tile_04", meters: 2.4, gain: 2.9, weather: "masonry" }),
  westWallStone: look(0xf0e6d2, 0.9, { texture: "large_sandstone_blocks", meters: 1.6, gain: 4.4 }),
  westRed: paint(0xb03a36),
  westGreen: paint(0x3f9c78),
  westLine: paint(0xe4e2d8),
  westLane: paint(0xe2b62c),
  // 見第 225 條「材質」：跟街角的抹灰牆同一張貼圖，才會併成一次繪製。
  westCurb: look(0xd2cec2, 0.9, { texture: "white_stucco_02", meters: 2.6, gain: 1.15, weather: "masonry" }),
  ...Object.fromEntries(Object.entries({
    westWhite: 0xe9e7de, westYellow: 0xe2b62c, westKerb: 0x99968e,
    westGroove: 0xa58d7e, westPane: 0x2f3a40, westFrame: 0x6f6a62, westSoil: 0x4a3c2c, westSteel: 0x8b8f91, westPoleBlue: 0x7d8c99,
    westBox: 0x86898c, westBoxDark: 0x7d7f86, westBoxTop: 0x93969a, westBlack: 0x1c1d1f, westLensOff: 0x3a3230, westBoard: 0x9ca69a,
    westSignRed: 0xb8262c, westTeal: 0x1f5a6b, westBlue: 0x3a8fcb, westWhiteWall: 0xe6e5e0,
    westWallGrey: 0x9f9c94, westDark: 0x2a2523, westPostTan: 0xb79a62, westShutter: 0x4a3f38, westCrate: 0xa9713c, westRedPaint: 0xa83a30,
    westPurple: 0x7a62a6, westPurpleDark: 0x3b2a5c, westOrange: 0xc7743a, westOrangeRed: 0xbb4f2c, westBrickRed: 0x9c2f22, westNavy: 0x2c3f86,
    westYellowPaint: 0xe3b23a, westLeaf: 0x5f8c46, westSky: 0x4f86b4, westSkyPale: 0x9fbccf, westRedMetal: 0x6b1f22, westRedDark: 0x4c1517,
    westPink: 0xd98088, westPaneGreen: 0x9db59a, westRust: 0x6d4a3c, westLime: 0x7fae35,
  }).map(([key, tint]) => [key, plain(tint)])),
});

// 貼地的面不投影。
export const WEST_SHADELESS = Object.freeze(["westBrick", "westTile", "westSett", "westRed", "westGreen", "westLine", "westLane", "westForecourt", "westKerb", "westSoil", "westGroove"]);

const SOUTH_RED = line([-300, 235.65], [-290.7, 235.6], [-288.3, 235.7], [-286.1, 235.55], [-284.5, 235.8], [-283.2, 236.7], [-282.1, 238.5], [-281.95, 239.65], [-281.6, 244], [-280.9, 250.9], [-277.9, 292.3]);
const NORTH_RED = line([-281.5, 204], [-282.7, 216], [-282.9, 220.4], [-282.9, 222.6], [-283.3, 224.2], [-284.45, 226.0], [-285.2, 226.7], [-287, 227.15], [-290, 227.45], [-300, 227.8]);

// 見 docs/技術規範.md 第 9 節第 221 條：西門前路口到紀念碑是一整片柏油，跟馬路同一條柏油帶，看不到各條路的邊。
export const WEST_YARD = Object.freeze([Object.freeze({
  lift: 0.057,
  open: 30,
  ring: line([-282.4, 200], [-273.9, 200], [-274.0, 216.4], [-271.8, 218.5], [-271.8, 238.4], [-272.6, 246.3], [-273.2, 253], [-281.2, 253], [-282.2, 240], [-287.4, 236.2], [-287.4, 226.4], [-282.2, 222]),
})]);

export const WEST_GATE = Object.freeze({
  // 紅線漆在柏油上，後面是一條淺色緣石，再往裡是人行道；行進方向左手邊是車道。
  red: Object.freeze({ width: 0.13, y: 0.062, thick: 0.012, lines: Object.freeze([SOUTH_RED, NORTH_RED, line([-272.6, 292.3], [-273.2, 251.5], [-272.4, 246.2]), line([-273.7, 217.2], [-274.6, 204])]) }),
  kerb: Object.freeze({ look: "westKerb", back: 0.22, width: 0.55, height: 0.1, lines: Object.freeze([SOUTH_RED, NORTH_RED]) }),
  // 見 docs/技術規範.md 第 9 節第 221 條：紀念碑以東到校內車道是淺色鋪面（A01、A03），前面的柏油跟馬路同一種（WEST_YARD）。
  forecourt: Object.freeze({ lift: 0.058, rings: Object.freeze([line([-271.9, 218.4], [-265.3, 218.4], [-265.3, 228.6], [-258.0, 228.6], [-257.2, 236.9], [-271.9, 236.9])]) }),
  sidewalks: Object.freeze([
    Object.freeze({ look: "westTile", ring: line([-281.9, 200], [-283.0, 214], [-283.3, 222.8], [-284.0, 224.6], [-285.4, 226.1], [-287.2, 226.75], [-290, 227.05], [-300, 227.4], [-300, 221], [-283.6, 221], [-283.8, 200]) }),
    Object.freeze({ look: "westTile", ring: line([-300, 236.1], [-288.3, 236.15], [-286.1, 236.0], [-284.8, 236.2], [-283.6, 237.0], [-282.6, 238.7], [-282.1, 244], [-281.4, 250.9], [-278.4, 292.3], [-280.5, 292.3], [-281.1, 277], [-281.4, 268.5], [-282.9, 268.5], [-284.4, 250], [-285.2, 244], [-300, 244]) }),
    Object.freeze({ look: "westBrick", ring: line([-274.3, 200], [-273.8, 217.2], [-272.9, 218.4], [-268.5, 218.4], [-268.5, 200]) }),
    Object.freeze({ look: "westBrick", ring: line([-264.2, 238.3], [-271.4, 238.3], [-272.1, 246.2], [-272.9, 251.5], [-272.3, 290], [-268.6, 290], [-270.6, 251], [-264.2, 247.2]) }),
  ]),
  paving: Object.freeze({ lift: 0.066 }),
  // 人行道上的紅磚帶與轉角的淺色小方磚。
  inlays: Object.freeze([
    Object.freeze({ look: "westBrick", lift: 0.072, ring: line([-300, 237.1], [-287.3, 237.1], [-286.5, 238.0], [-286.5, 238.9], [-300, 238.9]) }),
    Object.freeze({ look: "westBrick", lift: 0.072, ring: line([-300, 226.3], [-289.0, 225.9], [-288.6, 224.6], [-300, 224.9]) }),
    Object.freeze({ look: "westSett", lift: 0.072, ring: line([-286.7, 236.7], [-285.3, 236.7], [-284.1, 237.4], [-283.3, 238.8], [-283.0, 240.6], [-284.6, 240.6], [-285.5, 239.0], [-286.7, 238.2]) }),
  ]),
  setts: Object.freeze({ look: "westSett", lift: 0.046, ring: line([-299.5, 228.6], [-287.2, 228.2], [-287.2, 234.8], [-299.5, 234.9]) }),
  paint: Object.freeze({ y: 0.062, thick: 0.012 }),
  // 斑馬線四角：先沿著行人走的方向（a 到 b），條紋跟車行方向平行。
  crossings: Object.freeze([
    Object.freeze({ corners: line([-287.0, 227.3], [-287.0, 235.3], [-283.5, 235.0], [-283.5, 226.6]) }),
    Object.freeze({ corners: line([-282.4, 217.5], [-273.9, 217.5], [-273.9, 221.6], [-282.5, 221.6]) }),
    Object.freeze({ corners: line([-281.2, 242.3], [-273.2, 246.7], [-273.5, 252.6], [-280.7, 248.2]) }),
  ]),
  crossing: Object.freeze({ bar: 0.45, gap: 0.45, rim: 0.1 }),
  centreLine: Object.freeze({ x: Object.freeze([-300, -288.4]), z: 231.6, width: 0.12, gap: 0.12 }),
  stopLine: Object.freeze({ x: Object.freeze([-288.1, -287.7]), z: Object.freeze([232.0, 234.7]) }),
});

export const WEST_WALK = Object.freeze([Object.freeze([-306, 222, -291, 242]), Object.freeze([-281, 290, -268.6, 322])]);

export const WEST_ROAD_WIDTHS = Object.freeze([
  Object.freeze({ start: at(-274.3, 292.3), next: at(-277.3, 250.9), laneWidth: 7 }),
  Object.freeze({ start: at(-284.9, 232.2), next: at(-277.1, 232.4), laneWidth: 9 }),
]);

const EAST = Object.freeze([1, 0]);
const keepOut = (x0, z0, x1, z1) => Object.freeze({ rect: Object.freeze([x0, z0, x1, z1]), back: EAST });
export const WEST_STALL_KEEP_OUT = Object.freeze([keepOut(-283, 110, -276, 207), keepOut(-274, 237, -268, 243)]);

const SIGNAL_NODE = at(-277.1, 232.4);
export const WEST_OWN_CROSSINGS = Object.freeze([at(-284.9, 232.2), at(-278.6, 220.3), at(-277.2, 247.2)]);

// 見第 205 條「號誌」：柱子改由 westStreet.js 畫，圖資的號誌點不再放通用燈柱。
export const WEST_SIGNALS = Object.freeze([Object.freeze({ point: SIGNAL_NODE, posts: Object.freeze([]) })]);

export const WEST_LAMP_SKIP = Object.freeze([Object.freeze({ name: null, rect: Object.freeze([-280, 222, -255, 246]) }), Object.freeze({ name: "逢甲路", rect: Object.freeze([-300, 222, -262, 246]) }), Object.freeze({ name: "文華路", rect: Object.freeze([-286, 214, -266, 250]) })]);

export const WEST_EXTRA_ROADS = Object.freeze([
  Object.freeze({ class: "lane", name: "逢甲路", oneway: false, laneWidth: 9, noStalls: true, line: Object.freeze([at(-300, 232.1), at(-284.9, 232.2)]) }),
]);
