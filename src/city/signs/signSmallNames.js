// 規則見 docs/技術規範.md 第 9 節第 201 條（攤位小牌、直招、菜單海報的內容）。
const list = (...items) => Object.freeze(items);
const art = (value) => Object.freeze(value);
const YELLOW = list("#ffd91a", "#fbc80f");
const RED = list("#d4201a", "#b81610");
const WHITE = list("#fbfaf4", "#f0ede2");
const DARK = list("#1c1b1a", "#262422");
const small = (title, sub, font, back, ink, wear, more = {}) => art({ title, sub, font, back, ink, wear, make: "lightbox", lay: "small", subInk: ink, ...more });
const blade = (title, foot, font, back, ink, wear, more = {}) => art({ title, foot, font, back, ink, wear, make: "lightbox", lay: "blade", ...more });

export const SMALL_BOARDS = list(
  small("阿寶雞蛋糕", "原味・起司・鮮奶油", "round", YELLOW, "#a3130e", 0.5),
  small("浪花小丸子", "8 顆 60 元", "pop", RED, "#ffffff", 0.35, { subInk: "#ffe24a" }),
  small("炭火烤玉米", "沙茶・甜辣・奶油", "kai", DARK, "#ffd24a", 0.6),
  small("巷尾臭豆腐", "酥炸 60・麻辣 70", "black", YELLOW, "#141414", 0.8, { subInk: "#c0140f" }),
  small("大腸包小腸", "黑胡椒・蒜味・芥末", "black", WHITE, "#c0140f", 0.7),
  small("鮮打木瓜牛奶", "現切現打", "soft", list("#ff9a4a", "#f57f24"), "#ffffff", 0.3),
  small("QQ地瓜球", "一份 40・大份 60", "round", list("#fbe6b8", "#f4d796"), "#7a3b0c", 0.25),
  small("爐邊胡椒餅", "炭火現烤", "kai", list("#8c2a16", "#731f0f"), "#ffe9bd", 0.55),
  small("整隻炸魷魚", "NT$ 100", "round", list("#1564b8", "#0f4c90"), "#ffffff", 0.4, { subInk: "#ffe24a" }),
  small("冰鎮滷味", "自選秤重", "song", WHITE, "#18181a", 0.65, { subInk: "#c0140f" }),
  small("現榨果汁", "柳橙・檸檬・甘蔗", "marker", list("#4bab3a", "#36902a"), "#ffffff", 0.35),
  small("糖葫蘆", "番茄・草莓・蜜餞", "pop", list("#f7d6de", "#f2bccb"), "#c0140f", 0.2),
  small("紅豆車輪餅", "紅豆・奶油・芋頭 15 元", "black", YELLOW, "#7a2a0c", 0.75),
  small("手甩蔥抓餅", "加蛋・加起司", "marker", RED, "#fff05a", 0.6),
  small("豆乳炸雞", "一份 70 元", "heavy", list("#fff1cf", "#f7e0a8"), "#c23a10", 0.2),
  small("粉圓鮮奶", "黑糖・現煮", "soft", DARK, "#f4d8b0", 0.15),
  small("全館 199", "飾品・髮夾・耳環", "black", list("#ff4f8e", "#ee2f74"), "#ffffff", 0.35, { subInk: "#fff27a" }),
  small("5 雙 100", "襪子・內搭褲", "black", YELLOW, "#d0100c", 0.6),
  small("手機殼・貼膜", "現場包膜 10 分鐘", "black", list("#2a2f8a", "#1f236b"), "#ffffff", 0.3),
  small("帽子專賣", "老帽・漁夫帽 290", "retro", WHITE, "#1b1b1b", 0.4),
  small("刀削牛排", "鐵板・麵・蛋 130", "rough", DARK, "#ff8a2a", 0.4, { subInk: "#ffffff" }),
  small("石磨腸粉", "鮮蝦・叉燒", "kai", list("#e9f2e4", "#d6e6cd"), "#235b32", 0.3),
  small("營業中", "OPEN", "pixel", list("#0a0a0a", "#0a0a0a"), "#ff3418", 0.1, { make: "led" }),
  small("歡迎光臨 內用外帶", "", "pixel", list("#0a0a0a", "#0a0a0a"), "#ffb51e", 0.1, { make: "led" }),
  small("停車場由此進", "", "black", list("#1356a8", "#0f4688"), "#ffffff", 0.7, { lay: "arrow", make: "metal" }),
  small("請往二樓", "", "black", WHITE, "#c0140f", 0.6, { lay: "arrow", make: "metal" }),
  small("手工鍋燒意麵", "", "brush", list("#ebe5d6", "#dcd4c0"), "#1c1a18", 0.55, { make: "cloth" }),
  small("炭火・燒鳥", "", "brush", list("#1d2c50", "#172340"), "#f0e9d8", 0.45, { make: "cloth" }),
  small("新開幕 全面九折", "", "black", RED, "#ffef5a", 0.4, { make: "cloth" }),
  small("冷氣清洗 0900-000-000", "", "black", WHITE, "#1748a0", 0.85, { make: "cloth" }),
  small("徵 工讀生", "晚班・供餐・意洽店內", "marker", YELLOW, "#141414", 0.5, { make: "cloth" }),
  small("巷口雜貨", "菸酒・飲料・冰品", "black", list("#3a8f57", "#2c7646"), "#ffffff", 1),
);

