// 規則見 docs/技術規範.md 第 9 節第 69 條（招牌店名）。
const list = (...items) => Object.freeze(items);
const spec = (value) => Object.freeze(value);
const board = (title, line) => spec({ title, line });

export const SIGN_NAMES = spec({
  boards: list(
    board("阿成早餐", "蛋餅 ‧ 漢堡 ‧ 奶茶"),
    board("永和五金", "水電材料 ‧ 鎖匙"),
    board("吉安雜貨", "菸酒 ‧ 飲料 ‧ 日用品"),
    board("春美小吃", "滷肉飯 ‧ 貢丸湯"),
    board("老王牛肉麵", "紅燒 ‧ 清燉 ‧ 小菜"),
    board("文華雞排", "現炸 ‧ 外帶"),
    board("金田水電行", "冷氣 ‧ 抓漏 ‧ 配線"),
    board("仁和藥局", "健保特約 ‧ 處方調劑"),
    board("大順機車行", "修理 ‧ 保養 ‧ 輪胎"),
    board("明亮眼鏡行", "驗光 ‧ 配鏡"),
    board("阿香滷味", "現點現滷"),
    board("小琪美髮", "剪髮 ‧ 染燙 ‧ 護髮"),
    board("佳佳洗衣店", "乾洗 ‧ 修改衣褲"),
    board("福記冰店", "剉冰 ‧ 豆花 ‧ 粉圓"),
    board("興隆文具行", "影印 ‧ 書籍 ‧ 禮品"),
    board("家常便當", "排骨 ‧ 雞腿 ‧ 素食"),
    board("東昌米行", "米 ‧ 油 ‧ 雜糧"),
    board("美珍水餃館", "水餃 ‧ 酸辣湯"),
    board("順發手機維修", "換螢幕 ‧ 換電池"),
    board("和平中醫診所", "針灸 ‧ 推拿"),
    board("快樂補習班", "國中 ‧ 高中 ‧ 英數"),
    board("天天鮮果汁", "木瓜牛奶 ‧ 檸檬汁"),
    board("新新麵包坊", "每日現烤"),
    board("阿德燒臘", "叉燒 ‧ 油雞 ‧ 烤鴨"),
    board("海濱海產粥", "虱目魚粥 ‧ 炒飯"),
    board("長安鐘錶", "修理 ‧ 換電池"),
    board("光明電器行", "冷氣 ‧ 冰箱 ‧ 洗衣機"),
    board("美崙咖啡", "手沖 ‧ 鬆餅"),
    board("阿通麵線", "大腸麵線 ‧ 臭豆腐"),
    board("好運彩券行", "樂透 ‧ 刮刮樂"),
    board("阿嬤古早味", "粉粿 ‧ 杏仁茶"),
    board("鴻福茶飲", "珍奶 ‧ 鮮奶茶"),
    board("南濱民宿", "雅房 ‧ 套房"),
    board("和興汽車修理", "板金 ‧ 烤漆"),
    board("宏益寵物店", "美容 ‧ 用品"),
    board("聯合牙醫", "健保 ‧ 矯正"),
    board("小美服飾", "女裝 ‧ 童裝"),
    board("一品炒飯", "炒飯 ‧ 炒麵 ‧ 湯"),
    board("夜貓鹽酥雞", "宵夜 ‧ 外帶"),
    board("千里鞋店", "運動鞋 ‧ 皮鞋"),
    board("巷口豆漿", "豆漿 ‧ 飯糰"),
    board("勝利刻印", "印章 ‧ 打鑰匙"),
    board("和樂自助餐", "合菜 ‧ 便當"),
    board("福星串燒", "居酒屋 ‧ 啤酒"),
  ),
  blades: list("阿成早餐", "永和五金", "吉安雜貨", "春美小吃", "牛肉麵", "雞排", "水電行", "藥局", "機車行", "眼鏡", "美髮", "洗衣", "冰店", "便當", "補習班", "旅社"),
  banners: list(
    board("吉屋出租", "雅房 ‧ 套房 ‧ 請洽一樓"),
    board("店面出租", "請洽屋主"),
    board("冷氣清洗", "安裝 ‧ 保養 ‧ 移機"),
    board("新店開幕", "全面九折"),
  ),
});

