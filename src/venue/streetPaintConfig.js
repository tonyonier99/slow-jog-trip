// 規則見 docs/技術規範.md 第 9 節第 57、68、88、115 條。
const at = (x, z) => Object.freeze([x, z]);
const mark = (kind, from, to, width, pitch = 0, tone = null, filled = null) => Object.freeze({ kind, from: at(...from), to: at(...to), width, pitch, tone, filled: filled ? Object.freeze(filled) : null });

export const CURB_PARKING = Object.freeze({
  salt: 61,
  wobble: 0.25,
  kinds: Object.freeze({
    scooter: Object.freeze({ pitch: 1, vehicle: "scooter", share: 0.8 }),
    // 規則見 docs/技術規範.md 第 9 節第 131 條（招呼站車色）。
    taxi: Object.freeze({ pitch: 6, vehicle: "car", share: 0.7, model: "sedan", tint: 0xcf8a00 }),
    laneEnd: Object.freeze({ pitch: 6.7, vehicle: "car", share: 1, model: "sedan", tint: 0xe8e7e2 }),
    kerbside: Object.freeze({ pitch: 6.5, vehicle: "car", share: 0.7, model: "sedan", fixed: false, tints: Object.freeze([0xdcdcd8, 0x2b2d31, 0x8f9499, 0x6b2222, 0xeeece6, 0x3a4a63]) }),
    // 規則見 docs/技術規範.md 第 9 節第 134 條（D07、r07／r08 單台路邊車的車款）。
    roadSuv: Object.freeze({ pitch: 6.4, vehicle: "car", share: 1, model: "suv", tint: 0xc4c6c8 }),
    roadSedan: Object.freeze({ pitch: 6.3, vehicle: "car", share: 1, model: "sedan", tints: Object.freeze([0xb9bcc0, 0x8f9499]) }),
  }),
});

export const PAINT_KINDS = Object.freeze({ box: 0, zebra: 1, bays: 2, line: 3 });

export const STREET_PAINT_LOOK = Object.freeze({
  lift: 0.052,
  yellow: 0xf2c43c,
  white: 0xeeede6,
  red: 0xb8403a,
  line: 0.2,
  thin: 0.1,
  boxEvery: 2.2,
  zebra: Object.freeze([0.45, 0.45]),
  dash: 0.5,
  wear: Object.freeze({ scale: 3.1, from: 0.2, to: 0.7, keep: 0.82 }),
  roughness: 0.62,
  opacity: 1,
});

const word = (text, x, z, yaw) => Object.freeze({ text, at: at(x, z), yaw });

export const ROAD_TEXT_LOOK = Object.freeze({ size: Object.freeze([1.3, 6]), aspect: 2.4, ink: 0xf1f0ea, lift: 0.056 });

export const ROAD_TEXT = Object.freeze({
  meilun: Object.freeze([
    word("路權民", -57, -66.5, -0.665),
    word("路權民", -73, -46.1, -0.665),
    word("路權民", 149.1, -330.8, -0.663),
    word("路權民", 90.9, -258.3, -0.663),
    word("路權民", 105.5, -276.97, -0.663),
    word("路岸海", 181.3, -108.2, 2.392),
    word("慢", 199.7, -128.1, 2.392),
    word("慢", 226.9, -157.4, 2.392),
  ]),
});

export const STREET_PAINT = Object.freeze({
  meilun: Object.freeze([
    mark("box", [-67.6, -48.1], [-56.4, -62.3], 2.9),
    mark("line", [-91.0, -20.8], [-35.5, -91.6], 0.15),
    mark("bays", [-86.6, -23.6], [-67.5, -48.0], 2.6, 2.5),
    mark("bays", [-56.4, -62.2], [-37.2, -86.6], 2.6, 2.5),
    mark("box", [93.6, -259.9], [103.1, -271.9], 5.5),
    mark("line", [104.2, -269.2], [121.5, -255.6], 0.15, 0, "red"),
    mark("line", [100.1, -264.0], [117.5, -250.4], 0.15, 0, "red"),
    mark("zebra", [91.4, -251.7], [87.4, -254.7], 4),
    mark("zebra", [77.43, -262.64], [73.43, -265.64], 4),
    mark("zebra", [113.33, -279.74], [109.39, -282.82], 4),
    mark("zebra", [99.33, -290.66], [95.39, -293.74], 4),
    mark("line", [92.8, -254.9], [100.1, -264.0], 0.15, 0, "red"),
    mark("bays", [127.5, -301.7], [152.9, -334.0], 2.2, 6, null, [0, 1, 2, 3, 4]),
    mark("line", [105.82, -265.67], [115.29, -258.3], 0.12, 1.2, "yellow"),
    mark("line", [103.92, -263.23], [113.39, -255.86], 0.12, 1.2, "yellow"),
    mark("line", [77.7, -235.9], [92.8, -254.9], 0.15, 0, "red"),
    mark("line", [105.5, -270.9], [127.3, -298.4], 0.15, 0, "red"),
    mark("loose", [171.3, -103.8], [163.1, -95.1], 1.9, 1, null, [0, 1, 3, 8, 9]),
    mark("loose", [184.9, -118.5], [180.8, -114.1], 1.9, 1, null, [1, 2, 4]),
    mark("loose", [-92.1, 75.6], [-133.0, 43.5], 2, 6.5),
    // 規則見 docs/技術規範.md 第 9 節第 129、131 條（r06 巷底）。
    mark("loose", [238.4, -304.9], [247.2, -298.2], 1.9, 1, null, [5, 6, 7, 8, 9, 10]),
    mark("loose", [237.8, -305.36], [243.2, -301.25], 2, 6.7, null, [0]),
    // 規則見 docs/技術規範.md 第 9 節第 134 條（D03 機車、D07／D08 民權五街、r07／r08 海岸路）。
    mark("loose", [-77.36, -35.4], [-79.2, -33.03], 1.9, 1, null, [0, 2]),
    mark("loose", [-66.6, 103.7], [-61.2, 107.9], 2, 6.4, null, [0]),
    mark("loose", [178.78, -108.09], [174.32, -103.36], 2, 6.3, null, [0]),
    mark("loose", [188.1, -106.4], [183.6, -101.6], 2, 6.4, null, [0]),
  ]),
});