export const BLADES = list(
  blade("現炸雞排", "80元", "heavy", RED, "#ffe23a", 0.4, { rim: "#5a0a08" }),
  blade("牛肉麵", "紅燒清燉", "brush", YELLOW, "#b3130e", 0.8),
  blade("藥局", "健保特約", "black", WHITE, "#0b7a3c", 0.4, { head: "藥", headBack: "#c01c17" }),
  blade("平價服飾", "2F", "song", list("#26213f", "#1d1932"), "#ffffff", 0.15),
  blade("眼鏡", "驗光配鏡", "retro", WHITE, "#17386b", 0.35),
  blade("網咖", "24H", "retro", list("#101826", "#16233a"), "#55dcff", 0.2, { neon: true }),
  blade("美髮", "剪・染・燙", "round", list("#f8d9e4", "#f1bdd0"), "#8c1f56", 0.45),
  blade("文理補習班", "國中・高中", "black", list("#1a55ad", "#12418a"), "#ffffff", 0.75),
  blade("當舖", "汽機車借款", "song", YELLOW, "#c0140f", 0.5),
  blade("星橋旅店", "住宿・休息", "song", list("#5a1720", "#451018"), "#f1d9a2", 0.25),
  blade("機車出租", "證件齊全即可", "black", list("#f26a1a", "#dc5710"), "#ffffff", 0.45),
  blade("數位影印", "2F", "black", YELLOW, "#141414", 0.7),
  blade("宸恩牙醫", "健保・矯正", "round", list("#e3f3fb", "#c6e6f5"), "#1263a3", 0.3),
  blade("小鍋燒", "內用外帶", "kai", list("#3a2417", "#2d1b11"), "#f6e4c0", 0.35),
  blade("手機維修", "現場修", "black", list("#0f58b8", "#0a3f8c"), "#ffffff", 0.55),
  blade("手工豆花", "冰・熱", "soft", list("#fbf4e4", "#f0e4c8"), "#7a3b1c", 0.3),
  blade("茶", "冷泡手搖", "brush", list("#1e3a2c", "#173024"), "#efe6cc", 0.1),
  blade("足體養生館", "3F", "kai", list("#6b2a86", "#54206c"), "#ffe9a0", 0.5),
  blade("撞球", "地下一樓", "heavy", list("#0f6a4a", "#0b5038"), "#ffffff", 0.7),
  blade("排骨酥麵", "湯頭現熬", "black", WHITE, "#c4161c", 0.7),
);

