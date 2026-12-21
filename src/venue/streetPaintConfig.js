// 規則見 docs/技術規範.md 第 9 節第 57、68、88、115 條。
const at = (x, z) => Object.freeze([x, z]);
const mark = (kind, from, to, width, pitch = 0, tone = null, filled = null, park = null) => Object.freeze({ kind, from: at(...from), to: at(...to), width, pitch, tone, filled: filled ? Object.freeze(filled) : null, park });

export const CURB_PARKING = Object.freeze({
  salt: 61,
  wobble: 0.25,
  kinds: Object.freeze({
    scooter: Object.freeze({ pitch: 1, vehicle: "scooter", share: 0.8 }),
    // 規則見 docs/技術規範.md 第 9 節第 131 條（招呼站車色）。
    taxi: Object.freeze({ pitch: 6, vehicle: "car", share: 0.7, model: "sedan", tint: 0xcf8a00 }),
    // 見 docs/技術規範.md 第 9 節第 163 條「招呼站混停」。
    standMix: Object.freeze({ pitch: 6, vehicle: "car", share: 1, model: "sedan", fixed: false, tints: Object.freeze([0xeeece6, 0xb9bcc0, 0x2b2d31, 0xeeece6, 0xcf8a00, 0x8f9499, 0x6b2222, 0x3a4a63]) }),
    laneEnd: Object.freeze({ pitch: 6.7, vehicle: "car", share: 1, model: "sedan", tint: 0xe8e7e2 }),
    kerbside: Object.freeze({ pitch: 6.5, vehicle: "car", share: 0.7, model: "sedan", fixed: false, tints: Object.freeze([0xdcdcd8, 0x2b2d31, 0x8f9499, 0x6b2222, 0xeeece6, 0x3a4a63]) }),
    // 規則見 docs/技術規範.md 第 9 節第 134 條（D07、r07／r08 單台路邊車的車款）。
    roadSuv: Object.freeze({ pitch: 6.4, vehicle: "car", share: 1, model: "suv", tint: 0xc4c6c8 }),
    roadSedan: Object.freeze({ pitch: 6.3, vehicle: "car", share: 1, model: "sedan", tints: Object.freeze([0xb9bcc0, 0x8f9499]) }),
  }),
});

// 斜停車格 "slant"：規則見 docs/技術規範.md 第 9 節第 143 條。
export const PAINT_KINDS = Object.freeze({ box: 0, zebra: 1, bays: 2, line: 3, slant: 4 });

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
  slant: 0.62,
  wear: Object.freeze({ scale: 3.1, from: 0.2, to: 0.7, keep: 0.82 }),
  roughness: 0.62,
  opacity: 1,
});

const word = (text, x, z, yaw) => Object.freeze({ text, at: at(x, z), yaw });

export const ROAD_TEXT_LOOK = Object.freeze({ size: Object.freeze([1.3, 6]), aspect: 2.4, ink: 0xf1f0ea, lift: 0.056 });

export const ROAD_TEXT = Object.freeze({
  // 規則見 docs/技術規範.md 第 9 節第 138、141 條（路名字是街景軟體的標籤，全部拿掉；「慢」是漆在路上的，保留）。
  meilun: Object.freeze([
    // 見 docs/技術規範.md 第 9 節第 163 條「193 縣道車道寬」（「慢」、網狀線、斑馬線、停止線、公園側路邊車跟著新車道）。
    word("慢", 200.52, -127.33, 2.392),
    word("慢", 227.72, -156.63, 2.392),
  ]),
});

