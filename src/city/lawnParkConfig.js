// 規則見 docs/技術規範.md 第 9 節第 199 條：商學北側大草坪與春雨塘、圖書館東西兩側、人言廣場草台、丘逢甲前草坪、第一招待所草坪的外框、步道取捨與樹（世界座標，由 B02、B09、B30、B31、B35、B64、B66、B67、B78、B83、r15 的像素方向換算）。
const at = (x, z) => Object.freeze([x, z]);
const list = (...items) => Object.freeze(items.map((item) => Object.freeze(item)));
const ring = (...points) => Object.freeze(points.map(([x, z]) => at(x, z)));
const tree = (x, z, kit, scale, dim, extra = {}) => Object.freeze({ free: true, at: at(x, z), kit, scale, dim, ...extra });

const conifer = (x, z, high) => tree(x, z, "araucaria", high / 15, 0.56);

// B66 玫瑰花圃靠步道那一側的弧形紅磚收邊。
export const ROSE_CURVE = ring([20.8, 238.6], [22.4, 243], [24.3, 250], [25.1, 254], [25.3, 257.8], [24.9, 261], [23.9, 263.8]);

const LAWNS = Object.freeze({
  business: ring([20.8, 207.8], [88.6, 207.0], [88.8, 262.8], [31.8, 263.6], [31.4, 255], [30.2, 248], [27.8, 241], [24.4, 235], [20.9, 231.8]),
  eastQiu: ring([-71.6, 264.6], [-71.4, 262.4], [-70.2, 260.6], [-68, 259.7], [-62.5, 259.5], [-62.5, 274.3], [-78.4, 274.3], [-76.6, 270.4], [-73.4, 267.4]),
  westQiu: ring([-124.5, 254.6], [-113.6, 254.6], [-111.6, 256.4], [-108.4, 260], [-107.2, 263], [-106.9, 274.3], [-124.5, 274.3]),
  hostel: ring([-94, 113.4], [-134, 113.8], [-138.2, 115.4], [-155.6, 123.4], [-155.6, 143.2], [-94, 140.8]),
});

const BANYANS = list(
  { at: at(52.3, 215.6), scale: 0.95, high: 7.6, base: 3.4, radius: 3.6 },
  { at: at(58.4, 219.0), scale: 1.35, high: 10, base: 3.8, radius: 5.4 },
  { at: at(44.4, 217.6), scale: 1.35, high: 10, base: 3.9, radius: 5.4 },
  { at: at(35.2, 219.6), scale: 1.8, high: 13, base: 4.3, radius: 8 },
  { at: at(73.6, 219.4), scale: 1.5, high: 11, base: 4, radius: 6.4 },
);
const RENYAN_CROWNS = list(
  { at: at(-67, 152.5), scale: 1.55, high: 11, base: 3.6, radius: 6 },
  { at: at(-70, 166.5), scale: 1.5, high: 10.8, base: 3.6, radius: 5.8 },
);
const WEST_CROWNS = list(
  { at: at(-64.9, 244.6), scale: 1.05, high: 7.2, base: 2.7, radius: 4.2 },
  { at: at(-64.4, 236.2), scale: 1.15, high: 8, base: 2.8, radius: 4.6 },
  { at: at(-65.4, 227.8), scale: 1.2, high: 8.6, base: 3, radius: 4.8 },
  { at: at(-64.6, 262.8), scale: 1.35, high: 10, base: 3, radius: 4.6 },
  { at: at(-69.4, 268.6), scale: 1.45, high: 10.6, base: 3, radius: 5 },
);
const HOSTEL_CROWNS = list(
  { at: at(-113.4, 136.6), scale: 1.7, high: 12, base: 4, radius: 7.4 },
  { at: at(-128.2, 131.6), scale: 1.5, high: 11, base: 3.6, radius: 6.2 },
  { at: at(-104.6, 122.4), scale: 1.6, high: 11.6, base: 4, radius: 7 },
);

// B02、B09、B35 的榕樹是墨綠色，比忠勤樓的雨豆樹深。
const CROWN_TINT = 0x647d50;
const banyanOf = ({ at: [x, z], scale }) => tree(x, z, "banyan", scale, 0.56);
const crownOf = ({ at: spot, high, base, radius }) => ({ at: spot, y: at(base, high), radius, tint: CROWN_TINT });

