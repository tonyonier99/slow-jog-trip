// 見 docs/技術規範.md 第 9 節第 76、77 條；高度、下垂長度、一叢的寬度與深淺是推測值（照片 r03、r04 目測）。
export const GYM_TERRACE_GREEN = Object.freeze({
  color: 0x5f8a3a,
  shadow: false,
  normal: Object.freeze([0, 1, 0]),
  hedge: Object.freeze({ height: 0.55, depth: 0.55, sink: 0.05 }),
  curtain: Object.freeze({ hang: 1.7, out: 0.05 }),
  clumps: Object.freeze({ width: Object.freeze([0.6, 2.2]), gap: Object.freeze([0.6, 1.3]), gapShare: 0.22, hang: Object.freeze([0.4, 2.6]), push: Object.freeze([0.02, 0.2]), taper: 0.3, rows: 3, droop: 0.25, ragged: 0.35, layer: Object.freeze({ shift: 0.35, size: 0.75, out: 0.12, salt: 5 }), tones: Object.freeze([1.25, 1.1, 1.0, 0.92, 1.18, 0.96]), fade: 0.12 }),
});
