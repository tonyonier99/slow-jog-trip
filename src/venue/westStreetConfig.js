// 文華路東側（z −20～320）與西門路口的街道物件。見 docs/技術規範.md 第 9 節第 205 條。
const at = (x, z) => Object.freeze([x, z]);
const pair = (low, high) => Object.freeze([low, high]);
const list = (...items) => Object.freeze(items.map((item) => Object.freeze(item)));
const line = (...points) => Object.freeze(points.map(([x, z]) => at(x, z)));

// 見第 205 條「號誌」：柱在西南角，橫桿往北彎出，燈頭朝西。
export const WEST_SIGNAL = Object.freeze({
  post: Object.freeze({ at: at(-287.4, 236.45), radius: 0.085, high: 5.2, sides: 10, look: "westSteel" }),
  arm: Object.freeze([[-287.4, 5.2, 236.45], [-287.35, 5.7, 236.25], [-287.3, 5.92, 235.8], [-287.25, 5.96, 233.0]].map(Object.freeze)),
  armWide: 0.075,
  head: Object.freeze({ at: Object.freeze([-287.45, 5.58, 233.75]), size: Object.freeze([0.28, 0.5, 1.45]), lens: Object.freeze({ radius: 0.17, step: 0.46, deep: 0.05 }), hood: Object.freeze([0.3, 0.05, 0.42]), looks: Object.freeze({ body: "westBlack", off: "westLensOff", hood: "westBlack" }) }),
  board: Object.freeze({ at: Object.freeze([-287.4, 5.35, 235.25]), size: Object.freeze([0.05, 0.62, 1.2]), look: "westBoard" }),
  walker: Object.freeze({ at: Object.freeze([-287.4, 3.5, 236.05]), size: Object.freeze([0.3, 0.75, 0.32]), look: "westBlack" }),
  banned: Object.freeze({ at: Object.freeze([-287.56, 3.15, 236.45]), radius: 0.33, inner: 0.25, looks: Object.freeze(["westSignRed", "westWhite", "westBlack"]) }),
});

const cabinet = (x, z, w, h, d, yaw = 0) => ({ at: at(x, z), size: Object.freeze([w, h, d]), yaw });
export const WEST_CABINETS = Object.freeze({
  look: "westBox",
  top: "westBoxTop",
  cap: 0.05,
  seam: Object.freeze({ look: "westBoxDark", wide: 0.02 }),
  units: list(
    cabinet(-287.95, 236.95, 0.62, 1.72, 0.42), cabinet(-288.6, 237.0, 0.5, 1.5, 0.42),
    cabinet(-291.25, 225.95, 0.75, 1.5, 0.45), cabinet(-290.3, 225.95, 0.75, 1.55, 0.45),
  ),
});

export const WEST_CLASSIC_LAMP = Object.freeze({
  spots: Object.freeze([at(-293.35, 237.55), at(-292.75, 226.05)]),
  look: "cornerBlack",
  // 見第 225 條「黑色街燈」：[半徑, 高度] 由下往上；燈罩是寬邊斗笠。
  shaft: Object.freeze([[0.13, 0], [0.13, 0.14], [0.09, 0.2], [0.085, 0.8], [0.065, 0.9], [0.05, 0.98], [0.045, 2.72], [0.1, 2.76], [0.1, 2.82], [0.06, 2.86], [0.13, 3.02], [0.15, 3.06], [0.15, 3.1], [0, 3.1]].map(Object.freeze)),
  glass: Object.freeze({ look: "cornerAlu", radius: 0.11, y: 3.1, high: 0.3, rings: 5, wide: 0.125 }),
  hat: Object.freeze([[0.06, 3.4], [0.44, 3.38], [0.43, 3.41], [0.2, 3.5], [0.1, 3.6], [0.05, 3.62], [0.03, 3.7], [0, 3.71]].map(Object.freeze)),
  bands: Object.freeze([1.25, 1.85, 2.4]),
  sides: 10,
});