export const LAWN_PARK = Object.freeze({
  crownView: 58,
  crowns: Object.freeze([BANYANS, RENYAN_CROWNS, WEST_CROWNS, HOSTEL_CROWNS].map((group) => list(...group.map(crownOf)))),
  lawns: list(
    { name: "商學北側大草坪", ring: LAWNS.business },
    { name: "丘逢甲東側草坪", ring: LAWNS.eastQiu },
    { name: "丘逢甲西側草坪", ring: LAWNS.westQiu },
    { name: "第一招待所草坪", ring: LAWNS.hostel },
  ),
  // 圖資春雨塘草地整塊換成上面的外框；留 0.2 公尺見方在新草坪裡佔住區域順位，別的草地自動種的樹才不會換位置。
  lawnCuts: list({ name: "春雨塘", keep: Object.freeze([Object.freeze([54, 246, 54.2, 246.2])]) }),
  // 步道取捨：B09、B78、r15 是整片草地，切過草地的寬步道拿掉（skip），只留草地外的動線。
  roads: list(
    { start: at(48.5, 209.7), next: at(51.4, 229.2), skip: true },
    { start: at(52.4, 233.1), next: at(53.3, 237), skip: true },
    { start: at(53.3, 237), next: at(55.6, 246.6), line: ring([85.9, 266.2], [90.3, 272.4], [99.9, 272.1], [110.3, 272.1]) },
    { start: at(55.6, 246.6), next: at(53.6, 246.6), skip: true },
    { start: at(73.6, 257.8), next: at(90.5, 257.7), line: ring([91.6, 267], [91.6, 257.7], [91.6, 228.7]), width: 4.4 },
    { start: at(89.8, 228.7), next: at(80.3, 228.8), skip: true },
    { start: at(80.3, 228.8), next: at(73.8, 228.8), skip: true },
    { start: at(73.8, 228.8), next: at(51.4, 229.2), line: ring([88.4, 218.4], [72, 219.9], [50, 221.4], [20.4, 222.6]), width: 1.4 },
    { start: at(-80.3, 211.8), next: at(-61.9, 211.4), line: ring([-80.3, 211.8], [-61.9, 211.4], [-59.1, 211.4], [-52.6, 211.3], [-36.9, 211], [-19.7, 210.2], [4, 208], [18.3, 205.6], [38, 205.2], [90.1, 204.6]), width: 5 },
    { start: at(-70, 240.1), next: at(-76.2, 238.8), skip: true },
    { start: at(-68.4, 250.9), next: at(-57.3, 250.9), skip: true },
    { start: at(-112.2, 213.6), next: at(-111.9, 231.2), line: ring([-112.2, 213.6], [-111.9, 231.2], [-111.7, 242.5], [-111.6, 250.6]) },
  ),
  trees: list(
    ...[...BANYANS, ...HOSTEL_CROWNS].map(banyanOf),
    ...RENYAN_CROWNS.map((spec) => Object.freeze({ ...banyanOf(spec), boxed: true })),
    ...WEST_CROWNS.map(({ at: [x, z], scale }) => tree(x, z, "round", scale, 0.55)),
    // B09 前景剛種、三腳竹架撐著的小樹。
    tree(42.2, 232.2, "canopy", 0.6, 0.5, { stake: true, squash: 0.7 }),
    // B30 步道南側五棵高樹。
    tree(-131.4, 115.4, "round", 1.55, 0.55, { squash: 0.85 }),
    tree(-136.2, 116.6, "round", 1.75, 0.55, { squash: 0.85 }),
    tree(-140.6, 118.8, "round", 1.6, 0.55, { squash: 0.85 }),
    tree(-145.4, 121.4, "round", 1.5, 0.55, { squash: 0.85 }),
    // B83 大草坪南緣：墨綠針葉樹、右邊兩棵（最右邊是原有的大樹）。
    conifer(-131.7, 100.6, 16.5),
    tree(-125.6, 97.2, "round", 1.8, 0.58, { squash: 0.8 }),
    tree(-121.8, 96.2, "round", 1.9, 0.58, { squash: 0.8 }),
  ),
  // 圖資與公園自動種的樹裡，跟照片空草坪或新位置打架的。
  treeSkip: list(
    ...[[26.9, 222.5], [21.1, 243.8], [24.7, 242.4], [46.2, 252], [-67.6, 259.3], [-101.4, 233.6], [-80.7, 234.3]].map((spot) => ({ at: at(...spot), radius: 1.2 })),
  ),
  // 自動種的樹少了 12 棵、中央草坪多了 2 棵，序號補回來。
  treeSeedShifts: list({ from: 33, add: -1 }, { from: 36, add: -1 }, { from: 58, add: 14 }),
  treeDims: list(
    { rect: Object.freeze([-62, 150, 19, 236]), dim: 0.5 },
    { rect: Object.freeze([19, 205, 95, 264]), dim: 0.5 },
    { rect: Object.freeze([-112, 205, -62, 276]), dim: 0.5 },
    { rect: Object.freeze([-112, 145, -62, 205]), dim: 0.5 },
    { rect: Object.freeze([-190, 60, -92, 145]), dim: 0.5 },
  ),
  zones: Object.freeze([
    { kind: "lawnPave", rect: [20.5, 200.8, 95, 210], only: "paving" },
    { kind: "lawnPave", rect: [20.5, 200.8, 95, 210], only: "ground" },
    { kind: "pathPlain", rect: [20.5, 214, 88.7, 226], only: "paving" },
    { kind: "roseHerring", rect: [20.2, 230, 95, 271.5] },
    { kind: "westHerring", rect: [-112, 243.5, -56, 268] },
    ...[-1.02, -0.5, 0, 0.5, 1.02].map((tilt) => ({ kind: "westDark", rect: [-85.4, 256.5, -65.4, 258.3], turn: Object.freeze({ pivot: at(-65.4, 257.4), tilt }) })),
    { kind: "hostelWalk", rect: [-193, 105, -92, 114.5] },
    { kind: "plazaRed", rect: [-84, 142, -22, 202.8] },
  ].map(({ rect, ...zone }) => Object.freeze({ ...zone, rect: Object.freeze(rect) }))),
});
