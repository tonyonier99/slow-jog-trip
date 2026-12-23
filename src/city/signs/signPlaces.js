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
    spec({
      at: list(-288.15, -137.15), clears: list(span(0, 18.4)), items: list(
        side("排骨酥麵", 3.8, span(4.9, 9.4), span(0.9, 2.05), { thick: 0.22 }),
        side("阿海海產店", 15, span(5.6, 7.2), span(0.5, 4.8), { thick: 0.3 }),
      ),
    }),
  ),
});
