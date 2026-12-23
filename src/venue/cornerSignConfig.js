// 西門兩個街角的招牌圖集：格子、內容（店名全是虛構的，電話打不通）。見 docs/技術規範.md 第 9 節第 225 條「招牌」。
const list = (...items) => Object.freeze(items);
const art = (value) => Object.freeze(value);
const cell = (box, fields) => art({ box: list(...box), wear: 0.35, ...fields });

export const CORNER_SHEET = art({ base: 2048, size: art({ high: 2048, low: 1024 }), bleed: 3, anisotropy: 8 });

const NAVY = "#1f2d5c";
const CREAM = list("#efe6cd", "#e8c85a");

export const CORNER_ARTS = art({
  grill: cell([0, 0, 2048, 540], { make: "board", lay: "grill", back: list("#a8291c", "#d9762c"), title: "好味串燒", font: "brush", ink: "#f2c12c", rim: "#1f4fa8", wear: 0.3 }),
  sky: cell([0, 540, 640, 200], { make: "board", lay: "sky", back: list("#3f78ad", "#a9c6d8"), wear: 0.55 }),
  awning: cell([640, 540, 384, 200], { make: "curtain", lay: "plain", back: list("#4d3a75", "#3d2d60"), wear: 0.3 }),
  optical: cell([1024, 540, 1024, 256], { make: "lightbox", lay: "optical", back: list("#f1ead8", "#e9dba8"), title: "昭明眼鏡", font: "retro", ink: "#17140f", wear: 0.3 }),
  opticalSide: cell([0, 740, 1024, 256], { make: "lightbox", lay: "opticalSide", back: list("#ecc75c", "#dfae3c"), title: "昭明眼鏡", font: "retro", ink: "#17140f", wear: 0.4 }),
  opticalSquare: cell([0, 996, 340, 320], { make: "lightbox", lay: "square", back: list("#f0cf62", "#e3b440"), title: list("昭明", "眼鏡"), font: "retro", ink: "#17140f", side: "驗光", sideInk: "#c02a1c", wear: 0.35 }),
  upstairs: cell([340, 996, 200, 330], { make: "lightbox", lay: "upstairs", back: list("#f3f1ea", "#e8e5db"), title: "2F", font: "latin", ink: "#c3322b", sub: "上樓選鏡", wear: 0.4 }),
  stripe: cell([1024, 796, 1024, 120], { make: "lightbox", lay: "stripe", back: list("#f0eeea", "#e6e4df"), bands: list(list(0, 0.07, "#1b3c74"), list(0.22, 0.52, "#e0697f"), list(0.72, 1, "#2466c4")), wear: 0.25 }),
  phone: cell([540, 996, 1100, 206], { make: "metal", lay: "phone", back: list(NAVY, "#141f45"), title: "LUMO CASE", font: "latin", ink: "#eef0f4", wear: 0.15 }),
  lease: cell([540, 1202, 760, 290], { make: "cloth", lay: "lease", back: list("#f3f2ee", "#e6e5df"), title: "店面出租", font: "black", ink: "#17181a", sub: "一二樓・可分租50坪", mark: "租", markInk: "#c4252a", wear: 0.55 }),
  leasePhone: cell([540, 1492, 760, 84], { make: "cloth", lay: "line", back: list("#3b2f7c", "#33296c"), title: "0900-000-000", font: "black", ink: "#f4f2ee", wear: 0.5 }),
  green: cell([1640, 916, 300, 450], { make: "cloth", lay: "rows", back: list("#37a146", "#2b8a3a"), rows: list("冷飲豆花", "古早味", "仙草冬瓜", "紅豆牛奶"), ink: "#f3f6ee", top: 0.04, step: 0.13, wear: 0.35 }),
  greenPlain: cell([1300, 1202, 330, 200], { make: "curtain", lay: "plain", back: list("#35a045", "#2a8238"), wear: 0.4 }),
  pillar: cell([0, 1330, 220, 700], { make: "metal", lay: "pillar", back: list("#8f98a8", "#7f899b"), ink: "#ffffff", wear: 0.15 }),
  wash: cell([220, 1330, 320, 500], { make: "metal", lay: "wash", back: list("#d9333a", "#c62a31"), title: "自助洗衣", font: "plain", ink: "#f6efe9", wear: 0.2 }),
  tea: cell([540, 1580, 1020, 220], { make: "board", lay: "tea", back: list("#d98a88", "#cf7c7c"), title: "小樹茶飲", font: "soft", ink: "#f8f1ee", sub: "綠茶・奶茶・冬瓜檸檬", wear: 0.3 }),
  menu: cell([540, 1800, 1020, 240], { make: "board", lay: "stall", back: list("#6fae3a", "#8cbf3f"), title: "雞蛋糕", font: "round", ink: "#c1272d", rows: list("奶油", "紅豆", "花生", "起司", "鮪魚", "地瓜"), wear: 0.3 }),
  loop: cell([1560, 1410, 220, 630], { make: "metal", lay: "loop", back: list("#1f6473", "#1b5262"), title: "逢甲夜市", font: "plain", ink: "#f1f3ee", photo: "chicken", wear: 0.25 }),
  loopFoot: cell([1780, 1410, 150, 330], { make: "metal", lay: "food", back: list("#6f96ab", "#4f7a92"), photo: "ice", wear: 0.45 }),
  flags: cell([1300, 1402, 260, 176], { make: "curtain", lay: "flags", back: list("#ece4d2", "#dfd5bf"), title: "炭火燒", font: "brush", ink: "#2a211a", wear: 0.3 }),
  frame: cell([1780, 1740, 260, 300], { make: "board", lay: "frame", back: list("#f2f0ea", "#e6e3da"), title: "營業中", font: "plain", ink: "#1d1c1a", rows: list("燒肉", "牛肉", "雞肉"), wear: 0.35 }),
  banner: cell([1940, 916, 108, 450], { make: "cloth", lay: "banner", back: list("#3a2a5e", "#30234f"), title: "逢甲夜市", ink: "#f2efe6", wear: 0.35 }),
  noren: cell([1640, 1366, 196, 44], { make: "cloth", lay: "line", back: list("#ebe5d6", "#dcd4c0"), title: "手工鍋燒意麵", font: "brush", ink: "#1c1a18", wear: 0.4 }),
  stallName: cell([1840, 1366, 200, 44], { make: "metal", lay: "line", back: list("#f3dcd3", "#e8cbc0"), title: "天橋腳雞排", font: "black", ink: "#c4161c", wear: 0.45 }),
});

export const CORNER_INK = art({
  grid: "rgba(40,16,8,0.32)", seam: 118, wave: 9, waveDark: "rgba(110,18,8,0.34)", waveLight: "rgba(246,170,86,0.26)",
  spark: "rgba(250,240,222,0.92)", sparks: list(list(0.94, 0.24, 66, 18), list(0.9, 0.62, 36, 16), list(0.27, 0.24, 36, 14)),
  photos: list(list(0.12, 0.48, 0.17, "chicken"), list(0.765, 0.45, 0.17, "beef")),
  tag: "#19191d", tags: list(0.68, 0.79, 0.03), title: 0.4, titleWide: 0.26,
  sticker: list(0.94, 0.82, 0.052, "#4f8f3a", "#f2efe6"),
  cloud: 26, blush: list("#dfe9ef", "#2f5f94"), tilt: -0.09,
});

export const CORNER_GLOW = 1.5;
