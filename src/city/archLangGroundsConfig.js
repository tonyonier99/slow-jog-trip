// 規則見 docs/技術規範.md 第 9 節第 188 條「樓前與步道」：建築館、語文大樓四周的鋪面、草地、樹、綠籬、花缽、矮牆（世界座標，由 B16、B17、B18、B33、B34、A10 的像素方向換算）。
const at = (x, z) => Object.freeze([x, z]);
const list = (...items) => Object.freeze(items.map((item) => Object.freeze(item)));
const line = (...points) => Object.freeze(points.map(([x, z]) => at(x, z)));
const rect = (x0, z0, x1, z1) => line([x0, z0], [x1, z0], [x1, z1], [x0, z1]);
const zone = (kind, ...area) => Object.freeze({ kind, rect: Object.freeze(area) });
const GREEN = 0x3f6126;
const photoTree = (x, z, kit, scale, extra = {}) => Object.freeze({ free: true, at: at(x, z), kit, scale, dim: 0.62, ...extra });
const conifer = (x, z, high) => [[1, 0.95, 0.7], [0.93, 0.86, 0.6]].map(([share, squash, dim], index) => photoTree(x + index * 0.08, z + index * 0.06, "araucaria", (high * share) / 15, { squash, dim }));

const POTS = Object.freeze({ x: -183.3, from: 115.7, step: 2.44, count: 11 });
const potSpots = Object.freeze(Array.from({ length: POTS.count }, (_, index) => at(POTS.x, POTS.from + POTS.step * index)));

export const ARCH_LANG_GROUNDS = Object.freeze({
  view: 120,
  floors: list(
    zone("courtBrick", -241.3, 141.4, -193.4, 166),
    zone("courtBrick", -266, 103.2, -193, 119.1),
    zone("courtBrick", -193, 112, -184.4, 142),
    Object.freeze({ kind: "lotPaver", rect: Object.freeze([-274, 104, -262, 166]), only: "road" }),
    zone("courtGrey", -241.3, 141.4, -193.4, 143.7),
    zone("courtGrey", -266.4, 144.4, -260.8, 155),
    zone("courtGrey", -260.8, 149.6, -241.3, 154.1),
  ),
  // 圖資那條校內車道緊貼建築館西牆；B33、A10 照片中間隔著綠帶與門架，車道往西移 3～5 公尺（取代第 187 條同一條車道的線，南段接回它的線）。
  lane: Object.freeze({ start: at(-265.8, 17.9), next: at(-265.7, 20.2), laneWidth: 4.4, line: line([-265.8, 17.9], [-265.7, 20.2], [-264.4, 104], [-266.6, 114], [-269, 121], [-269, 160], [-266.4, 169], [-265.2, 190], [-264.4, 204], [-261.5, 218.9], [-260.7, 226], [-259.3, 231.4]) }),
  lawns: list(
    { name: "建築館西綠帶北", ring: rect(-266.3, 119.3, -260.9, 144.4) },
    { name: "建築館西綠帶南", ring: rect(-266.3, 155.2, -260.9, 168.6) },
  ),
  // B18 的大榕樹。
  trees: list(photoTree(-198.4, 108.2, "banyan", 1.9, { dim: 0.55, boxed: true })),
  // 跟忠勤樓那一輪（第 187 條 ZQ_GROUNDS.trees）同一批樹，只讓這一份單獨看得到；併進正式版時整行不要。門前第三株由 z 153.4 移到 156.1，讓開穿堂口與門架屋頂。
  standInTrees: list(...[[-262.2, 126.5, 16.5], [-262.2, 134.8, 17.5], [-262.3, 156.1, 17], [-262.2, 158.4, 15.5], [-262, 163.4, 18.5]].flatMap(([x, z, high]) => conifer(x, z, high)), photoTree(-214.4, 157.2, "banyan", 1.2, { squash: 0.72, dim: 0.7 }), photoTree(-238, 145, "banyan", 1.4, { dim: 0.72 })),
  ring: Object.freeze({ at: at(-198.4, 108.2), radius: 3.6, wall: 0.35, high: 0.45, sides: 20 }),
  hedge: Object.freeze({ tint: GREEN, box: Object.freeze({ width: 0.8, height: 0.62 }), lines: list([at(-259.4, 118.2), at(-252, 118.2)], [at(-246, 118.3), at(-234.2, 118.3)], [at(-220.6, 118.3), at(-208.2, 118.3)], [at(-202, 118.2), at(-190.2, 118.2)], [at(-189.6, 118.6), at(-189.6, 125.4)], [at(-189.6, 127.8), at(-189.6, 140.8)]) }),
  shrub: Object.freeze({ box: Object.freeze({ width: 1.3, height: 0.95 }), lines: list([at(-264.2, 136.8), at(-264.2, 143.8)], [at(-264.2, 152.4), at(-264.2, 156.1)]) }),
  paintSkip: Object.freeze([Object.freeze([-274, 104, -262, 180])]),
  pots: Object.freeze({ spots: potSpots, size: 0.78, foot: 0.66, high: 0.66, flower: Object.freeze({ width: 0.84, height: 0.36, length: 0.84 }) }),
  // B16 樓前矮棕櫚：走棕櫚系統會讓全校的影子多一萬多個三角形，改成幾十片四邊形併進大樓網格。
  palms: Object.freeze({ spots: Object.freeze([120.6, 123, 125.2, 129.9, 132.4, 135.2, 138.4].map((z) => at(-190.8, z))), trunk: Object.freeze({ radius: 0.13, height: Object.freeze([2.5, 3.1]) }), frond: Object.freeze({ count: 13, length: 1.75, width: 0.62, rise: 0.75, droop: 1.35, fold: 0.2, joints: 3, lifts: Object.freeze([2.6, 1.5, 0.5]) }) }),
  bollards: Object.freeze({ size: 0.13, high: 0.8, spots: list([-256.9, 109], [-259.2, 110.8], [-261.4, 112.6], [-263.4, 114.4]) }),
});
