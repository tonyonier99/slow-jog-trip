// 規則見 docs/技術規範.md 第 9 節第 141 條（布告欄公告內容是自擬的一般高中校內公告，不寫校名、不放校徽）。
const FONT = '"PingFang TC", "Noto Sans CJK TC", "Microsoft JhengHei", sans-serif';
const sheet = (title, lines, paper, ink = 0x22262b) => Object.freeze({ title, lines: Object.freeze(lines), paper, ink });

export const NOTICE_BOARD = Object.freeze({
  material: "noticeFace",
  pixels: Object.freeze([1024, 440]),
  felt: 0x3d5f48,
  anisotropy: 8,
  roughness: 0.85,
  layout: Object.freeze({ columns: 3, rows: 2, pad: 22, gap: 26 }),
  sheet: Object.freeze({ tilt: Object.freeze([-0.02, 0.012, -0.008, 0.018, -0.014, 0.006]), titleFont: `700 34px ${FONT}`, lineFont: `500 22px ${FONT}`, inset: 16, lineGap: 40, rule: 2 }),
  sheets: Object.freeze([
    sheet("公告　第二次段考", ["高一、高二：12/24～12/26", "高三：12/23～12/25", "請提早十分鐘進入考場"], 0xf7f5ee),
    sheet("圖書館開放時間", ["週一至週五 07:30～17:30", "週六 08:00～12:00", "寒假開放時間另行公告"], 0xf3ecd2),
    sheet("社團成果發表會", ["12/27（六）13:30", "綜合大樓四樓演藝廳", "歡迎全校師生參加"], 0xdde9f3),
    sheet("防災疏散演練", ["1/6（二）第三節", "聽到警報依路線疏散", "集合地點：田徑場"], 0xf6dcdc),
    sheet("失物招領", ["請至學務處生輔組認領", "保管期限一個月", "逾期依規定處理"], 0xf7f5ee),
    sheet("校園交通安全", ["騎乘機車請戴安全帽", "校內車輛請慢行", "上下學請走人行道"], 0xe4f0dc),
  ]),
});
