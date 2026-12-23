// 西門右側轉角的串燒店與西鄰紅色鐵皮樓。見 docs/技術規範.md 第 9 節第 225 條「南側街角」。
const at = (x, z) => Object.freeze([x, z]);
const span = (low, high) => Object.freeze([low, high]);
const path = (...points) => Object.freeze(points.map(([x, z]) => at(x, z)));
const list = (...items) => Object.freeze(items.map((item) => (typeof item === "object" ? Object.freeze(item) : item)));
const spec = (fields) => Object.freeze(fields);
const block = (look, x, y, z) => ({ look, x: span(...x), y: span(...y), z: span(...z) });
const part = (look, s, y, t) => ({ look, s: span(...s), y: span(...y), t: span(...t) });

// 從西往東、繞過東北轉角再往南；左手邊是街道。
const FRONT = path([-292.6, 240.35], [-286.2, 240.35], [-285.3, 240.55], [-284.6, 241.0], [-284.2, 241.7], [-284.05, 242.6], [-284.0, 246.6]);

export const WEST_SHOP = spec({
  front: FRONT,
  // 店面座標：s 從東北角往西、t 往街上（負的是店裡）。
  frame: spec({ from: at(-284.0, 240.35), to: at(-292.6, 240.35) }),
  blocks: list(
    block("westWallGrey", [-292.5, -284.25], [3.55, 6.5], [240.75, 246.4]),
    block("cornerGrey", [-292.55, -292.15], [0, 3.55], [240.45, 240.7]),
    block("cornerBrown", [-292.55, -292.15], [0, 3.55], [240.7, 246.4]),
    block("cornerBrown", [-292.15, -284.6], [0, 3.55], [244.6, 246.4]),
    block("westPostTan", [-288.85, -288.6], [0, 3.35], [240.6, 240.85]),
    block("westPostTan", [-284.55, -284.3], [0, 3.35], [242.2, 242.45]),
    block("westPostTan", [-284.55, -284.3], [0, 3.35], [246.0, 246.25]),
  ),
  room: spec({ s: span(0.6, 8.15), y: span(0.075, 3.4), deep: 4.2 }),
  shutter: spec({ s: span(1.0, 4.5), y: span(0.075, 3.0), t: -1.35, every: 0.105, box: 0.32 }),
  flags: spec({ s: span(1.25, 4.35), y: span(1.72, 2.24), t: -0.32, count: 4, sag: 0.12 }),
  crates: list(part("cornerWood", [1.35, 2.75], [0.12, 0.84], [-1.0, -0.38]), part("cornerWood", [4.95, 6.05], [0.075, 0.98], [-0.95, -0.3]), part("cornerWood", [2.85, 4.2], [0.5, 0.84], [-0.95, -0.42])),
  tops: list(part("cornerSteel", [1.25, 4.35], [0.84, 0.88], [-1.05, -0.3]), part("cornerSteel", [4.88, 6.12], [0.98, 1.02], [-1.0, -0.24])),
  legs: list(1.3, 2.8, 4.25),
  // 檯面上的托盤、調味罐、保麗龍盒；店裡的烤台、水槽、櫃子。
  things: list(
    part("cornerAlu", [1.45, 1.95], [0.88, 0.95], [-0.9, -0.5]), part("cornerDark", [2.05, 2.5], [0.88, 0.94], [-0.85, -0.45]), part("cornerCream", [2.6, 2.95], [0.88, 1.06], [-0.9, -0.6]),
    part("cornerAlu", [3.05, 3.55], [0.88, 0.96], [-0.85, -0.45]), part("cornerRed", [3.65, 3.85], [0.88, 1.1], [-0.8, -0.6]), part("cornerCream", [3.9, 4.2], [0.88, 1.02], [-0.8, -0.5]),
    part("cornerNavy", [2.9, 3.7], [0.08, 0.32], [-0.7, -0.15]), part("cornerCream", [3.75, 4.3], [0.08, 0.42], [-0.75, -0.3]),
    part("cornerAlu", [5.05, 5.55], [1.02, 1.1], [-0.85, -0.45]), part("cornerDark", [5.62, 5.95], [1.02, 1.28], [-0.85, -0.55]),
    part("cornerSteel", [6.7, 8.0], [0.075, 0.86], [-2.9, -2.2]), part("cornerDark", [6.75, 7.95], [0.86, 1.02], [-2.85, -2.25]),
    part("cornerAlu", [4.9, 6.2], [0.075, 0.9], [-3.9, -3.3]), part("cornerPale", [6.9, 7.7], [0.075, 1.75], [-4.0, -3.4]),
    part("cornerGoods", [7.3, 7.9], [0.08, 0.36], [-0.85, -0.4]), part("cornerPale", [7.1, 7.6], [0.08, 0.2], [-0.5, -0.1]),
  ),
  bottles: list([2.15, 0.94, -0.65], [2.27, 0.94, -0.6], [2.39, 0.94, -0.66], [3.72, 1.1, -0.7], [5.1, 1.1, -0.6], [5.24, 1.1, -0.7], [5.4, 1.1, -0.62]),
  stools: list([0.35, -0.75], [0.8, -0.45], [0.15, -1.4], [6.5, -1.3], [7.1, -1.55], [7.75, -1.2], [6.6, -2.0]),
  tables: list([7.0, -1.75, 0.55]),
  gas: list([4.65, -0.75], [8.0, -2.6]),
  hood: spec({ s: span(6.6, 8.05), y: span(2.1, 2.55), t: span(-3.0, -2.1), look: "cornerSteel", duct: spec({ s: 7.3, t: -2.5, radius: 0.18, to: 3.4 }) }),
  poster: spec({ s: span(5.0, 6.6), y: span(1.3, 2.6), t: -4.17, crop: Object.freeze([0.44, 0.05, 0.67, 0.95]) }),
  bulbs: spec({ every: 1.25, t: 0.55, y: 2.93 }),
  // 屋外的排風管：從店頂往上折過看板後面。
  duct: spec({ look: "cornerAlu", radius: 0.2, points: Object.freeze([[-291.3, 6.5, 243.4], [-291.3, 8.4, 243.4]].map(Object.freeze)), cap: 0.34 }),
  gutter: spec({ look: "cornerPale", under: "cornerColumn", out: span(0.05, 0.5), y: span(3.55, 3.7), band: span(3.7, 3.95) }),
  awning: spec({ high: spec({ out: 0.2, y: 3.52 }), low: spec({ out: 1.28, y: 3.12 }), sag: 0.07, hem: 0.2, scallop: 0.3, steps: 5, every: 1.72, trim: "cornerPurpleDark", pipe: "cornerWhite", arm: "cornerIron" }),
  board: spec({ out: 0.42, y: span(3.95, 7.5), rise: 0.12, cuts: 36, depth: 0.16, rim: "cornerAlu", rimTall: 0.06, brace: spec({ every: 1.6, out: -0.35 }), lamps: spec({ every: 2.1, reach: 0.9, up: 0.25 }) }),
  roofBoard: spec({ s: span(2.9, 8.9), y: span(7.6, 9.0), t: -1.2, posts: list(3.0, 4.9, 6.8, 8.8) }),
  umbrella: spec({ at: at(-282.75, 244.6), high: 2.35, radius: 1.25, drop: 0.42, look: "cornerCream" }),
});

