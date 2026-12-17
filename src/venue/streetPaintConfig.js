// 規則見 docs/技術規範.md 第 9 節第 57、68 條。
const at = (x, z) => Object.freeze([x, z]);
const mark = (kind, from, to, width, pitch = 0, tone = null) => Object.freeze({ kind, from: at(...from), to: at(...to), width, pitch, tone });

export const CURB_PARKING = Object.freeze({
  salt: 61,
  wobble: 0.25,
  kinds: Object.freeze({
    scooter: Object.freeze({ pitch: 1, vehicle: "scooter", share: 0.8 }),
    taxi: Object.freeze({ pitch: 6, vehicle: "car", share: 0.7, model: "sedan", tint: 0xe5b52a }),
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
    word("路權民", 86.3, -249.3, -0.663),
  ]),
});

export const STREET_PAINT = Object.freeze({
  meilun: Object.freeze([
    mark("box", [-67.6, -48.1], [-56.4, -62.3], 2.9),
    mark("line", [-91.0, -20.8], [-35.5, -91.6], 0.15),
    mark("bays", [-86.3, -23.4], [-67.2, -47.8], 1.9, 1),
    mark("bays", [-56.1, -62.0], [-36.9, -86.4], 1.9, 1),
    mark("box", [101.8, -266.9], [108.1, -262.0], 6),
    mark("line", [104.2, -269.2], [121.5, -255.6], 0.15, 0, "red"),
    mark("line", [100.1, -264.0], [117.5, -250.4], 0.15, 0, "red"),
    mark("zebra", [91.4, -251.7], [87.4, -254.7], 4),
    mark("zebra", [80.2, -260.5], [76.2, -263.5], 4),
    mark("bays", [127.5, -301.7], [161.9, -345.5], 2.2, 6),
    mark("bays", [77.8, -234.1], [88.9, -248.3], 1.9, 1),
    mark("bays", [109.8, -275.1], [127.0, -297.2], 1.9, 1),
  ]),
});
