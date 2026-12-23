const list = (...items) => Object.freeze(items);
const art = (value) => Object.freeze(value);
const cell = (box, fields) => art({ box: list(...box), wear: 0.35, ...fields });

export const ROW_GLOW = art({ glow: 1.6, day: 0.3 });

const NIGHT = list("#1a1024", "#120c1c");
const WHITE = list("#eceae4", "#dfdcd4");

export const ROW_ARTS = art({
  claw: cell([0, 0, 1400, 230], { make: "lightbox", lay: "claw", back: NIGHT, title: "星夜娃娃屋", font: "round", ink: "#f7e3b8", rim: "#7a2f78", shade: "#e27ab8", sub: "24小時選物販賣機", wear: 0.2 }),
  clawSide: cell([0, 230, 1400, 230], { make: "lightbox", lay: "planets", back: NIGHT, title: "娃娃屋", font: "round", ink: "#f7e3b8", rim: "#7a2f78", shade: "#e27ab8", wear: 0.25 }),
  prizes: cell([1400, 0, 324, 300], { make: "lightbox", lay: "prizes", back: list("#5a4a3c", "#2e2620"), wear: 0.1 }),
  deck: cell([1400, 300, 324, 160], { make: "metal", lay: "deck", back: list("#e8a01e", "#d08512"), wear: 0.15 }),
  topper: cell([1724, 0, 324, 100], { make: "lightbox", lay: "topper", back: list("#e8a01e", "#c9500f"), title: "選物販賣機", font: "plain", ink: "#fff3c4", rim: "#7a2208", wear: 0.15 }),
  flag: cell([1724, 100, 120, 360], { make: "cloth", lay: "flag", back: list("#dfe4ea", "#c3ccd8"), title: "營業中", font: "plain", ink: "#5a6f92", wear: 0.4 }),
  menuGlow: cell([1844, 100, 204, 360], { make: "lightbox", lay: "columns", back: list("#1c120a", "#120c08"), ink: "#f0a83a", wear: 0.2 }),
  supper: cell([0, 460, 1400, 220], { make: "lightbox", lay: "supper", back: WHITE, title: "夜貓子宵夜", font: "black", ink: "#26231f", mark: "#c23a30", sub: "炸物・滷味・鍋燒麵", wear: 0.4 }),
  supperSide: cell([1400, 460, 648, 220], { make: "lightbox", lay: "line", back: list("#dfe5e4", "#cfd6d6"), title: "滷味", font: "black", ink: "#9aa6aa", wear: 0.7 }),
  tea: cell([0, 680, 1100, 220], { make: "board", lay: "line", back: list("#dcc5c0", "#d2b8b2"), title: "冬木茶飲", font: "soft", ink: "#5a4a48", wear: 0.45, tall: 0.62 }),
  roast: cell([1100, 680, 948, 290], { make: "lightbox", lay: "line", back: list("#c0283a", "#a92032"), title: "燒臘便當", font: "black", ink: "#f2dfe0", wear: 0.5, frame: "#e9d9d6", tall: 0.8 }),
  orangeBoard: cell([0, 900, 260, 330], { make: "metal", lay: "shape", back: list("#e08a24", "#cf7414"), photo: "noodle", title: "鍋燒", font: "plain", ink: "#4a2408", wear: 0.4 }),
  yellow: cell([260, 900, 200, 160], { make: "board", lay: "line", back: list("#e8b820", "#d9a512"), title: "出租", font: "black", ink: "#2a1c08", wear: 0.5 }),
  blue: cell([460, 900, 640, 200], { make: "lightbox", lay: "line", back: list("#2f5fae", "#27529a"), title: "影印包膜", font: "black", ink: "#e6ecf4", wear: 0.55 }),
  pale: cell([460, 1100, 640, 200], { make: "lightbox", lay: "line", back: list("#e6e7e6", "#d6d8d8"), title: "機車出租", font: "black", ink: "#3a4c86", wear: 0.6 }),
  redWide: cell([1100, 970, 640, 200], { make: "lightbox", lay: "line", back: list("#c43a30", "#ad2c25"), title: "牛排館", font: "black", ink: "#f6e8d8", wear: 0.5 }),
  menuA: cell([1740, 970, 308, 460], { make: "board", lay: "menu", back: list("#f0e7d2", "#e4d8bd"), title: "菜單", font: "black", ink: "#8a2a1e", photos: list("chicken", "rice", "beef"), wear: 0.35 }),
  stallWarm: cell([0, 1300, 700, 330], { make: "lightbox", lay: "stall", back: list("#6a4a26", "#30200f"), warm: "255,190,96", photos: list("chicken", "noodle", "rice", "beef"), wear: 0.1 }),
  stallCool: cell([0, 1630, 700, 330], { make: "lightbox", lay: "stall", back: list("#4a4a44", "#232320"), warm: "226,232,220", photos: list("tea", "ice"), wear: 0.1 }),
  shutter: cell([700, 1300, 640, 420], { make: "tin", lay: "shutter", back: list("#4a3d3a", "#3a2f2d"), wear: 0.7 }),
  shutterPale: cell([700, 1720, 640, 320], { make: "tin", lay: "shutter", back: list("#a9aba8", "#96989a"), wear: 0.8 }),
  bladeRed: cell([1740, 1430, 150, 610], { make: "lightbox", lay: "column", back: list("#b52a3a", "#9c2030"), title: "自助餐館", font: "black", ink: "#f4dfe0", wear: 0.5 }),
  bladeBlue: cell([1890, 1430, 150, 610], { make: "lightbox", lay: "column", back: list("#2a57a8", "#214790"), title: "套房出租", font: "black", ink: "#e8edf4", wear: 0.5 }),
  bladeWhite: cell([1340, 1430, 200, 610], { make: "lightbox", lay: "column", back: WHITE, title: "麵食館", font: "black", ink: "#b8342a", wear: 0.55 }),
  bladeYellow: cell([1540, 1430, 200, 610], { make: "lightbox", lay: "column", back: list("#e9c02c", "#dcae1c"), title: "早餐", font: "round", ink: "#b02a1a", wear: 0.5 }),
  notice: cell([1100, 1170, 640, 130], { make: "cloth", lay: "line", back: list("#d6dce2", "#c6ced8"), title: "歡迎學生", font: "plain", ink: "#3a5a9c", wear: 0.6 }),
});
