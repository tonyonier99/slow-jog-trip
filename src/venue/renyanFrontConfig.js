// 規則見 docs/技術規範.md 第 9 節第 175 條。
const at = (x, z) => Object.freeze([x, z]);
const ring = (...points) => Object.freeze(points.map(([x, z]) => at(x, z)));
const list = (...items) => Object.freeze(items.map((item) => Object.freeze(item)));

export const RENYAN_FRONT = Object.freeze({
  // B22 反推：樓面離鏡頭 6.4 公尺、眼高 2.6；窗寬 2.6、間距 3.1、窗台 1.35、窗頂 6.5。
  north: Object.freeze({
    bay: 3.1,
    glass: 2.6,
    sill: 1.35,
    head: 6.5,
    proud: 0.32,
    glassBack: 0.06,
    granite: "renyanGranite",
    trim: "roofWhite",
    canopy: Object.freeze({ y: 6.95, reach: 1.1, tube: 0.13, slats: 4, slat: Object.freeze([0.17, 0.05]), bracket: 0.09, material: "columnGrey" }),
    grilles: Object.freeze({ width: 1.1, height: 0.8, from: 0.3, apart: 0.75, frame: 0.05, recess: "archDark", bars: 3, bar: 0.025 }),
  }),
  northBed: Object.freeze({
    view: 62,
    planters: list({ look: "redTile", ring: ring([-79.5, 116.1], [-25.5, 115.2], [-25.5, 116.4], [-79.5, 117.3]) }),
    hedges: list({ line: ring([-79.1, 116.7], [-25.9, 115.8]), box: Object.freeze({ width: 0.8, height: 0.5 }), tint: 0x4a6a2c, scale: 1, lift: 0 }),
    solids: list(ring([-79.5, 116.1], [-25.5, 115.2], [-25.5, 116.4], [-79.5, 117.3])),
  }),
});

const laneStrip = (line, look, wide, high, lift = 0) => ({ line, look, wide, high, lift });
export const RENYAN_LANE = Object.freeze({
  strips: list(
    laneStrip(ring([-88, 104.75], [-41, 104.1]), "yardRed", 0.12, 0.012, 0.02),
    laneStrip(ring([-39.5, 107.1], [-12, 106.9]), "yardRed", 0.12, 0.012, 0.02),
    laneStrip(ring([-39.5, 106.6], [-12, 106.4]), "granite", 0.3, 0.16),
    laneStrip(ring([-79.5, 114.9], [-25.5, 114]), "yardRed", 0.12, 0.012, 0.02),
    laneStrip(ring([-88, 104.2], [-41, 103.3]), "granite", 0.3, 0.16),
    laneStrip(ring([-79.5, 116.1], [-25.5, 115.2]), "granite", 0.34, 0.09, 0.55),
    laneStrip(ring([-79.5, 117.2], [-25.5, 116.3]), "granite", 0.3, 0.09, 0.55),
  ),
  poles: Object.freeze([at(-33.5, 105.7), at(-20.5, 105.6)]),
  pole: Object.freeze({ height: 13, radius: Object.freeze([0.11, 0.07]), sides: 10, look: "metal", arm: 1.5, head: Object.freeze([0.45, 0.22, 0.3]), stop: 0.3 }),
});
