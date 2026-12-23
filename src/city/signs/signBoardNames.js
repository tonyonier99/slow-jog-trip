// 規則見 docs/技術規範.md 第 9 節第 201 條（招牌內容：店名全是虛構的，電話不可能打得通）。
const list = (...items) => Object.freeze(items);
const art = (value) => Object.freeze(value);
const TEL = "TEL 0123-4567";
const MOBILE = "0900-000-000";

export const WIDE_BOARDS = list(
  art({ title: "豪柴炸雞排", font: "heavy", make: "lightbox", lay: "photo", photo: "chicken", back: list("#e02a1c", "#b3130f"), ink: "#ffe23a", rim: "#5a0a08", sub: "現炸・不裁切・可切塊", subInk: "#ffffff", slant: 0.12, wear: 0.35 }),
  art({ title: "黑露茶坊", font: "song", make: "letters", lay: "modern", back: list("#23332d", "#1d2b26"), ink: "#e9dfc6", en: "HEILU TEA HOUSE", wear: 0.1 }),
  art({ title: "阿好姨麵線", font: "brush", make: "lightbox", lay: "side", back: list("#ffd21f", "#f3bd12"), ink: "#c0140f", side: list("大腸・蚵仔", TEL), sideInk: "#1c2a6b", seal: "古早味", sealBack: "#c0140f", wear: 0.75 }),
  art({ title: "鼎邊小鍋燒", font: "kai", make: "wood", lay: "modern", back: list("#5b3a22", "#4a2e1a"), ink: "#f3e6cb", en: "意麵・雞絲麵・烏龍", wear: 0.4 }),
  art({ title: "貓步娃娃屋", font: "round", make: "lightbox", lay: "side", back: list("#7a3ec2", "#f06aa8"), ink: "#ffffff", rim: "#3b1470", shade: "#ff2f8e", side: list("24小時營業", "選物販賣機"), sideInk: "#fff27a", wear: 0.1 }),
  art({ title: "宇帆手機維修", font: "black", make: "lightbox", lay: "items", back: list("#0f58b8", "#0a3f8c"), ink: "#ffffff", items: list("換螢幕", "換電池", "二手機", "包膜"), itemBack: "#ffd400", itemInk: "#0a3f8c", wear: 0.3 }),
  art({ title: "慶陞水電行", font: "black", make: "tin", lay: "side", back: list("#e8e6de", "#d9d6cb"), ink: "#1d4fa0", side: list("抓漏・馬達・冷氣", MOBILE), sideInk: "#c01c17", wear: 0.95 }),
  art({ title: "昭明眼鏡", font: "retro", make: "letters", lay: "modern", back: list("#f1efe8", "#e4e1d8"), ink: "#17386b", en: "CHAOMING OPTICAL", wear: 0.35 }),
  art({ title: "頤仁藥局", font: "black", make: "lightbox", lay: "side", back: list("#ffffff", "#f1f4ef"), ink: "#0b7a3c", side: list("健保處方調劑", "嬰兒奶粉・尿布"), sideInk: "#c01c17", seal: "藥", sealBack: "#c01c17", wear: 0.4 }),
  art({ title: "粉角刈包", font: "heavy", make: "lightbox", lay: "strip", back: list("#f8efe0", "#f1e4cd"), ink: "#1a1613", strip: "控肉・花生粉・酸菜", stripBack: "#b3261e", stripInk: "#fff4d8", wear: 0.2 }),
  art({ title: "小樹自助洗衣", font: "soft", make: "lightbox", lay: "side", back: list("#d9f0fb", "#a9dcf3"), ink: "#1566a6", side: list("24H 洗・脫・烘", "可換零錢"), sideInk: "#0d3d68", wear: 0.15 }),
  art({ title: "翊品影印", font: "black", make: "lightbox", lay: "items", back: list("#ffd900", "#f7c800"), ink: "#141414", items: list("膠裝", "海報", "名片", "掃描"), itemBack: "#141414", itemInk: "#ffd900", wear: 0.6 }),
  art({ title: "滾滾麻辣鍋", font: "rough", make: "lightbox", lay: "photo", photo: "noodle", back: list("#1a1212", "#3a0d0a"), ink: "#ff3a22", rim: "#ffd6a0", sub: "小辣・中辣・大辣・要命辣", subInk: "#ffd98a", wear: 0.25 }),
  art({ title: "午後三點", font: "hand", make: "letters", lay: "modern", back: list("#d9cbb4", "#cdbda3"), ink: "#3a2a1e", en: "coffee & cake", script: true, wear: 0.15 }),
  art({ title: "老擔乾麵", font: "song", make: "tin", lay: "side", back: list("#f3efe2", "#e5dfcc"), ink: "#b3201a", side: list("餛飩湯・滷蛋・小菜", "週一公休"), sideInk: "#3b3a36", wear: 1.0 }),
  art({ title: "型染髮藝", font: "retro", make: "metal", lay: "modern", back: list("#3b3d40", "#2b2d30"), ink: "#f2f2ee", en: "HAIR SALON", wear: 0.2 }),
  art({ title: "阿海海產店", font: "marker", make: "lightbox", lay: "bold", back: list("#d43a35", "#bf2b28"), ink: "#1d3f9c", rim: "#f6efe0", wear: 0.7 }),
  art({ title: "炙炙串燒", font: "brush", make: "metal", lay: "modern", back: list("#141210", "#1d1a17"), ink: "#f7f1e3", en: "炭火・生啤・深夜營業", wear: 0.15 }),
  art({ title: "芋見冰", font: "soft", make: "lightbox", lay: "photo", photo: "ice", back: list("#efe4f7", "#cdb4e4"), ink: "#5b2a86", sub: "芋圓・剉冰・豆花・仙草", subInk: "#7a4aa6", wear: 0.1 }),
  art({ title: "學林自助餐", font: "black", make: "lightbox", lay: "side", back: list("#1f8a48", "#17703a"), ink: "#ffffff", side: list("每日現炒", "便當 60 元起"), sideInk: "#ffe95a", wear: 0.8 }),
  art({ title: "滿滿來彩券行", font: "black", make: "lightbox", lay: "side", back: list("#f7c21a", "#e03a1c"), ink: "#c0140f", rim: "#fff6cf", side: list("刮刮樂", "現場對獎"), sideInk: "#ffffff", wear: 0.45 }),
  art({ title: "湄南小廚", font: "marker", make: "lightbox", lay: "strip", back: list("#0e7f86", "#0a666c"), ink: "#fff3c9", strip: "打拋豬・綠咖哩・涼拌青木瓜", stripBack: "#f2b52c", stripInk: "#3a2205", wear: 0.3 }),
  art({ title: "衣角選物", font: "song", make: "letters", lay: "modern", back: list("#f4f2ee", "#ebe8e2"), ink: "#1b1b1b", en: "CORNER WEAR", wear: 0.05 }),
  art({ title: "禾豐機車行", font: "black", make: "tin", lay: "items", back: list("#1f5fae", "#174a8a"), ink: "#ffffff", items: list("換油", "補胎", "驗車", "買賣"), itemBack: "#f3f0e4", itemInk: "#c01c17", wear: 0.9 }),
  art({ title: "大聲公鹹酥雞", font: "marker", make: "lightbox", lay: "strip", back: list("#f47a16", "#e4600c"), ink: "#ffffff", rim: "#5a1c04", strip: "四季豆・甜不辣・魷魚・米血", stripBack: "#3a1204", stripInk: "#ffd24a", slant: 0.1, wear: 0.4 }),
  art({ title: "阿勝燒臘", font: "black", make: "lightbox", lay: "bold", back: list("#cf1f2b", "#b91822"), ink: "#ffffff", wear: 0.5 }),
  art({ title: "米粒飯糰", font: "soft", make: "wood", lay: "modern", back: list("#c9a87c", "#b8956a"), ink: "#3a2413", en: "RICE BALL & SOY MILK", wear: 0.2 }),
  art({ title: "柴火牛肉麵", font: "brush", make: "lightbox", lay: "photo", photo: "beef", back: list("#fbf6ea", "#efe4c8"), ink: "#a3130e", sub: "紅燒・清燉・乾拌", subInk: "#2d2017", wear: 0.5 }),
  art({ title: "套房出租", font: "black", make: "lightbox", lay: "arrow", back: list("#fff200", "#ffe600"), ink: "#d0100c", side: list("由此上 2F", MOBILE), sideInk: "#131313", wear: 0.5 }),
  art({ title: "鴻運來當舖", font: "song", make: "lightbox", lay: "side", back: list("#ffffff", "#f7f3e6"), ink: "#c0140f", side: list("汽機車借款", "免留車"), sideInk: "#134a9c", seal: "當", sealBack: "#c0140f", wear: 0.55 }),
  art({ title: "天橋腳雞排", font: "black", make: "lightbox", lay: "bold", back: list("#f8f5ec", "#ece6d6"), ink: "#c4161c", wear: 0.6 }),
  art({ title: "夜歸人清粥小菜", font: "kai", make: "lightbox", lay: "strip", back: list("#b01c17", "#93120f"), ink: "#ffe58a", strip: "營業至凌晨三點", stripBack: "#ffe58a", stripInk: "#93120f", wear: 0.6 }),
);