// 見第 225 條「商圈立牌」：藍綠色圓角方框，右半邊是牌面，下面斜貼一塊照片板。
export const WEST_LOOP = Object.freeze({
  from: at(-290.95, 236.7), to: at(-292.05, 236.55), high: 2.86, bar: 0.13, deep: 0.3, round: 0.32, look: "cornerTeal",
  panel: Object.freeze({ s: pair(0.55, 1.12), y: pair(0.1, 2.8), t: pair(-0.12, 0.17) }),
  foot: Object.freeze({ s: pair(0.62, 1.2), y: pair(0.07, 1.12), t: pair(0.2, 0.24) }),
});

// 見第 205 條「西門南花台」。
export const SOUTH_BED = Object.freeze({
  boxes: Object.freeze({ front: -271.2, deep: 0.58, from: 258.2, gap: 0.1, band: 0.2, units: list({ wide: 0.8, high: 1.24 }, { wide: 0.45, high: 1.27 }, { wide: 0.55, high: 1.25 }, { wide: 0.55, high: 1.29 }, { wide: 0.52, high: 1.27 }, { wide: 0.62, high: 1.16 }, { wide: 0.32, high: 0.74 }), looks: Object.freeze(["westBoxDark", "westBox", "westBoxDark", "westBoxDark", "westBoxDark", "westBox", "westBox"]), slope: 0.1, door: Object.freeze({ look: "cornerDark", slats: list(0.66, 0.71, 0.76, 0.81), inset: 0.07, seamOver: 0.5, plate: Object.freeze({ look: "cornerCream", size: pair(0.13, 0.09), y: 0.52 }), handle: Object.freeze({ look: "cornerSteel", size: pair(0.03, 0.13), y: 0.42 }) }), bandLook: "westYellow", stripe: Object.freeze({ look: "westBlack", every: 0.36, wide: 0.17, lean: 0.14 }) }),
  soil: Object.freeze({ look: "westSoil", lift: 0.5, ring: line([-270.4, 251.3], [-267.4, 251.3], [-266.8, 272], [-269.8, 272]) }),
  back: Object.freeze({ look: "westCurb", line: line([-267.4, 251.3], [-266.8, 272]), size: pair(0.2, 0.6) }),
  pedestal: Object.freeze({ at: at(-270.75, 263.5), size: Object.freeze([0.42, 1.05, 0.42]), foot: Object.freeze([0.6, 0.12, 0.6]), head: Object.freeze([0.6, 0.45, 0.6]), look: "westCurb" }),
  lamp: Object.freeze({ at: at(-270.45, 268.3), foot: Object.freeze([0.55, 0.55, 0.55]), radius: 0.09, high: 6.4, arm: Object.freeze([-1.4, 0.55, 0.5]), look: "westPoleBlue", flags: list({ from: 0.12, wide: 0.5, y: pair(4.0, 5.1), look: "westSignRed" }, { from: 0.68, wide: 0.42, y: pair(4.2, 5.3), look: "westPurple" }) }),
  banner: Object.freeze({ at: at(-269.7, 246.0), radius: 0.09, high: 5.2, look: "westPoleBlue", cloth: Object.freeze({ across: pair(-0.95, 0.4), y: pair(1.9, 4.6), look: "westPurpleDark" }), head: Object.freeze({ across: pair(-0.95, 0.4), y: pair(4.6, 4.95), look: "westYellowPaint" }) }),
  sign: Object.freeze({ at: Object.freeze([-270.4, 4.6, 244.9]), post: 0.06, radius: 0.42, inner: 0.31 }),
  pots: list({ at: at(-269.9, 254.0), radius: 0.26, high: 0.4 }, { at: at(-269.2, 256.2), radius: 0.28, high: 0.42 }, { at: at(-269.4, 252.6), radius: 0.22, high: 0.34 }),
});

