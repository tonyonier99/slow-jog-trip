// 文華路東側 z −146～−132 公寓一樓外搭的鐵皮小吃攤（照片 A28）。見 docs/技術規範.md 第 9 節第 225 條「文華路小吃攤」。
const at = (x, z) => Object.freeze([x, z]);
const span = (from, to) => Object.freeze([from, to]);
const list = (...items) => Object.freeze(items.map((item) => (typeof item === "object" ? Object.freeze(item) : item)));
const spec = (fields) => Object.freeze(fields);
const part = (look, s, y, t) => ({ look, s: span(...s), y: span(...y), t: span(...t) });

const FRONT_X = -291;
// 座標：s 由北往南（從馬路上看由左到右）、t 往馬路為正，公寓外牆在 t −2.8。
export const FOOD_ROW = spec({
  from: at(FRONT_X, -147), to: at(FRONT_X, -132.5), wide: 14.5, wall: -2.8, deep: -2.74, high: 2.92,
  floor: 0.03,
  back: list({ s: span(0, 6), look: "cornerNight" }, { s: span(6, 9), look: "cornerNight" }, { s: span(9, 14.5), look: "cornerBrown" }),
  dividers: list(0, 1.55, 5.85, 8.95, 10.9, 14.5),
});

// 左邊的炸物攤：紅白條紋遮雨棚、白底招牌、鐵框玻璃攤。
export const FRY = spec({
  awning: spec({ s: span(1.45, 5.75), high: span(2.42, -1.0), low: span(1.98, 0.42), stripe: 0.17, skirt: 0.13, looks: list("cornerOrange", "cornerCream") }),
  signs: list({ s: span(3.45, 5.55), y: span(1.46, 1.88), t: 0.16 }, { s: span(1.75, 3.05), y: span(1.42, 1.78), t: -0.35, name: "menu", crop: Object.freeze([0, 0.66, 0.5, 1]) }),
  posts: list([1.62, -0.35], [3.2, -0.35], [3.35, 0.1], [5.6, 0.1]),
  shelf: part("cornerSteel", [1.7, 5.6], [0.86, 0.92], [-1.0, 0.1]),
  skirt: part("cornerGrey", [1.75, 5.55], [0.05, 0.86], [-0.9, 0.02]),
  things: list(
    part("cornerPale", [2.4, 3.1], [0.92, 1.28], [-0.9, -0.5]), part("cornerWhite", [3.7, 4.5], [0.92, 1.22], [-0.75, -0.25]), part("cornerDark", [4.6, 5.3], [0.92, 1.1], [-0.8, -0.3]),
    part("cornerRed", [1.85, 2.2], [0.92, 1.12], [-0.6, -0.3]), part("cornerPale", [3.4, 5.4], [0.5, 0.54], [0.02, 0.06]),
  ),
  net: spec({ s: span(0.1, 5.9), y: 2.62, t: span(-2.7, -0.2), steps: 14, sag: 0.16, look: "cornerNet" }),
});

// 中間的小吃店：灰鐵皮檯、鐵皮雨遮、一字一片的布簾、裡面掛燈與層架。
export const NOODLE = spec({
  counter: part("cornerSteel", [6.05, 8.8], [0.05, 1.18], [-0.12, 0]),
  seams: list(6.95, 7.85), top: part("cornerWood", [6.0, 8.85], [1.18, 1.23], [-0.4, 0.06]),
  roof: spec({ s: span(5.75, 9.35), high: span(2.98, -1.2), low: span(2.6, 0.55), ribs: 24, look: "cornerGrey", edge: "cornerSteel" }),
  noren: spec({ s: span(6.3, 8.45), y: span(1.92, 2.3), t: -0.5, count: 6 }),
  posts: list(6.0, 8.8),
  shelves: list({ s: span(6.2, 8.7), t: -2.6 }), rows: list(0.9, 1.35, 1.8), goods: list("cornerGoods", "cornerCream", "cornerGoods3", "cornerSteel", "cornerGoods2", "cornerRed"),
  stove: list(part("cornerSteel", [6.4, 7.7], [0.05, 0.82], [-1.7, -1.1]), part("cornerDark", [6.5, 6.95], [0.82, 1.02], [-1.6, -1.2]), part("cornerAlu", [7.1, 7.5], [0.82, 1.12], [-1.6, -1.25]), part("cornerAlu", [8.0, 8.6], [0.05, 1.6], [-2.2, -1.6])),
  lamps: list(6.7, 7.4, 8.1), glow: spec({ s: span(6.5, 8.3), y: span(2.42, 2.46), t: span(-1.5, -1.42) }),
  pots: list([5.95, 0.3, 0.16, 0.34], [8.95, 0.28, 0.13, 0.3]),
});

// 右邊的窄門、人字形採光罩、磚柱與放下來的紅帆布。
export const ALLEY = spec({
  door: spec({ s: span(9.1, 10.35), y: span(0.03, 2.5), t: -2.75, look: "cornerRed" }),
  fence: spec({ s: span(9.45, 10.75), y: span(0.1, 1.25), t: -1.3, every: 0.12, look: "cornerIron" }),
  gable: spec({ s: span(8.5, 10.75), low: 2.62, high: 3.55, t: span(-2.8, 0.1), look: "cornerSoffit", bar: 0.05 }),
  pier: spec({ s: span(10.75, 11.15), y: span(0, 2.75), t: span(-0.25, 0.1), look: "cornerRed", foot: 0.8, brick: "cornerGoods3", course: 0.085 }),
  paper: spec({ s: span(10.82, 11.08), y: span(1.2, 1.78), t: 0.115 }),
  tarp: spec({ s: span(11.2, 14.3), y: span(0.16, 2.72), t: 0.02, columns: 36, rows: 3, fold: 0.04, look: "cornerTarp", roof: span(-2.8, 0.15) }),
});

// 二樓外面：鐵架、冷氣、投光燈。
export const FOOD_UPPER = spec({
  rack: spec({ s: span(10.2, 12.0), y: span(2.95, 4.1), t: span(-2.7, -1.6), look: "cornerIron", bar: 0.045 }),
  // 冷氣掛在陽台欄杆外：over 是陽台外緣離店面線多遠。
  over: 1.75, coolers: list([6.75, 3.3, 0.1], [7.75, 3.3, 0.1]),
  spot: spec({ s: 7.15, y: 4.9, reach: 1.3 }),
});

const boxRing = ([x0, x1], [z0, z1]) => list(at(x0, z0), at(x1, z0), at(x1, z1), at(x0, z1));
// 中間留著窄門那一段：公寓靠 z −137.15 那一點判斷自己臨不臨路，封死了騎樓、陽台、招牌會整面消失。
export const FOOD_SOLIDS = list(boxRing([-291.1, -288.4], [-146.95, -138.1]), boxRing([-291.1, -288.4], [-136.25, -132.7]));
// 店前一排機車（A28 前景）。
export const FOOD_SCOOTERS = spec({ line: list(at(-292.3, -140.6), at(-292.3, -133.6)), turn: Math.PI / 2, tight: true });