export const SIGN_LOOK = spec({
  font: '"PingFang TC", "Heiti TC", "Noto Sans CJK TC", "Microsoft JhengHei", sans-serif',
  serif: '"Songti TC", "Noto Serif CJK TC", "PMingLiU", serif',
  serifShare: 0.25,
  palettes: list(
    spec({ back: "#c42a22", text: "#ffffff", line: "#ffe08a" }),
    spec({ back: "#ffffff", text: "#c42a22", line: "#2a4f9a" }),
    spec({ back: "#f4c21c", text: "#b0201a", line: "#1d1a17" }),
    spec({ back: "#1f5fa8", text: "#ffffff", line: "#ffe08a" }),
    spec({ back: "#2f7d4a", text: "#ffffff", line: "#f6eed8" }),
    spec({ back: "#1b1b1d", text: "#ffd24a", line: "#f2efe8" }),
    spec({ back: "#f6f2e8", text: "#1f3f7a", line: "#c42a22" }),
    spec({ back: "#e8641e", text: "#ffffff", line: "#1d1a17" }),
    spec({ back: "#7a2a7a", text: "#ffffff", line: "#ffe08a" }),
  ),
  banner: list(spec({ back: "#fbfbf6", text: "#c42a22", line: "#1f3f7a" }), spec({ back: "#f4c21c", text: "#1d1a17", line: "#c42a22" })),
  rim: 0.06,
  inset: 6,
});

const SIZE = Object.freeze({ high: 2048, low: 1024 });

export const SIGN_ATLAS = spec({
  size: SIZE,
  base: 2048,
  boards: spec({ columns: 4, rows: 11, cell: list(512, 128), top: 0 }),
  banners: spec({ columns: 4, rows: 1, cell: list(512, 256), top: 1408 }),
  blades: spec({ columns: 16, rows: 1, cell: list(128, 384), top: 1664 }),
});

export const SIGN_PLACE = spec({
  board: spec({ lift: 0.12, height: 0.82, proud: 0.14, inset: 0.18, maxWidth: 4.4, edge: 0.04 }),
  blade: spec({ from: 3.45, width: 0.62, thick: 0.12, standoff: 0.22, height: list(2.0, 4.4), roofGap: 0.5, ratio: 3 }),
  hanging: spec({ width: 1.1, height: 0.28, bottom: 2.5, rod: 0.02, fromBack: 0.45 }),
  banner: spec({ width: list(2.4, 3.6), lift: 1.3, proud: 0.03, minEdge: 4.5, ratio: 2, place: list(0.25, 0.5), roofGap: 0.3, drop: 1 }),
  home: spec({ width: list(1.2, 1.8), pad: 0.4, above: list(0.25, 0.6), casing: 0.06, face: 0.07 }),
  bracket: spec({ inset: 0.1, rod: 0.02, drop: 0.03, gap: 0.01 }),
  zones: spec({
    fengchia: spec({ dense: spec({ streets: list("文華路", "逢甲路", "西安街", "文華路138巷", "文華路162巷"), near: list(-280, 150), within: 140 }), board: list(0.95, 0.7), blade: list(0.7, 0.35), banner: list(0.12, 0.06), home: 0.06 }),
    meilun: spec({ dense: spec({ streets: list("民權路", "中美路", "府前路"), near: list(-60, -110), within: 0 }), board: list(0.85, 0.6), blade: list(0.5, 0.25), banner: list(0.1, 0.05), home: 0.04 }),
    qijiaochuan: spec({ dense: spec({ streets: list("南濱路", "南濱路一段", "和平路", "中原路"), near: list(0, 0), within: 0 }), board: list(0.5, 0.3), blade: list(0.15, 0.05), banner: list(0.04, 0.02), home: 0.05 }),
  }),
  salts: spec({ board: 1501, blade: 1502, banner: 1503, pick: 1504, height: 1505, lit: 1506, hang: 1507, width: 1508, home: 1509 }),
  lit: 0.85,
});
