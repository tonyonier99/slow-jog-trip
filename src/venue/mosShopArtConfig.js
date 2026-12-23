// 摩斯門兩側店面的圖集內容：店名全部虛構。見 docs/技術規範.md 第 9 節第 224 條「圖集」。
const list = (...items) => Object.freeze(items);
const art = (value) => Object.freeze(value);
const group = (columns, cell, top) => art({ columns, cell: list(...cell), top });

export const SHOP_SHEET = art({
  base: 2048,
  size: art({ high: 2048, low: 1024 }),
  bleed: 3,
  anisotropy: 8,
  groups: art({
    tone: group(32, [64, 64], 0),
    goods: group(32, [64, 64], 64),
    board: group(2, [1024, 160], 192),
    poster: group(10, [204, 256], 832),
    menu: group(4, [512, 192], 1344),
    toy: group(16, [128, 160], 1536),
    blade: group(12, [170, 352], 1696),
    emblem: group(5, [400, 260], 1696),
  }),
});

// 夜晚亮度寫在圖集的透明度：0 不亮、1 全亮。
const tone = (color, night) => art({ color, night });
export const TONES = art({
  wall: tone("#cfc5b2", 0.42),
  wallShade: tone("#8f8778", 0.2),
  ceiling: tone("#a59d8e", 0.3),
  lamp: tone("#fff4dc", 1),
  warm: tone("#ffd79a", 1),
  shelf: tone("#d9d2c4", 0.45),
  wood: tone("#a5794c", 0.3),
  woodDark: tone("#5f4531", 0.14),
  floor: tone("#8d8475", 0.16),
  dark: tone("#1d2022", 0.03),
  dusk: tone("#34363a", 0.08),
  navy: tone("#1f3b49", 0.1),
  steel: tone("#a4a8a8", 0.25),
  panel: tone("#c9c5bd", 0.34),
  panelRib: tone("#a9a59d", 0.26),
  pack: tone("#b9b2a6", 0.28),
  packDark: tone("#6f6a64", 0.16),
  screen: tone("#54606a", 0.55),
  bean: tone("#3b2a20", 0.06),
  green: tone("#2c4b3a", 0.1),
  redWall: tone("#a8282b", 0.24),
  cloth: tone("#f0ebe0", 0.4),
});

const board = (title, font, back, ink, more = {}) => art({ title, font, back, ink, night: 0.12, letter: 1, ...more });
export const BOARDS = list(
  board("時露茶", "song", "#2b2927", "#e6dcc8", { en: "SHI LU TEA", spaced: true }),
  board("寶貓轉蛋", "round", "#c3272c", "#fff6e8", { sub: "全日 24 小時營業", night: 0.4 }),
  board("禾青藥局", "black", "#26302d", "#e9efe6", { mark: "#4f9a5c", sub: "健保・處方調劑" }),
  board("爐邊小館", "kai", "#3a2a22", "#f1dfbf", { sub: "牛肉麵・湯飯" }),
  board("春木糖", "soft", "#2f3a40", "#f4e9d6", { en: "HARUKI SUGAR", spaced: true }),
  board("夜貓餐屋", "round", "#27303a", "#ffe7b0", { sub: "宵夜・炸物・飲料" }),
  board("貓步髮屋", "round", "#e9e4d8", "#24313c", { sub: "洗髮・剪髮・染髮", night: 0.45, mark: "#b8453a" }),
  board("", "plain", "#e9e2cc", "#a45a2c", { banner: "tea", sub: "鮮奶茶・果茶 新上市", night: 0.3 }),
);

const poster = (title, photo, back, ink, more = {}) => art({ title, photo, back, ink, night: 0.4, ...more });
export const POSTERS = list(
  poster("鮮果茶", "tea", "#dfe6d2", "#5b6b3a"),
  poster("冰沙季", "ice", "#f2dfe0", "#a8475a"),
  poster("炸物", "chicken", "#f3e3bf", "#8a4a1c"),
  poster("牛肉麵", "beef", "#efe6d8", "#7d2a1e"),
  poster("公休日", null, "#f4f0e4", "#3c3c3c", { rows: 5 }),
  poster("請洽店主", null, "#eef0ea", "#2f4a63", { rows: 7 }),
  poster("炒飯", "rice", "#f0dfb4", "#7a4a18"),
  poster("湯麵", "noodle", "#e2e8e0", "#33503f"),
  poster("抓一抓", null, "#f7e9ea", "#b4262c", { blobs: 6 }),
  poster("新品上市", null, "#e6edf1", "#30607c", { blobs: 5 }),
  poster("", "tea", "#cfd8bf", "#5b6b3a", { tall: true }),
  poster("本日特價", null, "#fbf3d2", "#a5452a", { rows: 4, blobs: 2 }),
);

