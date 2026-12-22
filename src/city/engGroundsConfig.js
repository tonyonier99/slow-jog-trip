// 規則見 docs/技術規範.md 第 9 節第 190 條「樓前」：工學館四周的花台、花缽、綠籬花壇、樹、草地、廣場分隔帶（world 是遊戲世界座標、local 是館內座標；位置由 B36、B37、B38、B71 的像素方向換算）。
const at = (x, z) => Object.freeze([x, z]);
const list = (...items) => Object.freeze(items.map((item) => Object.freeze(item)));
const ring = (...points) => Object.freeze(points.map((point) => Object.freeze(point)));
const tree = (x, z, kit, scale, dim, extra = {}) => ({ free: true, at: at(x, z), kit, scale, dim, ...extra });

const GREEN = 0x4f6a2f;
const strip = (...rect) => Object.freeze(rect);
const BED = at(-140.4, 227.8);
const BED_EAST = at(-134.6, 228.6);

export const ENG_GROUNDS = Object.freeze({
  view: Object.freeze({ south: 85, north: 60 }),
  hedge: Object.freeze({
    front: Object.freeze({ box: Object.freeze({ width: 1.1, height: 0.75 }), cards: "hedge", tint: GREEN, lines: list([at(-158.5, 209.2), at(-147.6, 208.6)], [at(-146.2, 208.5), at(-134.6, 207.9)], [at(-122.6, 207.3), at(-112, 206.8)]) }),
    west: Object.freeze({ box: Object.freeze({ width: 1.3, height: 0.85 }), cards: "hedge", tint: GREEN, lines: list([at(-164.6, 231.4), at(-161.2, 228.2), at(-156.4, 225.2), at(-153.2, 222.6)]) }),
    east: Object.freeze({ box: Object.freeze({ width: 1.2, height: 0.8 }), cards: "hedge", tint: GREEN, lines: list([at(-86.6, 180.6), at(-85.9, 199.6)], [at(-87.9, 156.8), at(-87.2, 173.6)]) }),
  }),
  shrubs: list({ line: ring([-142.2, 224.2], [-139.8, 222.4], [-136.6, 222.6], [-134.4, 224.6]), scale: 0.75, lift: 0 }, { line: ring([-140.2, 226.2], [-137.6, 225.4]), scale: 0.95, lift: 0 }, { line: ring([-129.9, 227.6], [-129.6, 231.2], [-132, 235.2]), scale: 0.42, lift: 0 }),
  // 太極形花壇（B36）：兩個修剪成圓背的彎月，大圓（半徑 outer）被另一個圓（中心往 toward 度偏 shift、半徑 bite）咬掉一口；角度 0 朝東、90 朝南。
  crescents: Object.freeze({
    steps: 26,
    profile: Object.freeze([[0, 0.12], [0.05, 0.62], [0.2, 0.9], [0.5, 1], [0.8, 0.9], [0.95, 0.62], [1, 0.12]].map((point) => Object.freeze(point))),
    shapes: list(
      { at: BED, outer: 8.8, shift: 4, bite: 6.9, toward: -14, from: 0, to: 238, height: 0.62, tone: "clipGreen" },
      { at: BED_EAST, outer: 5.8, shift: 2.6, bite: 4.3, toward: -112, from: -80, to: 215, height: 0.72, tone: "clipPurple" },
    ),
  }),
  bed: Object.freeze({ at: at(-138.4, 228), radius: 9.6 }),
  lawns: list(
    { kind: "park", name: "工學館南草坪", ring: ring([-163.4, 219.6], [-126, 217.8], [-122.4, 220], [-121.4, 228.6], [-122.6, 234.4], [-124.4, 239.3], [-143.9, 239.5], [-144.7, 238.4], [-146.2, 236.6], [-148.2, 235.4], [-151, 234.9], [-157, 235], [-163.4, 236.4]) },
    { kind: "lawn", name: "工學館樓前草帶", ring: ring([-160.4, 207.6], [-111, 205.4], [-111, 211.6], [-126, 212.3], [-160.4, 214.2]) },
  ),
  // 步道往兩側鋪滿時的停止線：比草坪外框再往南 1.4 公尺，草坪才會貼到紅磚收邊。
  paveStops: list(ring([-163.4, 219.6], [-126, 217.8], [-121.4, 220], [-121.4, 240.7], [-143.9, 240.9], [-146.2, 238.2], [-151, 236.4], [-163.4, 237.6]), ring([-160.4, 207.6], [-111, 205.4], [-111, 211.6], [-126, 212.3], [-160.4, 214.2])),
  // 圖資那條沿行政大樓北面的步道 6 公尺寬、往北鼓到草坪裡，縮窄後草坪才到得了紅磚收邊；往南那條的北端同樣縮短 3.4 公尺。
  roadWidths: list({ start: at(-259.2, 243.6), next: at(-253.5, 243.3), line: ring([-259.2, 243.6], [-253.5, 243.3], [-186.3, 242.3], [-172.5, 241.8], [-132.3, 241.9], [-122.6, 241.9], [-111.7, 242.5]), width: 2.4 }, { start: at(-132.3, 242), next: at(-132.1, 282), line: ring([-132.3, 245.4], [-132.1, 282]) }),
  curb: Object.freeze({ width: 0.2, height: 0.1, lines: list(ring([-163.4, 236.4], [-157, 235], [-151, 234.9], [-148.2, 235.4], [-146.2, 236.6], [-144.7, 238.4], [-143.9, 239.5], [-140.4, 239.6], [-124.4, 239.3], [-122.6, 234.4], [-121.4, 228.6], [-122.4, 220])) }),
  trees: list(
    tree(-166, 222.6, "banyan", 1.9, 0.72),
    tree(-121.5, 213.8, "banyan", 1.95, 0.72),
    tree(-114.5, 222.5, "banyan", 1.9, 0.72),
    tree(-104.8, 226.4, "round", 2.3, 0.8),
    tree(-140.4, 214.6, "round", 0.95, 1, { squash: 1.25 }),
    tree(-157.6, 211.0, "round", 1.3, 0.6, { squash: 0.62 }),
    tree(-85.6, 164.8, "banyan", 1.5, 0.66),
    tree(-85.5, 156.5, "banyan", 1.6, 0.62),
    tree(-141.3, 149.8, "banyan", 0.85, 0.95),
    tree(-131.5, 143.4, "banyan", 1.75, 0.6),
    tree(-169.2, 152.6, "banyan", 0.62, 0.55, { squash: 0.6, boxed: true }),
  ),
  // 樹冠很密的傘形榕樹（B36 草坪兩側、B38 西北角）：位置、冠底與冠頂高、半徑。
  crownView: 70,
  crowns: Object.freeze({
    south: list({ at: at(-166, 222.6), y: Object.freeze([4, 14]), radius: 10 }, { at: at(-121, 214.4), y: Object.freeze([4.6, 14.5]), radius: 8.4 }, { at: at(-113.4, 222.8), y: Object.freeze([4.4, 15.5]), radius: 8.6 }),
    north: list({ at: at(-182.6, 157), y: Object.freeze([5.8, 17]), radius: 9 }),
  }),
  // 北側兩個相連的水泥弧形花台（B71），館內座標。
  kidneys: Object.freeze({
    height: 0.45,
    width: 0.38,
    outlines: list(
      ring([-161.4, 150.4], [-161.7, 148.7], [-162.8, 147.3], [-164.8, 146.5], [-167.2, 146.3], [-168.9, 146.7], [-169.8, 147.6], [-169.9, 149.6], [-169.6, 152.2], [-164.6, 152.2], [-164.6, 150.4]),
      ring([-169.9, 147.7], [-170.5, 146.7], [-171.5, 146.3], [-172.5, 146.7], [-173.1, 147.9], [-173, 150.2], [-172.2, 152.2], [-170.9, 152.9], [-169.9, 152.2]),
    ),
  }),
  pots: Object.freeze({ radius: 0.47, height: 0.9, sides: 12, z: 141.4, plant: Object.freeze({ scale: 0.42, reach: 0.22 }), xs: Object.freeze([-190.4, -187.5, -184.6, -181.7, -176.2, -173.3, -170.4, -167.5, -164.6, -161.7, -158.8, -155.9]) }),
  // 北側廣場的分隔帶與沿樓磚道（館內座標）：[x0, z0, x1, z1]。
  strips: list(
    { kind: "engPink", rect: strip(-176.6, 106, -175.7, 141.9) }, { kind: "engPink", rect: strip(-164.6, 106, -163.7, 141.9) },
    ...[114.8, 124.2, 133.6].map((z) => ({ kind: "engPink", rect: strip(-190, z, -156, z + 0.9) })),
    { kind: "engTan", rect: strip(-180.1, 106, -179.1, 141.9) },
    { kind: "engPath", rect: strip(-176, 142.2, -91, 152) },
    { kind: "engEdge", rect: strip(-190, 141.9, -91, 142.2) },
  ),
  brickYard: Object.freeze({ x: -177.4, z: Object.freeze([163, 171]), back: -171.4, height: 2.6, thick: 0.24, cap: 0.08, humps: list({ x: at(-176.6, -174.2), z: at(163.8, 166.4) }, { x: at(-176.6, -174.2), z: at(167.4, 170.2) }), hump: Object.freeze({ spring: 2.4, rise: 1.1, sides: 6 }) }),
  flags: list({ at: at(-149.2, 217), high: 3.6, lamp: false }, { at: at(-127.1, 212.2), high: 3.6, lamp: false }, { at: at(-125.2, 237.4), high: 4.6, lamp: true }),
  flag: Object.freeze({ radius: 0.06, wide: 0.72, drop: Object.freeze([1.7, 0.3]), gap: 0.1, stripe: 0.16, lampRadius: 0.42, lampHeight: 0.28 }),
});