const shrubRun = (cards, tint, box, ...points) => ({ line: line(...points), box: Object.freeze({ width: box[0], height: box[1], lift: box[2] }), tint, cards, scale: 1, lift: 0 });
// 阿勃勒的花串：中心、散開的半徑、下緣離地、長度；位置用黃金角散開。
const GOLD_SPREAD = Object.freeze({ at: at(-270.4, 258.8), count: 34, reach: 3.3, low: 3.5, rise: 0.055, long: pair(0.55, 1.0), turn: 2.39996 });
const GOLD = Object.freeze(Array.from({ length: GOLD_SPREAD.count }, (_, index) => {
  const { at: [x, z], count, reach, low, rise, long, turn } = GOLD_SPREAD;
  const far = reach * Math.sqrt((index + 0.5) / count);
  return Object.freeze([x + Math.cos(index * turn) * far, z + Math.sin(index * turn) * far, low + ((index * 7) % count) * rise, long[0] + ((index * 5) % 9) * (long[1] - long[0]) / 9]);
}));
export const SOUTH_BED_PLANTS = list(
  shrubRun("westShrub", 0x4b5e2c, [0.9, 0.62, 0.5], [-268.0, 257.2], [-267.5, 271.6]),
  shrubRun("westCroton", 0x8a4a26, [0.75, 0.42, 0.5], [-269.55, 263.4], [-269.3, 271.4]),
  shrubRun("westShrub", 0x4b5e2c, [0.7, 0.42, 0.5], [-269.4, 254.8], [-269.3, 255.6]),
  shrubRun("westShrub", 0x4b5e2c, [0.9, 0.4, 0.5], [-268.6, 252.2], [-268.5, 255.2]),
  shrubRun("westBloom", 0x8a3f7c, [0.9, 0.45, 0.6], [-268.7, 250.9], [-268.6, 252.0]),
  shrubRun("westCroton", 0x8a4a26, [0.4, 0.28, 0.5], [-269.9, 256.8], [-269.8, 258.0]),
  // 見第 225 條「西門南花園」：左半邊是一叢叢大小不同的矮樹，中間看得到土。
  ...[[-269.7, 253.5, 0.55, 0.5], [-269.0, 254.6, 0.8, 0.75], [-269.9, 255.4, 0.45, 0.4], [-268.3, 256.3, 0.9, 0.95], [-269.5, 252.3, 0.6, 0.55], [-268.2, 253.6, 0.7, 0.6]].map(([x, z, size, high]) => shrubRun("westShrub", 0x4b5e2c, [size, high, 0.5], [x, z - size / 2], [x + 0.01, z + size / 2])),
  ...GOLD.map(([x, z, lift, long]) => Object.freeze({ ...shrubRun("westGold", 0xc79a20, [0.08, long, lift], [x, z - 0.04], [x + 0.01, z + 0.04]), cardsOnly: true })),
);
// 見第 205 條「建築館白框門架」。
export const WHITE_FRAME = Object.freeze({ at: at(-262.2, 148.5), yaw: Math.PI / 2, width: 6.2, thick: 0.75, deep: 0.9, high: 4.1, beam: 0.9, look: "westWhiteWall", bar: Object.freeze({ y: 3.4, tall: 0.14, look: "westWhiteWall" }) });

// 見第 205 條「爬藤牆」：x 是牆中線，寬 0.7、高 1.85。
const VINE_BOX = Object.freeze({ width: 0.7, height: 1.85 });
const VINE_FACE = Object.freeze({ width: 0.72, height: 1.7, lift: 0.03 });
const VINE_CAP = Object.freeze({ width: 0.62, height: 0.12, lift: 1.74 });
const VINE_LINES = Object.freeze([line([-280.95, 40], [-280.95, 60]), line([-280.95, 64.5], [-280.95, 104]), line([-278.8, 116.5], [-276.65, 204.6])]);
const vineRing = ([[x0, z0], [x1, z1]]) => {
  const half = VINE_BOX.width / 2;
  return line([x0 - half, z0], [x1 - half, z1], [x1 + half, z1], [x0 + half, z0]);
};
export const VINE_WALLS = Object.freeze(VINE_LINES.map((run) => Object.freeze({
  view: 130,
  hedges: list({ line: run, box: VINE_BOX, scale: 1, lift: 0, skin: "vine" }, { line: run, box: VINE_CAP, scale: 1, lift: 0, tint: 0x6f7c3a, cards: "westVineCap" }, { line: run, box: VINE_FACE, scale: 1, lift: 0, tint: 0x3f4a22, cards: "westVineFace", cardsOnly: true }),
  solids: Object.freeze([vineRing(run)]),
})));