const row = (name, price) => Object.freeze([name, price]);
export const POSTERS = list(
  art({ title: "菜單", lay: "menu", make: "board", font: "black", back: list("#ffdf2b", "#f9cf17"), ink: "#c0140f", rowInk: "#141414", photos: list("noodle", "rice"), rows: list(row("招牌乾麵", "50"), row("炒飯", "70"), row("牛肉麵", "130"), row("餛飩湯", "45"), row("燙青菜", "35")), wear: 0.6 }),
  art({ title: "今日推薦", lay: "menu", make: "chalk", font: "hand", back: list("#1f2421", "#262c28"), ink: "#ffe08a", rowInk: "#f2f0e6", photos: list(), rows: list(row("拿鐵", "90"), row("冷萃", "110"), row("肉桂捲", "75"), row("戚風", "95")), wear: 0.3 }),
  art({ title: "飲品", lay: "menu", make: "board", font: "soft", back: list("#fff7e8", "#fde7c2"), ink: "#b3541e", rowInk: "#4a2c14", photos: list("tea"), rows: list(row("黑糖鮮奶", "60"), row("檸檬綠", "45"), row("四季春", "30"), row("冬瓜茶", "30")), wear: 0.2 }),
  art({ title: "大雞排", lay: "hero", make: "board", font: "heavy", back: list("#d4201a", "#a80f0b"), ink: "#ffe23a", photos: list("chicken"), price: "80", foot: "加辣免費", wear: 0.4 }),
  art({ title: "冰品上市", lay: "hero", make: "board", font: "round", back: list("#cdeefa", "#8fd3ef"), ink: "#0f5c9c", photos: list("ice"), price: "70", foot: "當季水果", wear: 0.25 }),
  art({ title: "熱湯麵", lay: "hero", make: "board", font: "brush", back: list("#2a1510", "#1c0e0a"), ink: "#ffe0a0", photos: list("beef"), price: "120", foot: "大碗加 20", wear: 0.35 }),
  art({ title: "吉屋出租", lay: "notice", make: "paper", font: "black", back: list("#f0261c", "#e01d14"), ink: "#ffffff", lines: list("套房・雅房", "近學校・有電梯", "0900-000-000"), wear: 0.7 }),
  art({ title: "店面出租", lay: "notice", make: "paper", font: "black", back: list("#fffbe0", "#f8f0c0"), ink: "#d0100c", lines: list("一樓 25 坪", "屋主自租", "0900-000-000"), wear: 0.9 }),
  art({ title: "徵人", lay: "notice", make: "paper", font: "marker", back: list("#ffffff", "#f3f1e8"), ink: "#141414", lines: list("內場・外場", "時薪面議", "意者內洽"), wear: 0.5 }),
  art({ title: "營業時間", lay: "notice", make: "glass", font: "song", back: list("#000000", "#000000"), ink: "#f4f2ea", lines: list("11:00－14:30", "17:00－21:30", "週二公休"), wear: 0 }),
  art({ title: "通馬桶", lay: "notice", make: "spray", font: "marker", back: list("#000000", "#000000"), ink: "#b3201a", lines: list("0900", "000-000"), wear: 0 }),
  art({ title: "搬家", lay: "notice", make: "spray", font: "marker", back: list("#000000", "#000000"), ink: "#23407e", lines: list("0900", "000-000"), wear: 0 }),
  art({ title: "買一送一", lay: "hero", make: "board", font: "heavy", back: list("#fff05a", "#ffd81a"), ink: "#e0140f", photos: list("tea"), price: "55", foot: "限平日", wear: 0.3 }),
  art({ title: "便當", lay: "menu", make: "board", font: "black", back: list("#ffffff", "#f4f1e8"), ink: "#1f7a3c", rowInk: "#1b1b1b", photos: list("rice", "chicken"), rows: list(row("排骨飯", "85"), row("雞腿飯", "95"), row("焢肉飯", "80"), row("素食", "70"), row("加飯", "10")), wear: 0.5 }),
  art({ title: "鐵捲門", lay: "plain", make: "shutter", font: "black", back: list("#8d8f8a", "#74766f"), ink: "#23407e", wear: 0.9 }),
  art({ title: "紅帆布簾", lay: "plain", make: "curtain", font: "black", back: list("#a8252a", "#8c1a1f"), ink: "#ffffff", wear: 0.8 }),
);
