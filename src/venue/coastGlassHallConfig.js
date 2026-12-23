const span = (from, to) => Object.freeze([from, to]);
const at = (x, z) => Object.freeze([x, z]);

// 見 docs/技術規範.md 第 9 節第 171 條「第三輪：弧形玻璃樓」（H03、H12 聯立反推）。
// 區域座標：原點是玻璃面西南端的白色側牆，x 往西南、z 往校內（公尺）；弧面往海岸路方向走 length 公尺。
export const COAST_GLASS_HALL = Object.freeze({
  curve: Object.freeze({ heading: -1.29, bend: 0.0127, length: 15.6, step: 0.975 }),
  back: Object.freeze([at(-11.6, -14.5), at(-10.6, 3), at(0.3, 3)]),
  deck: Object.freeze({ top: 5.3, thick: 0.6, out: 1.45, material: "white" }),
  bands: Object.freeze([span(7.59, 8.37), span(10.95, 11.85), span(14.4, 15.38)]),
  band: Object.freeze({ out: 0.22, material: "white" }),
  glass: Object.freeze([
    Object.freeze({ y: span(5.35, 7.59), from: 4 }),
    Object.freeze({ y: span(8.37, 10.95), from: 0 }),
    Object.freeze({ y: span(11.85, 14.4), from: 0 }),
  ]),
  panes: Object.freeze(["glassAqua", "glassAquaPale", "glassAquaDeep", "glassAquaSky"]),
  mullion: Object.freeze({ width: 0.1, out: 0.12, material: "white" }),
  rails: Object.freeze({ shares: Object.freeze([0.18, 0.74]), thick: 0.06, out: 0.05 }),
  porch: Object.freeze({ to: 4, back: 2.4, material: "hallShade" }),
  fin: Object.freeze({ thick: 0.3, out: 0.7, deep: 1.2, top: 18.1, material: "white" }),
  roof: Object.freeze({ y: 17.75, thick: 0.28, out: 1.7, material: "white", soffit: "hallSoffit", beams: Object.freeze({ every: 3.1, size: Object.freeze([0.22, 0.4]) }), posts: Object.freeze({ every: 5.2, radius: 0.32, inset: 1.6 }), core: Object.freeze({ inset: 3.4, material: "hallShade" }) }),
  railing: Object.freeze({ height: 1.05, bar: 0.06, material: "white", bars: "bars" }),
  base: Object.freeze({ inset: 1.1, material: "hallPurple", cream: Object.freeze({ to: 3.2, material: "hallCream" }), window: Object.freeze({ from: 6.6, to: 12.2, y: span(2.5, 3.7) }), door: Object.freeze({ from: 1.0, to: 2.6, y: span(0.9, 3.1) }) }),
  stair: Object.freeze({ out: 2.3, width: 1.5, thick: 0.35, parapet: 0.95, from: 2.4, to: 10.4, foot: 1.0, material: "hallPurple" }),
  ramp: Object.freeze({ out: 4.2, width: 1.4, thick: 0.22, from: 2.4, to: 14.6, low: 0.6, high: 3.6, curb: "hallBrick" }),
  wing: Object.freeze({
    z: span(1.2, 15.5),
    x: span(0.3, 3.0),
    floors: Object.freeze([5.3, 8.6, 11.9]),
    slab: 0.35,
    rail: Object.freeze([0.14, 0.95]),
    column: 0.45,
    columnEvery: 4.6,
    wall: "hallShade",
    top: 15.4,
    stair: Object.freeze({ x: 3.7, width: 1.3, run: 6.4, start: 2.4, landing: 1.3, thick: 0.24, guard: Object.freeze([0.1, 0.9]) }),
    material: "white",
  }),
  lamps: Object.freeze({ spots: Object.freeze([at(1.4, -15.6), at(-1.6, -16.6), at(-4.8, -17.2)]), height: 3.9, radius: 0.09, globe: 0.24, material: "white" }),
});
