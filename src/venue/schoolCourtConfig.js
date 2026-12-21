// 規則見 docs/技術規範.md 第 9 節第 143 條（忠孝樓與仁愛樓之間兩個中庭：北中庭照 campus_4、campus_5 做老榕樹、草地、紅磚路緣、碎石樹穴、亂石鋪面、紅柱玻璃廊；南中庭兩塊草地；哪個中庭是照片那個是推測）。
// 座標用中庭自己的框：origin 是一個角、along 沿長邊、inward 往中庭裡面；u、v 單位公尺。
const f = Object.freeze;
const frame = (origin, along, inward) => f({ origin: f(origin), along: f(along), inward: f(inward) });
const uv = (...points) => f(points.map((point) => f(point)));

export const COURT_FRAMES = f({
  north: frame([172.4, -221], [0.651, -0.759], [0.759, 0.651]),
  south: frame([193.4, -245.6], [0.649, -0.76], [0.76, 0.649]),
});

export const SCHOOL_COURTS = f({
  meilun: f([
    f({
      frame: "north",
      lawns: f([uv([2.5, 4.5], [16, 3.0], [19, 6], [19, 12.5], [6, 13.6], [2.5, 10])]),
      gravel: f([f({ at: f([10, 8.5]), radius: 2.8, sides: 11 })]),
      flagstones: f([uv([-6, 4.4], [2.2, 4.4], [2.2, 10.2], [-6, 10.2])]),
      rocks: f([f([7.2, 6.4]), f([12.6, 6.0]), f([13.2, 11.0]), f([7.0, 11.2]), f([9.0, 5.7])]),
      walks: f([f({ from: f([20.0, 2.2]), to: f([20.0, 15.0]), depth: 2.3 })]),
      trunks: f([f({ at: f([10, 8.5]), radius: 1.3 })]),
    }),
    f({
      frame: "south",
      lawns: f([uv([4, 3], [13.5, 3], [13.5, 13.5], [4, 13.5]), uv([17, 3], [26.5, 3], [26.5, 13.5], [17, 13.5])]),
      gravel: f([]),
      flagstones: f([]),
      rocks: f([]),
      walks: f([]),
      trunks: f([f({ at: f([8.7, 8.2]), radius: 0.5 }), f({ at: f([21.7, 8.2]), radius: 0.5 })]),
    }),
  ]),
});

export const COURT_LOOK = f({
  lawnLift: 0.12,
  gravelLift: 0.14,
  stoneLift: 0.12,
  kerb: f({ width: 0.16, height: 0.22, material: "kerbBrick" }),
  rock: f({ radius: 0.42, top: 0.22, height: 0.38, sides: 7, material: "stone", turn: 1.3 }),
  walk: f({ height: 3.1, roof: 0.22, column: 0.17, every: 3.2, sides: 12, glass: "glass", columnPaint: "redColumn", roofPaint: "white", sill: 0.5, sillPaint: "wallGrey", overhang: 0.3, sillThick: 0.2, pane: 0.05 }),
});

export function courtPoint({ origin, along, inward }, [u, v]) {
  return [origin[0] + u * along[0] + v * inward[0], origin[1] + u * along[1] + v * inward[1]];
}

// 中庭樹幹、玻璃廊前緣的碰撞圓（遊戲座標）。
export const WALK_STOP = f({ every: 0.8, radius: 0.45 });

function walkStops(frame, { from, to }) {
  const length = Math.hypot(to[0] - from[0], to[1] - from[1]);
  const count = Math.max(1, Math.round(length / WALK_STOP.every));
  return Array.from({ length: count + 1 }, (_, index) => ({ at: courtPoint(frame, [from[0] + ((to[0] - from[0]) * index) / count, from[1] + ((to[1] - from[1]) * index) / count]), radius: WALK_STOP.radius }));
}

export function courtStops(venueId) {
  return (SCHOOL_COURTS[venueId] ?? []).flatMap((court) => {
    const frame = COURT_FRAMES[court.frame];
    const rocks = court.rocks.map((at) => ({ at: courtPoint(frame, at), radius: COURT_LOOK.rock.radius }));
    return [...court.trunks.map(({ at, radius }) => ({ at: courtPoint(frame, at), radius })), ...rocks, ...court.walks.flatMap((walk) => walkStops(frame, walk))];
  });
}