export const VINE_SKIN = Object.freeze({
  tile: 4, pixels: Object.freeze([1024, 512]), ground: 0x0c0e05, count: 1100, size: pair(0.4, 0.85), salt: 907,
  // 由深到淺一層層鋪；wash 是乘在葉片上的顏色，from 是從牆高多少以上才鋪。
  layers: list({ share: 0.3, wash: "#30351f", from: 0 }, { share: 0.1, wash: "#7d5a40", from: 0 }, { share: 0.26, wash: "#6f7a58", from: 0 }, { share: 0.17, wash: "#f4fbd2", from: 0 }, { share: 0.07, wash: "#ffffc8", from: 0.9 }),
  tint: Object.freeze([0.95, 1.1, 1.3]),
  shades: pair(0.8, 1.35), patch: pair(2.4, 9.5), step: 0.5, bulge: 0.07, roughness: 0.95,
  profile: Object.freeze([[1.0, 0], [1.08, 0.3], [1.04, 0.7], [0.98, 0.9], [0.78, 1]].map(Object.freeze)),
});

// 見第 205 條「桿件」：A08 牆後的路燈與藍色路牌（牌面不寫字）、A07 行政大樓西面的藍色直幅。
export const WEST_POLES = Object.freeze({
  poles: list(
    { at: at(-276.0, 203.4), radius: 0.07, high: 9.2, look: "westSteel", lamp: Object.freeze({ y: 3.3, reach: 1.0 }) },
    { at: at(-268.6, 217.0), radius: 0.08, high: 8.0, look: "westPoleBlue", plate: Object.freeze({ z: pair(218.6, 220.9), y: pair(7.5, 8.6), look: "westBlue", edge: "westWhite" }) },
  ),
  shade: Object.freeze({ radius: 0.3, high: 0.16, bulb: 0.13, tall: 0.3 }),
  banners: list({ x: -249.42, z: pair(254.1, 257.0), y: pair(0.7, 6.2), look: "westBlue", mark: "westSkyPale" }, { x: -249.18, z: pair(264.0, 267.0), y: pair(0.7, 6.2), look: "westBlue", mark: "westSkyPale" }),
});

const dot = ([x, z], r) => line([x - r, z - r], [x + r, z - r], [x + r, z + r], [x - r, z + r]);
export const WEST_STREET_SOLIDS = Object.freeze([
  dot(WEST_SIGNAL.post.at, 0.2),
  ...WEST_CABINETS.units.map(({ at: [x, z], size: [w, , d] }) => line([x - w / 2, z - d / 2], [x + w / 2, z - d / 2], [x + w / 2, z + d / 2], [x - w / 2, z + d / 2])),
  ...WEST_CLASSIC_LAMP.spots.map((spot) => dot(spot, 0.2)),
  dot([-291.45, 236.6], 0.45),
  ...WEST_POLES.poles.map(({ at: spot, radius }) => dot(spot, radius + 0.05)),
  line([-271.25, 258.2], [-270.5, 258.2], [-270.5, 264.7], [-271.25, 264.7]),
  dot(SOUTH_BED.lamp.at, 0.3),
  dot(SOUTH_BED.banner.at, 0.15),
  line([-270.7, 251.2], [-267.2, 251.2], [-266.7, 272], [-270.0, 272]),
]);

// 見第 205 條「樹」。
const tree = (x, z, kit, scale, dim, squash = 1) => Object.freeze({ free: true, at: at(x, z), kit, scale, squash, dim });
const ARAUCARIA_HIGH = 15;
const JUNIPER_HIGH = 5;
const conifer = (x, z, high) => [tree(x, z, "araucaria", high / ARAUCARIA_HIGH, 0.6, 0.95), tree(x + 0.06, z + 0.05, "juniper", (high * 0.86) / JUNIPER_HIGH, 0.52, 0.6)];
export const WEST_TREES = Object.freeze([
  ...[[-262.6, 122.8, 17], [-262.4, 131.4, 18.5], [-262.6, 138.6, 17.5], [-262.5, 142.4, 16.5], [-262.6, 154, 15.5], [-262.4, 166.4, 13.5]].flatMap(([x, z, high]) => conifer(x, z, high)),
  tree(-249, 228.6, "banyan", 1.6, 0.42),
  tree(-251.5, 223.4, "round", 2.0, 0.42, 1.2),
  tree(-243.6, 232.2, "banyan", 1.6, 0.42),
  tree(-254.6, 247.4, "banyan", 0.95, 0.6),
  tree(-266.1, 271.7, "spread", 0.52, 0.85),
  tree(-252.5, 262.5, "round", 1.5, 0.62),
]);
