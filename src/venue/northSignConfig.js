const list = (...items) => Object.freeze(items);
const spec = (fields) => Object.freeze(fields);
const cell = (box, fields) => spec({ box: list(...box), wear: 0.35, ...fields });

export const NORTH_SHEET = spec({ base: list(2048, 1024), scale: spec({ high: 1, low: 0.5 }), bleed: 3, anisotropy: 8 });
export const NORTH_GLOW = 1.3;

export const NORTH_ARTS = spec({
  ice: cell([0, 0, 1024, 396], { make: "lightbox", lay: "ice", back: list("#dfe6f4", "#cdd7ec"), latin: "MIKO", title: "手工冰品", ink: "#5d6b8c", photo: "ice", wear: 0.2 }),
  fruit: cell([0, 396, 720, 160], { make: "cloth", lay: "fruit", back: list("#24306e", "#1a2458"), title: "新鮮水果", font: "plain", ink: "#f0e27a", sub: "鮮奶・檸檬・甘蔗", wear: 0.45 }),
  sale: cell([720, 396, 304, 160], { make: "cloth", lay: "sale", back: list("#f3c92e", "#edbd1c"), title: "冰奶茶", font: "plain", ink: "#b3202a", price: "35", wear: 0.2 }),
  stripe: cell([0, 556, 1024, 150], { make: "lightbox", lay: "stripe", back: list("#f2f2ef", "#e9e9e5"), bands: list(list(0.1, 0.27, "#2a6fb5"), list(0.4, 0.68, "#e2a21c"), list(0.78, 0.93, "#1f8f8c")), wear: 0.12 }),
  noodle: cell([0, 706, 720, 110], { make: "metal", lay: "line", back: list("#c8283c", "#a81f32"), title: "牛肉湯麵・炒飯", font: "plain", ink: "#f7ecd8", wear: 0.45 }),
  canvas: cell([720, 706, 304, 110], { make: "cloth", lay: "line", back: list("#8c4a3c", "#743a30"), title: "牛肉麵", font: "plain", ink: "#caa593", wear: 0.75 }),
  flag: cell([0, 816, 420, 208], { make: "cloth", lay: "flag", back: list("#d3232f", "#b81a27"), title: "全店特價", font: "plain", ink: "#fbf3ea", sub: "餐點・熱飲", wear: 0.2 }),
  motor: cell([420, 816, 400, 208], { make: "metal", lay: "motor", back: list("#e9c02c", "#d6a91b"), title: "機車換油", font: "plain", ink: "#1b2f7a", sub: "換胎・清洗", wear: 0.5 }),
  hoarding: cell([1024, 0, 1024, 112], { make: "metal", lay: "hoarding", back: list("#2aa3bd", "#2596b2"), title: "安全第一", latin: "CAMPUS NORTH GATE", ink: "#e9f6f8", wear: 0.2 }),
  cabin: cell([1024, 112, 1024, 240], { make: "metal", lay: "cabin", back: list("#d5e4ee", "#c2d7e6"), title: "行動創新教室", latin: "MOBILE LEARNING LAB", ink: "#3f6f9c", wear: 0.2 }),
  gym: cell([1024, 352, 480, 256], { make: "metal", lay: "gym", back: list("#1c1d21", "#141519"), latin: "NORTH HALL", ink: "#d9b25a", wear: 0.1 }),
  notice: cell([1504, 352, 160, 256], { make: "paper", lay: "notice", back: list("#f1f0ec", "#e6e4dd"), title: "營業中", font: "plain", ink: "#b52a2f", wear: 0.3 }),
  poster: cell([1664, 352, 384, 256], { make: "paper", lay: "poster", back: list("#ece5d6", "#dcd2bd"), title: "現做套餐", font: "plain", ink: "#7a3c22", photo: "rice", wear: 0.3 }),
  buffet: cell([1024, 608, 640, 136], { make: "lightbox", lay: "line", back: list("#f4efdf", "#eadfc0"), title: "自助餐", font: "black", ink: "#c02a24", wear: 0.45 }),
  chicken: cell([1024, 744, 640, 136], { make: "board", lay: "line", back: list("#d6402c", "#b9301f"), title: "雞肉飯・滷味", font: "plain", ink: "#f8e9b8", wear: 0.4 }),
  douhua: cell([1024, 880, 640, 136], { make: "lightbox", lay: "line", back: list("#4f8f5c", "#3d7a4b"), title: "豆花・燒仙草", font: "plain", ink: "#f4f4e6", wear: 0.4 }),
  wash: cell([1664, 608, 128, 408], { make: "lightbox", lay: "column", back: list("#eef3f6", "#dde7ee"), title: "自助洗衣", font: "soft", ink: "#2a62a8", wear: 0.35 }),
  rent: cell([1792, 608, 128, 408], { make: "lightbox", lay: "column", back: list("#f1ddb0", "#e4c98c"), title: "雅房出租", font: "black", ink: "#a8241f", wear: 0.5 }),
  water: cell([1920, 608, 128, 408], { make: "lightbox", lay: "column", back: list("#3a66a8", "#2b518c"), title: "水電冷氣", font: "plain", ink: "#f2f2ec", wear: 0.45 }),
  hallGlass: cell([820, 816, 204, 208], { make: "metal", lay: "hallGlass", back: list("#4d5b60", "#768488"), ink: "#c8d4d6", wear: 0 }),
});
