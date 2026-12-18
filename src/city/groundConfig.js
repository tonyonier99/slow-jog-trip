// 規則見 docs/技術規範.md 第 9 節第 72、87 條（地面高低）。
import { QUALITY } from "../quality.js";

const DRAPE_TIERS = Object.freeze({
  high: Object.freeze({
    underlay: Object.freeze({ corners: 16, tolerance: 0.16, sink: 0.32 }),
    low: Object.freeze({ below: 0.03, tolerance: 0.11, sink: 0.1 }),
    top: Object.freeze({ tolerance: 0.012, sink: 0 }),
  }),
  low: Object.freeze({
    underlay: Object.freeze({ corners: 16, tolerance: 0.28, sink: 0.52 }),
    low: Object.freeze({ below: 0.03, tolerance: 0.26, sink: 0.24 }),
    top: Object.freeze({ tolerance: 0.025, sink: 0 }),
  }),
});

export const GROUND = Object.freeze({
  fineCell: 0.5,
  fineMargin: 40,
  pads: Object.freeze({ low: 0.1, waterApron: 2, waterBlend: 10, maxSlope: 0.6 }),
  footing: Object.freeze({ sample: 1, bury: 0.5, bucket: 16, reach: 1.5, upright: 0.5, dig: 0.35, rise: 0.05, minShow: 0, tint: 0x8f8c84 }),
  terraceWall: Object.freeze({ minDrop: 0.25, step: 1, outside: 0.6, inset: 1.3, highProbe: 1.2, fill: 2.6, fillLift: 0.015, thickness: 0.35, sink: 0.4, railFrom: 0.8 }),
  stairs: Object.freeze({ riser: 0.16, lift: 0.04, minRun: 1.2, widthShare: 1, sideSink: 0.35, tint: 0x9c9a93 }),
  drape: Object.freeze({
    tolerance: 0.025,
    longest: 40,
    sample: 0.5,
    flatBelow: 0.01,
    minSpan: 0.6,
    flatDecal: 0.1,
    deep: Object.freeze({ below: 0.2, tolerance: 0.5, sink: 0.6 }),
    ...(DRAPE_TIERS[QUALITY.id] ?? DRAPE_TIERS.low),
  }),
  view: Object.freeze({ pitchShare: 0.55, pitchLimitDeg: 9, probe: 6, ease: 3, cameraClear: 0.6 }),
  cull: Object.freeze({ margin: 1 }),
  wallStop: 0.35,
});