const row = (name, price) => list(name, price);
export const MENUS = list(
  art({ title: "飲品", back: "#efe9da", ink: "#3b3a36", photo: "tea", night: 0.75, rows: list(row("紅茶", "35"), row("奶茶", "55"), row("檸檬綠茶", "60"), row("鮮奶茶", "65"), row("冬瓜茶", "40"), row("果汁", "70")) }),
  art({ title: "麵食", back: "#e8dfcc", ink: "#5a2f1f", photo: "noodle", night: 0.65, rows: list(row("牛肉麵", "130"), row("湯麵", "70"), row("餛飩", "80"), row("滷味", "50"), row("炒飯", "85"), row("青菜", "40")) }),
  art({ title: "炸物", back: "#2d2a28", ink: "#f0e2c4", photo: "chicken", night: 0.6, rows: list(row("雞排", "85"), row("雞塊", "45"), row("魷魚", "90"), row("甜不辣", "40"), row("米血", "35"), row("四季豆", "40")) }),
  art({ title: "洗剪染燙", back: "#eef0f0", ink: "#2c3d4a", photo: null, night: 0.6, rows: list(row("洗髮", "150"), row("剪髮", "300"), row("染髮", "900"), row("燙髮", "1200"), row("洗剪", "400"), row("染燙", "1800")) }),
);

export const TOYS = art({
  cards: list(list("#d7e6ea", "#5f8fa8", "#e2b64c"), list("#f1e3d3", "#c05b45", "#6e9a78"), list("#e4e1ee", "#8a78b0", "#d98a9a"), list("#e9eed8", "#7da25a", "#d9a24a"), list("#f3dfe2", "#cc6b7c", "#7f9dbf"), list("#dfe3e6", "#56616e", "#c9853a"), list("#f5ecd0", "#cf9a3a", "#5b87a0"), list("#e0eae4", "#4f8f80", "#d0705a")),
  capsules: list("#d2564f", "#e4b84a", "#5f9dc0", "#7fb07a", "#e7e2d8", "#c98bb0"),
  night: 0.42,
});

const pack = (back, block, ink) => list(back, block, ink);
export const GOODS = art({
  night: 0.4,
  looks: list(
    pack("#e9e5dc", "#4f86a6", "#2f3d46"), pack("#d9dfd4", "#5f8f5f", "#2f4632"), pack("#efe3cf", "#c98a3f", "#5a3a1c"), pack("#e6d6d3", "#b8514a", "#5a2320"),
    pack("#d3d8dc", "#7a8791", "#2b3238"), pack("#f0ece2", "#d9b65a", "#5c4a1c"), pack("#c9d6d8", "#3f7480", "#1f3a40"), pack("#e4dccb", "#8a6a4a", "#3d2c1c"),
    pack("#dcd3df", "#83699b", "#3a2c48"), pack("#ede7dd", "#c26a55", "#5e2b20"), pack("#cfd9c6", "#8aa24f", "#3b471f"), pack("#e8e8e4", "#9a9a94", "#3c3c38"),
    pack("#b84f45", "#efe2d0", "#efe2d0"), pack("#3f6476", "#e6e3d8", "#e6e3d8"), pack("#c8a053", "#f3ead2", "#4a3614"), pack("#50775a", "#e9e6d6", "#e9e6d6"),
  ),
});

const blade = (title, font, back, ink, more = {}) => art({ title, font, back, ink, night: 0.35, ...more });
export const BLADES = list(
  blade("時露茶", "song", "#2f4247", "#e9e2d2", { photo: "tea", base: "#1b1c1d", band: "#ebe6da" }),
  blade("請往二樓", "black", "#f1efe8", "#ffffff", { split: "#2f8a58" }),
  blade("爐邊小館", "kai", "#6d2a22", "#f3e2bd"),
  blade("洗剪染燙", "plain", "#e8e6dc", "#2f4c66"),
  blade("轉蛋", "round", "#c3272c", "#fff3df"),
  blade("宵夜", "round", "#232a33", "#ffd98a"),
);

export const EMBLEM = art({ slot: 3, title: "BEAN HOUSE", ink: "#e8e4d6", back: "#17191b", night: 0.75 });
export const SHOP_NIGHT = art({ level: 1.15, day: 0.24, direct: 0.42, roughness: 0.62, cut: 0.25 });
