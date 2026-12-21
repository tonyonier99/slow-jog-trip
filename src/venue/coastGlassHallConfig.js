// 見 docs/技術規範.md 第 9 節第 171 條「海岸路白色玻璃樓專屬建模」（H03、H12；尺寸推測）。
export const COAST_GLASS_HALL = Object.freeze({
  storey: 3.6,
  storeys: 4,
  balcony: 1.6,
  corner: 2.6,
  sides: 10,
  slab: Object.freeze({ below: 0.45, above: 0.15, material: "white" }),
  glass: "glassGreen",
  mullion: Object.freeze({ every: 1.8, width: 0.09, out: 0.04, material: "white" }),
  rail: Object.freeze({ height: 1.05, bar: Object.freeze([0.09, 0.11]), mid: 0.5, inset: 0.06, arcSteps: 4, material: "white", bars: "bars" }),
  parapet: Object.freeze({ height: 1.0, thick: 0.2 }),
  stair: Object.freeze({ span: 3.4, width: 1.2, thick: 0.22, margin: 0.6, guard: Object.freeze([0.14, 0.95]), landing: 1.3, wall: "white" }),
});
