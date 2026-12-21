// 摩斯門：在文華創意中心中段開出的通道。座標系：x 沿大樓往南、z 往文華路（外）為正，原點在缺口中心的臨街牆面上；y 是離校內地面（0）的高度。
// 規則見 docs/技術規範.md 第 9 節第 80、121、123、149、151 條；本檔的外觀與尺寸以第 164 條「摩斯門專屬建模」為準。
const at = (x, z) => Object.freeze([x, z]);
const pair = (a, b) => Object.freeze([a, b]);
const list = (...items) => Object.freeze(items.map((item) => Object.freeze(item)));

export const MOS_GATE = Object.freeze({
  gap: 10,
  street: -8.3,
  south: 15.5,
  depth: 5.7,
  steps: Object.freeze({ count: 5, rise: 0.14, run: 0.55, from: 12.45, nose: 0.05 }),
  plaza: Object.freeze({ cell: 0.6, line: 0.05, major: 6, majorLine: 0.28, skin: 0.02, thick: 0.004 }),
  inner: Object.freeze({ count: 2, rise: 0.165, run: 0.6, door: -5.75, landing: 1.4, ramp: 6.5, rampX: pair(0.3, 4.1) }),
  walkable: true,
  edgeStop: Object.freeze({ every: 0.8, radius: 0.3 }),
  walls: Object.freeze({ door: 8.2, thick: 0.55 }),
  shutter: Object.freeze({ box: pair(0.5, 0.55), guide: 0.14, skirt: 0.35 }),
  bridge: Object.freeze({ low: 4.3, beam: 0.65, glass: 2.9, cap: 0.6, over: 0.3, inset: 0.35, mullion: 1.25, bar: 0.06, transom: 0.05, transomAt: 0.62 }),
  canopy: Object.freeze({
    x: pair(-9.5, 23.5),
    z: pair(-0.8, 11.8),
    low: 9.7,
    high: 10.9,
    edge: pair(0.32, 0.5),
    girders: 8,
    girder: pair(0.2, 0.42),
    louver: Object.freeze({ every: 0.6, width: 0.26, thick: 0.02, tilt: 0.75, drop: 0.16 }),
  }),
  columns: list({ at: at(6.3, 10.7) }, { at: at(14.2, 10.7) }, { at: at(22.3, 10.7) }),
  column: Object.freeze({ radius: 0.2, sides: 14 }),
  struts: list({ from: at(9.4, 9.6), to: at(4.6, 4.2) }),
  strut: Object.freeze({ radius: 0.16, sides: 12 }),
  pier: Object.freeze({ at: at(-6.9, 6.0), size: pair(1.5, 1.5), sign: Object.freeze({ size: pair(0.75, 3.2), lift: 6.2, frame: 0.06 }) }),
  sides: Object.freeze({ wall: 0.12, north: Object.freeze({ glass: pair(0.75, 3.6), band: pair(3.6, 4.2), inset: 0.3 }), south: Object.freeze({ glass: pair(1.0, 2.6), sill: 0.12, mullion: 1.5, bar: 0.07, end: 0.04 }) }),
  terrace: Object.freeze({ x: pair(-5.2, -17.5), z: pair(0.15, 1.35), y: pair(4.2, 5.0), hedge: Object.freeze({ scale: 0.55, lift: 5.0 }) }),
  stair: Object.freeze({ x: pair(-0.2, -8.2), z: pair(-7.3, -9.5), top: 3.6, rail: 1.0, post: 1.4, bar: 0.05 }),
  cladding: list(
    { x: pair(5.0, 22.0), z: pair(0.02, 0.32), y: pair(4.1, 11.4) },
    { x: pair(-5.0, -8.3), z: pair(0.02, 0.32), y: pair(5.0, 15.0) },
    { x: pair(7.6, 14.2), z: pair(0.32, 2.7), y: pair(5.3, 8.1) },
  ),
  windows: list({ x: pair(8.1, 13.7), z: 2.72, y: pair(6.0, 7.5) }, { x: pair(15.2, 21.2), z: 0.34, y: pair(5.4, 7.6) }, { x: pair(-5.6, -7.9), z: 0.34, y: pair(6.0, 13.6) }),
  planter: Object.freeze({ x: pair(-13.5, -8.4), z: pair(12.1, 15.1), wall: 0.28, height: 0.9, hedge: Object.freeze({ scale: 0.7, lift: 0.55 }) }),
  pots: list({ at: at(9.2, 12.0) }, { at: at(11.4, 12.0) }, { at: at(14.2, 11.8) }),
  pot: Object.freeze({ radius: 0.45, height: 0.75, sides: 14, shrub: Object.freeze({ scale: 0.5, lift: 0.62, length: 0.8 }) }),
  road: Object.freeze({
    kerb: Object.freeze({ z: 15.6, width: 0.16, x: pair(-26, 30) }),
    paint: Object.freeze({ y: 0.045, thick: 0.012 }),
    asphalt: Object.freeze({ z: pair(20.2, 25.2), x: pair(-38, 31) }),
    crossing: Object.freeze({ x: pair(12.2, 16.2), z: pair(15.8, 25.0), bar: 0.45, gap: 0.45, rim: 0.3 }),
    word: Object.freeze({ at: at(-1.0, 18.0), size: pair(1.7, 4.6) }),
    pole: Object.freeze({ at: at(-3.3, 15.45), radius: 0.16, height: 9.5, guy: at(-6.3, 15.45), guyTop: 7.0, wire: 0.015, sleeve: Object.freeze({ length: 2.2, radius: 0.06, stripes: 8, gap: 0.02 }), base: 0.25 }),
  }),
  looks: Object.freeze({
    tile: "mosSett", inlay: "mosBand", step: "mosStep", concrete: "mosConcrete", white: "mosWhite", glass: "mosGlass", roof: "roofGlass", dark: "mosDark",
    kerb: "mosRed", green: "mosGreen", line: "mosLine", orange: "mosOrange", sign: "mosSign", asphalt: "mosAsphalt", word: "wenhwaRoad", pot: "mosConcrete",
  }),
  stop: 0.15,
});
