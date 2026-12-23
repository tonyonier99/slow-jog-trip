// 規則見 docs/技術規範.md 第 9 節第 201 條「指定位置」：哪一面牆照街景掛什麼形式、什麼底色的招牌（店名虛構；s 沿牆、y 離地、t 離牆，公尺）。
const list = (...items) => Object.freeze(items);
const spec = (value) => Object.freeze(value);
const span = (from, to) => list(from, to);
const face = (title, s, y, t, more = {}) => spec({ kind: "face", title, s, y, t, ...more });
const side = (title, s, y, t, more = {}) => spec({ kind: "side", title, s, y, t, thick: 0.2, ...more });
const shutters = (s, count, t, high) => spec({ kind: "shutters", title: "鐵捲門", s, count, t, y: span(0, high) });
const CHICKEN = "巷弄炸雞堡";
const LATE = "夜貓子宵夜";
const INNER = -2.94;

export const PLACED_ONLY = list(CHICKEN, LATE, "阿海海產店", "天橋腳雞排", "阿勝燒臘", "排骨酥麵");

export const PLACE_LOOK = spec({
  match: 0.6,
  reachUp: 3,
  leastLit: 0.75,
  casing: 0.02,
  shutterGap: 0.22,
  flagGap: 0.05,
  rail: 0.025,
  truss: 0.45,
  awning: spec({ stripe: 0.32, skirt: 0.16, scallop: 0.12, inner: 0.25, under: 0.55 }),
});

export const SIGN_PLACES = spec({
  fengchia: list(
    spec({ at: list(-306.85, -25.65), clears: list(span(0, 14)), items: list(face(CHICKEN, span(4.4, 13.3), span(3.15, 4.5), 0.5, { lean: 0.1 }), shutters(span(4.6, 13), 2, 0.05, 2.75)) }),
    spec({ at: list(-298.35, -28), clears: list(span(0, 6)), items: list(face(CHICKEN, span(-0.2, 5.9), span(3.15, 4.5), 0.5, { lean: 0.1, crop: list(0, 0, 0.72, 1) }), shutters(span(0.3, 5.4), 2, 0.05, 2.75)) }),
    spec({ at: list(-296.55, -33.15), clears: list(span(0, 6)), items: list(face(CHICKEN, span(-0.2, 5.8), span(3.15, 4.5), 0.5, { lean: 0.1, crop: list(0, 0, 0.72, 1) }), side("手甩蔥抓餅", 5.6, span(5.2, 5.95), span(0.3, 2.9)), side("大聲公鹹酥雞", 5.6, span(6.2, 6.75), span(0.3, 2.7)), shutters(span(0.3, 5.6), 2, INNER, 2.8)) }),
    spec({ at: list(-295.75, -2.95), clears: list(span(11, 22)), items: list(face(LATE, span(11.4, 21.4), span(3.1, 4.35), 0.42), side("手甩蔥抓餅", 20.6, span(5.1, 5.75), span(0.3, 2.6)), side("浪花小丸子", 20.6, span(6.1, 6.75), span(0.3, 2.6)), side("鮮打木瓜牛奶", 15.2, span(5.3, 5.8), span(0.3, 1.9)), shutters(span(11.8, 21), 3, INNER, 2.8)) }),
    spec({ at: list(-298, -15.7), clears: list(span(0, 6)), items: list(face(LATE, span(-0.1, 5.9), span(3.1, 4.35), 0.42, { crop: list(0, 0, 0.68, 1) }), shutters(span(0.3, 5.5), 2, 0.05, 2.75)) }),
    spec({ at: list(-297.3, -63), clears: list(), items: list(side("阿勝燒臘", 4.4, span(5.5, 6.6), span(0.35, 3), { thick: 0.24 })) }),
    spec({
      at: list(-280.75, -116.1), clears: list(span(0, 14)), items: list(
        face("轉角星選物販賣機", span(0, 9.4), span(3, 4.35), 0.5, { lean: 0.12 }),
        face("宇帆手機維修", span(9.6, 13.4), span(3.1, 3.95), 0.4),
        spec({ kind: "awning", s: span(9.5, 13.4), y: 2.95, t: 0.3, reach: 1.5, fall: 0.7, colors: list(0x2f62b0, 0x2f62b0) }),
      ),
    }),
    spec({
      at: list(-288.15, -137.15), clears: list(span(6.8, 34)), items: list(
        side("排骨酥麵", 15.8, span(4.9, 9.4), span(0.9, 2.05), { thick: 0.22 }),
        side("阿海海產店", 27, span(5.6, 7.2), span(0.5, 4.8), { thick: 0.3 }),
      ),
    }),
  ),
});
