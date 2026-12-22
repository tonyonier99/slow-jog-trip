// 規則見 docs/技術規範.md 第 9 節第 192 條「攀岩塔」：B74 反推的底座位置、高度與往東外傾的岩面。
const f = Object.freeze;
const paint = (color) => `paint:${color.toString(16)}`;

export const CLIMB_TOWER = f({
  at: f([-86.9, -33.8]),
  half: 1.85,
  height: 8.2,
  lean: f({ south: 0, east: 1.3, north: 0.4, west: 0 }),
  colors: f({ south: 0x979184, east: 0x8f775c, north: 0x8c5f52, west: 0x966b5c }),
  plinth: f({ out: 0.3, height: 0.35, look: paint(0x9aa09c) }),
  relief: f({ cols: 9, rows: 16, depth: 0.26, salt: 7 }),
  holds: f({ count: f({ south: 36, east: 40, north: 8, west: 8 }), size: f([0.1, 0.26]), proud: 0.07, tones: f([0x7d6f60, 0xb8ab96, 0x8a7a66, 0x5f564c]), from: 0.8, salt: 31 }),
  deck: f({ out: 0.12, thick: 0.25, look: paint(0x8f8878) }),
  posts: f({ height: 2.2, size: 0.26, across: 3, inset: 0.35, look: paint(0x6c4a42) }),
  roof: f({ out: 1.6, eave: 0.16, rise: 2.0, cap: 0.95, look: paint(0x8b887b), under: paint(0x5c463c), lid: f([0.35, 0.22]) }),
});

export const TOWER_RING = f([[-1, -1], [1, -1], [1, 1], [-1, 1]].map(([x, z]) => {
  const reach = CLIMB_TOWER.half + CLIMB_TOWER.plinth.out;
  return f([CLIMB_TOWER.at[0] + x * reach, CLIMB_TOWER.at[1] + z * reach]);
}));
