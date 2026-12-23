// 摩斯門：在文華創意中心中段開出的通道。座標系：x 沿大樓往南、z 往文華路（外）為正，原點在缺口中心的臨街牆面上；y 是離校內地面（0）的高度。
// 規則見 docs/技術規範.md 第 9 節第 80、121、123、149、151 條；本檔的外觀與尺寸以第 164 條「摩斯門專屬建模」為準。
const at = (x, z) => Object.freeze([x, z]);
const pair = (a, b) => Object.freeze([a, b]);
const list = (...items) => Object.freeze(items.map((item) => Object.freeze(item)));

export const MOS_GATE = Object.freeze({
  gap: 10,
  street: -8.3,
  south: 15.5,
  steps: Object.freeze({ count: 5, rise: 0.14, run: 0.55, from: 4.05, nose: 0.03, left: -3.72, lip: 0.045, riser: "mosRiser" }),
  plaza: Object.freeze({ cell: 0.6, major: 4, majorLine: 0.24, skin: 0.02, thick: 0.01, look: "mosSett" }),
  inner: Object.freeze({ count: 4, rise: 0.14, run: 0.36, front: -0.8, back: -6.5 }),
  walkable: true,
  edgeStop: Object.freeze({ every: 0.8, radius: 0.3 }),
  walls: Object.freeze({ door: 8.2 }),
  shutter: Object.freeze({ z: -3.4, box: pair(0.5, 0.55), guide: 0.14, skirt: 0.35, column: 0.5 }),
  slats: Object.freeze({ every: 0.8, deep: 0.36, tall: 0.12, from: -0.4, to: -4.9 }),
  bridge: Object.freeze({ depth: 5.0, low: 4.3, beam: 0.65, glass: 2.9, cap: 0.6, over: 0.3, inset: 0.35, mullion: 1.25, bar: 0.06, transom: 0.05, transomAt: 0.62 }),
  canopy: Object.freeze({
    x: pair(-6.5, 37),
    z: pair(-0.8, 4.2),
    low: 9.7,
    high: 10.9,
    edge: pair(0.32, 0.5),
    girders: 14,
    girder: pair(0.2, 0.42),
    louver: Object.freeze({ every: 0.6, width: 0.26, thick: 0.02, tilt: 0.75, drop: 0.16 }),
  }),
  columns: list({ at: at(6.3, 3.0) }, { at: at(29.5, 3.4) }, { at: at(36.4, 3.4) }),
  column: Object.freeze({ radius: 0.27, sides: 14 }),
  braces: Object.freeze({ drop: 1.3, reach: 1.5, radius: 0.06, sides: 6 }),
  pier: Object.freeze({ at: at(-4.4, 3.6), size: pair(1.5, 1.5), joints: 1.15, joint: 0.025, frame: 0.06 }),
  sides: Object.freeze({ wall: 0.25 }),
  terrace: Object.freeze({ x: pair(-6.6, -17.5), z: pair(3.05, 4.25), y: pair(4.2, 5.0) }),
  cladding: list(
    { x: pair(-6.5, -8.3), z: pair(3.02, 3.32), y: pair(5.0, 15.0) },
  ),
  windows: list({ x: pair(-6.6, -7.9), z: 3.34, y: pair(6.0, 13.6) }),
  pots: list({ at: at(5.1, 5.4) }, { at: at(7.6, 5.3) }),
  pot: Object.freeze({ radius: 0.45, height: 0.75, sides: 14, shrub: Object.freeze({ scale: 0.5, lift: 0.62, length: 0.8 }) }),
  road: Object.freeze({
    kerb: Object.freeze({ z: 7.2, width: 0.16, x: pair(-26, 30) }),
    paint: Object.freeze({ y: 0.045, thick: 0.012 }),
    asphalt: Object.freeze({ z: pair(11.8, 16.8), x: pair(-38, 31) }),
    crossings: list(pair(12.9, 15.5), pair(23.7, 26.3)),
    crossing: Object.freeze({ z: pair(7.4, 16.6), bar: 0.5, gap: 0.9, lift: 0.022 }),
    stopLine: Object.freeze({ x: pair(8.2, 8.5), z: pair(12.1, 16.5) }),
  }),
  looks: Object.freeze({
    tile: "mosPaveBase", inlay: "mosBandFlat", step: "mosStair", concrete: "mosPier", bridge: "mosBridge", brick: "mosTile", soffit: "mosSoffit", joint: "mosJoint", old: "mosOldWall", hole: "mosHole", white: "mosSteelPale", glass: "mosGlass", roof: "roofGlass", dark: "mosInk",
    kerb: "mosRed", green: "mosGreen", line: "mosLine", orange: "mosOrange", sign: "mosSign", asphalt: "mosAsphalt", pot: "mosOldWall",
  }),
  stop: 0.15,
});

// 見 docs/技術規範.md 第 9 節第 164 條「對面騎樓」。
export const WENHWA_ARCADE_PROBE = Object.freeze({
  class: "lane",
  name: "文華路",
  oneway: false,
  ghost: true,
  noStalls: true,
  noPaint: true,
  width: 2.4,
  laneWidth: 2.4,
  line: list(at(-294.0, 2), at(-294.1, -40), at(-294.6, -55), at(-294.9, -65), at(-295.3, -85), at(-295.5, -96)),
});
