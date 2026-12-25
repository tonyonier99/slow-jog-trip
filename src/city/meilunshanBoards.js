const pair = (a, b) => Object.freeze([a, b]);
const row = (value, ink, share = 1) => Object.freeze({ value, ink, share });
const INK = Object.freeze({ navy: 0x1f3f86, red: 0xb8322f, white: 0xe9e8e2, yellow: 0xf0d35a, sky: 0x5b86c4, cream: 0xe6e2d2, orange: 0xc9793a });

const LINE = Object.freeze({ from: pair(-35.5, 164.8), to: pair(-45, 173.4), facing: pair(-0.76, -0.65) });
const spot = (share) => pair(LINE.from[0] + (LINE.to[0] - LINE.from[0]) * share, LINE.from[1] + (LINE.to[1] - LINE.from[1]) * share);
const board = (id, share, size, bottom, look) => Object.freeze({ id, at: spot(share), facing: LINE.facing, size: pair(...size), bottom, posts: 2, ...look });

export const CURVE_BOARDS = Object.freeze([
  board("curveA", 0.0, [3.0, 1.6], 1.2, { ground: INK.orange, frame: INK.cream, rows: Object.freeze([row("平安順行", INK.cream)]) }),
  board("curveB", 0.26, [3.8, 3.1], 0.9, { ground: INK.sky, frame: INK.white, rows: Object.freeze([row("山腳下好宅", INK.white, 1.1), row("二房・三房・車位", INK.yellow, 0.8), row("歡迎預約看屋", INK.white, 0.7)]) }),
  board("curveC", 0.58, [3.8, 2.9], 0.9, { ground: INK.white, frame: INK.sky, panel: Object.freeze({ color: INK.sky, from: 0.68 }), rows: Object.freeze([row("日日水電行", INK.navy, 1.1), row("修繕・安裝・估價", INK.red, 0.8), row("隨叫隨到", INK.white, 0.8)]) }),
  board("curveD", 0.92, [4.0, 2.9], 0.9, { ground: INK.white, frame: INK.navy, rows: Object.freeze([row("溪畔農地 便宜賣", INK.navy, 1), row("地主自售", INK.red, 1), row("意者請洽", INK.navy, 0.7)]) }),
  board("curveE", 0.94, [3.9, 2.1], 4.1, { ground: INK.yellow, frame: INK.white, rows: Object.freeze([row("後山早餐坊", INK.red, 1.1), row("前方三百公尺", INK.navy, 0.8)]) }),
  Object.freeze({ id: "bendNotice", at: pair(-9.3, 55.4), facing: pair(-0.65, -0.76), size: pair(1.5, 1.05), bottom: 0.9, posts: 2, ground: INK.white, frame: INK.cream, rows: Object.freeze([row("園區步道整理中", INK.navy), row("請小心慢行", INK.navy, 0.8)]) }),
]);