export const STREET_PAINT = Object.freeze({
  meilun: Object.freeze([
    mark("box", [-67.6, -48.1], [-56.4, -62.3], 2.9),
    mark("line", [-91.0, -20.8], [-35.5, -91.6], 0.15),
    mark("slant", [-86.21, -23.29], [-67.11, -47.69], 3.6, 2.9),
    mark("slant", [-56.01, -61.89], [-36.81, -86.29], 3.6, 2.9),
    mark("box", [93.6, -259.9], [103.1, -271.9], 5.5),
    // 見 docs/技術規範.md 第 9 節第 160 條「海岸路伸縮門前網狀線」（H03）。
    mark("box", [309.06, -244.53], [302.94, -237.92], 4.3),
    mark("line", [104.2, -269.2], [121.5, -255.6], 0.15, 0, "red"),
    mark("line", [100.1, -264.0], [117.5, -250.4], 0.15, 0, "red"),
    mark("zebra", [91.4, -251.7], [87.4, -254.7], 4),
    // 校門口西側兩條跟著民權路西線移（第 163 條「民權路分隔島改窄」）。
    mark("zebra", [80.2, -260.5], [76.2, -263.5], 4),
    mark("zebra", [113.33, -279.74], [109.39, -282.82], 4),
    mark("zebra", [102.1, -288.52], [98.16, -291.6], 4),
    mark("line", [92.8, -254.9], [100.1, -264.0], 0.15, 0, "red"),
    mark("bays", [127.5, -301.7], [152.9, -334.0], 2.2, 6, null, [0, 1, 2, 4, 5], "standMix"),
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
    // 見 docs/技術規範.md 第 9 節第 160 條「民權八街機車」（H01、H14：校園側人行道靠緣石整排機車）。
    mark("loose", [180.9, -346.5], [200.7, -331.3], 1.9, 1),
    mark("loose", [203.9, -328.9], [219.8, -316.8], 1.9, 1, null, [0, 1, 2, 4, 5, 6, 8, 9, 11, 12, 13, 14]),
    // 規則見 docs/技術規範.md 第 9 節第 134 條（D03 機車、D07／D08 民權五街、r07／r08 海岸路）。
    mark("loose", [-77.36, -35.4], [-79.2, -33.03], 1.9, 1, null, [0, 2]),
    mark("loose", [-66.6, 103.7], [-61.2, 107.9], 2, 6.4, null, [0]),
    mark("loose", [178.78, -108.09], [174.32, -103.36], 2, 6.3, null, [0]),
    mark("loose", [188.5, -106.03], [184.0, -101.23], 2, 6.4, null, [0]),
    // 見 docs/技術規範.md 第 9 節第 152 條（外圈三個號誌路口的斑馬線與停止線，位置推測）。
    mark("zebra", [-134.73, 39.91], [-140.9, 47.78], 4),
    mark("line", [-135.14, 45.62], [-132.36, 42.08], 0.4),
    mark("zebra", [-146.19, 48.31], [-153.81, 41.84], 4),
    mark("line", [-151.88, 47.68], [-148.45, 50.59], 0.4),
    mark("zebra", [-154.25, 37.07], [-147.9, 29.34], 4),
    mark("line", [-153.7, 31.36], [-156.56, 34.84], 0.4),
    mark("zebra", [-145.71, 29.82], [-140.76, 30.57], 4),
    mark("line", [-140.53, 27.36], [-144.98, 26.69], 0.4),
    mark("zebra", [-139.72, 31.14], [-136.44, 34.91], 4),
    mark("zebra", [-43.48, 124.27], [-37.29, 116.41], 4),
    mark("line", [-43.05, 118.55], [-45.84, 122.09], 0.4),
    mark("zebra", [-37.21, 134.81], [-43.46, 127.01], 4),
    mark("line", [-42.67, 133.11], [-39.86, 136.62], 0.4),
    mark("zebra", [-31.57, 115.97], [-23.15, 123.8], 4),
    mark("line", [-24.82, 117.89], [-27.93, 114.99], 0.4),
    mark("zebra", [305.46, -251.67], [308.54, -255.61], 4),
    mark("line", [304.33, -255.41], [303.09, -253.83], 0.4),
    mark("zebra", [315.33, -258.12], [324.09, -250.68], 4),
    mark("line", [322.12, -256.5], [318.85, -259.22], 0.4),
    mark("zebra", [312.7, -237.75], [304.26, -245.56], 4),
    mark("line", [307.04, -238.62], [309.97, -235.91], 0.4),
  ]),
});