export const LONG_BOARDS = list(
  art({ title: "轉角星選物販賣機", font: "round", make: "lightbox", lay: "side", back: list("#150d22", "#2b1746"), ink: "#fbe7bd", rim: "#8a4fb0", shade: "#c79ae0", side: list("24小時營業", "全台幣 10 元"), sideInk: "#ffe84a", seal: "夾", sealBack: "#ff4fa3", wear: 0.15 }),
  art({ title: "巷弄炸雞堡", font: "black", make: "lightbox", lay: "photo", photo: "chicken", back: list("#cf2219", "#b81812"), ink: "#ffdc3c", sub: "現點現炸・內用外帶・宵夜", subInk: "#ffffff", wear: 0.55 }),
  art({ title: "滿漁港熱炒 100", font: "brush", make: "lightbox", lay: "photo", photo: "rice", back: list("#123c7a", "#0c2c5c"), ink: "#ffffff", rim: "#0a1e40", sub: "海鮮・快炒・冰啤酒・包廂", subInk: "#ffd84a", wear: 0.5 }),
  art({ title: "夜貓子宵夜", font: "black", make: "lightbox", lay: "side", back: list("#17181a", "#202226"), ink: "#f6f5f0", side: list("滷味・炸物・鍋燒", "18:00－03:00"), sideInk: "#ffffff", seal: "宵", sealBack: "#c8261d", wear: 0.4 }),
);

export const STRIPS = list(
  art({ title: "炸物・滷味・飲料・宵夜", font: "black", make: "cloth", back: list("#d22a20", "#c02018"), ink: "#fff6dc", wear: 0.7 }),
  art({ title: "早餐・午餐・晚餐・宵夜・外送", font: "round", make: "cloth", back: list("#f3efe4", "#e8e2d2"), ink: "#1f6a3a", wear: 0.8 }),
  art({ title: "歡迎光臨  營業中  現點現做  請稍候", font: "pixel", make: "led", back: list("#0a0a0a", "#0a0a0a"), ink: "#ff3418", wear: 0.2 }),
  art({ title: "WELCOME   新品上市   第二件半價", font: "pixel", make: "led", back: list("#0a0a0a", "#0a0a0a"), ink: "#38ff62", wear: 0.2 }),
);