const NEXT_FACE = 241.3;
export const WEST_NEXT = spec({
  // 座標：s 從東往西。
  frame: spec({ from: at(-293.35, NEXT_FACE), to: at(-299.2, NEXT_FACE) }),
  body: spec({ x: span(-299.2, -293.35), z: span(NEXT_FACE, 250.2), y: span(2.8, 10) }),
  wide: 5.85,
  windows: list({ s: span(1.75, 5.2), y: span(4.55, 6.5), sashes: 3, transom: 0.5, frame: "cornerColumn", bar: 0.07 }, { s: span(1.4, 4.9), y: span(7.5, 8.9), sashes: 3, transom: 0, frame: "cornerSteel" }),
  // 封住的窗：鏽橘色板、剝落的白板。
  patches: list(part("cornerOrange", [0.75, 1.65], [5.55, 6.2], [0, 0.06]), part("cornerPale", [0.45, 0.8], [5.5, 6.1], [0, 0.05]), part("cornerCream", [0.45, 1.65], [4.95, 5.55], [0, 0.05]), part("cornerBrown", [0.45, 1.65], [4.5, 4.95], [0, 0.05])),
  cage: spec({ out: 0.75, y: span(4.2, 9.6), levels: list(6.55, 9.6), posts: list(0.35, 1.7, 3.45, 5.75), thick: 0.05, look: "cornerSteel" }),
  ladder: spec({ s: span(0.02, 0.36), y: span(4.3, 9.4), t: 0.14, every: 0.34, bar: 0.035, look: "cornerBrown" }),
  sign: spec({ s: span(0.05, 5.8), y: span(2.92, 4.14), t: span(0, 0.95) }),
  // 招牌底下：黑洞、掛架、綠色攤車、檯面、照片板。
  dark: spec({ s: span(0, 5.85), y: span(0.075, 2.9), deep: 3 }),
  tall: part("cornerPale", [0.15, 0.72], [0.35, 2.55], [0.35, 0.62]),
  stall: spec({ s: span(1.2, 5.7), y: span(0.78, 2.02), t: 0.72, top: spec({ y: 0.72, thick: 0.05, t: span(0.1, 1.05) }), slot: spec({ s: span(1.5, 4.7), y: span(1.34, 1.56) }), low: spec({ y: span(0.3, 0.66), t: 0.8 }), base: spec({ y: span(0.075, 0.3), t: span(0.1, 0.7) }) }),
  hooks: spec({ y: span(2.38, 2.72), t: 0.45, every: 0.34 }),
  steps: spec({ s: span(0.1, 0.75), y: 0.72, t: span(0.55, 1.05), look: "cornerPale" }),
});

export const WEST_SHOP_AFRAME = spec({ from: at(-292.75, 236.95), to: at(-293.5, 237.15), y: span(0.12, 1.05), lean: 0.28, bar: 0.04, look: "cornerRed" });

const boxRing = ([x0, x1], [z0, z1]) => path([x0, z0], [x1, z0], [x1, z1], [x0, z1]);
export const WEST_SHOP_SOLIDS = Object.freeze([
  boxRing([-292.5, -284.25], [241.0, 246.4]),
  boxRing([-299.2, -293.0], [240.3, 250.2]),
  boxRing([-293.55, -292.7], [236.8, 237.4]),
  boxRing([-282.9, -282.6], [244.45, 244.75]),
]);
// 圖資這兩棟的量體跟照片差太多，拿掉改用上面的建模。
export const WEST_SHOP_ABSENT = Object.freeze([at(-289, 244.5), at(-296.5, 246)]);
