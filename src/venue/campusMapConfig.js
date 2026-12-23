// 規則見 docs/技術規範.md 第 9 節第 216 條「校區配置圖」：樓的外框取自本遊戲的平面資料（不是照片描的），版面照維基照片目測；不寫校名、不放校徽。
const block = (number, ring) => Object.freeze({ number, ring: Object.freeze(ring.map((spot) => Object.freeze(spot))) });
const row = (code, name, english) => Object.freeze({ code, name, english });
const FONT = '"PingFang TC", "Noto Sans CJK TC", "Microsoft JhengHei", sans-serif';

export const CAMPUS_MAP = Object.freeze({
  material: "campusMapFace",
  pixels: Object.freeze([2048, 873]),
  lowShare: 0.5,
  anisotropy: 8,
  roughness: 0.42,
  paper: 0xdcdade,
  band: Object.freeze({ height: 0.125, color: 0x8d1f78, title: "校區配置圖", english: "Main Campus Map", font: `600 74px ${FONT}`, smallFont: `500 32px ${FONT}` }),
  // 圖面上南下北、西邊在右（B 看板照片）；rect 是平面圖的世界範圍（西、北、東、南），box 是在牌面上的比例。
  plan: Object.freeze({ rect: Object.freeze([-278, -112, 112, 312]), box: Object.freeze([0.14, 0.2, 0.42, 0.95]), ground: 0xc6b9da, block: 0x4b2a7b, line: 0x7a63a6, lawn: 0x5f93ab, court: 0xa892cc, font: `700 20px ${FONT}` }),
  track: Object.freeze({ at: Object.freeze([0, 0]), size: Object.freeze([176, 92]), line: 14 }),
  lawns: Object.freeze([block(0, [[21, 208], [88, 207], [88, 262], [32, 263]]), block(0, [[-195, 22], [-95, 22], [-95, 106], [-195, 106]]), block(0, [[-201, -80], [-111, -80], [-111, -54], [-201, -54]])]),
  here: Object.freeze({ at: Object.freeze([-243.5, 245.3]), color: 0xd8327c, radius: 8 }),
  list: Object.freeze({ from: Object.freeze([0.485, 0.215]), column: 0.255, line: 0.072, rows: 10, codeFont: `700 25px ${FONT}`, nameFont: `500 27px ${FONT}`, smallFont: `600 14px ${FONT}`, indent: 100, drop: 22, ink: 0x26222c, tint: 0x7b5f9f }),
  blocks: Object.freeze([
    block(1, [[-253, 255], [-252, 275], [-191, 273], [-191, 254], [-228, 254]]),
    block(2, [[-176, 254], [-176, 289], [-164, 289], [-164, 302], [-149, 301], [-149, 288], [-136, 288], [-137, 253]]),
    block(3, [[-129, 283], [-128, 310], [-64, 309], [-65, 281]]),
    block(4, [[-47, 296], [-47, 307], [22, 305], [22, 292], [-32, 293], [-32, 288], [-40, 288], [-40, 296]]),
    block(5, [[29, 275], [33, 274], [71, 273], [87, 272], [88, 284], [92, 283], [93, 302], [24, 305], [24, 289], [30, 288]]),
    block(6, [[-52, 222], [0, 221], [1, 278], [-52, 279], [-52, 264], [-52, 254]]),
    block(7, [[-191, 164], [-241, 165], [-260, 165], [-259, 209], [-190, 208]]),
    block(8, [[-173, 155], [-172, 179], [-171, 206], [-89, 202], [-92, 151]]),
    block(9, [[-13, 162], [38, 161], [38, 172], [48, 172], [48, 164], [49, 160], [52, 158], [55, 156], [58, 155], [63, 156], [66, 157], [69, 159], [70, 162], [70, 158], [90, 158], [91, 197], [-8, 199], [-9, 189], [-13, 188], [-13, 177]]),
    block(10, [[-260, 165], [-241, 165], [-241, 142], [-241, 119], [-261, 119], [-260, 144]]),
    block(11, [[-241, 119], [-241, 142], [-193, 141], [-193, 119]]),
    block(12, [[-153, 125], [-136, 124], [-135, 139], [-152, 140]]),
    block(13, [[-84, 121], [-26, 121], [-26, 142], [-84, 142]]),
    block(14, [[-15, 113], [-14, 133], [10, 133], [35, 132], [35, 129], [40, 129], [40, 115], [34, 115], [34, 112]]),
    block(15, [[40, 113], [40, 115], [40, 129], [41, 133], [51, 133], [51, 128], [78, 127], [78, 132], [90, 132], [89, 111]]),
    block(16, [[-262, 30], [-206, 28], [-205, 48], [-204, 80], [-203, 104], [-234, 105], [-259, 106]]),
    block(17, [[-259, -26], [-259, 0], [-253, 0], [-253, 6], [-244, 6], [-244, -2], [-213, -2], [-203, -1], [-205, -31], [-216, -32], [-216, -26]]),
    block(18, [[-191, -21], [-190, -1], [-185, -1], [-184, 10], [-136, 10], [-137, -17], [-101, -18], [-102, -26], [-103, -32], [-167, -33], [-172, -29], [-176, -24], [-178, -23]]),
    block(19, [[-270, 13], [-264, 13], [-268, -98], [-274, -97]]),
    block(20, [[-201, -96], [-263, -94], [-262, -74], [-258, -74], [-257, -40], [-236, -40], [-236, -41], [-236, -52], [-247, -51], [-247, -73], [-225, -74], [-218, -74], [-201, -75], [-201, -79], [-201, -88]]),
  ]),
  names: Object.freeze([
    row("ADB", "行政大樓", "Administration Bldg."), row("ADB(II)", "行政二館", "Administration Bldg.(II)"), row("CMB", "丘逢甲紀念館", "Memorial Hall"), row("SAB", "科學與航太館", "Science and Aeronautical Eng. Bldg."),
    row("BB", "商學大樓", "Business Bldg."), row("LIB", "圖書館", "Library"), row("JCB", "忠勤樓", "Jong-Chin Bldg."), row("EGB", "工學館", "Engineering Bldg."), row("IEB", "資訊電機館", "Information/Electrical Eng. Bldg."), row("AB", "建築館", "Architecture Bldg."),
    row("LB", "語文大樓", "Language Bldg."), row("", "第一招待所", "First Hostel"), row("RYB", "人言大樓", "Renyan Bldg."), row("HSB", "人文社會館", "Humanities/Social Sciences Bldg."), row("ECB", "電子通訊館", "Electronic/Communications Eng. Bldg."),
    row("RB", "育樂館", "Recreation Bldg."), row("CHB", "土木水利館", "Civil/Hydraulic Eng. Bldg."), row("SB", "理學大樓", "Sciences Bldg."), row("", "文華創意中心", "Wenhwa Innovation Center"), row("XSB", "學思樓", "Xuesi Bldg."),
  ]),
});
