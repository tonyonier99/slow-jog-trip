// 見 docs/技術規範.md 第 9 節第 198 條「看台」：座標是看台自己的（x 沿看台往東、y 高、z 往看台裡面，正面牆在 z 0），單位公尺，由 r33、r34、B72 三張照片聯合反推。
const f = Object.freeze;
const span = (from, to) => f([from, to]);

export const FCU_STAND = f({
  half: 45.9,
  depth: 11.2,
  looks: f({ step: "fcuStep", rise: "fcuRise", wall: "beige", brick: "brick", roof: "roof", shutter: "shutter", glassDoor: "glassDoor", rail: "white", balusters: "fcuBalusters", hole: f({ paint: 0x3b3934 }), dark: f({ paint: 0x34332f }), notice: f({ paint: 0x5d4a40 }), ceiling: f({ paint: 0x55554f }), rib: f({ paint: 0x85847c }), speaker: f({ paint: 0x2e2f31 }), lamp: f({ paint: 0x3a3d3f }) }),
  base: f({
    pillars: f([-45.4, -39.1, -33.35, -25.7, -19.8, -13.9, -8.5, -3, 3.6, 8.35, 14, 19.5, 25.65, 33.6, 39.65, 45.4]),
    fills: f(["breeze", "shutter", "breeze", "breeze", "breeze", "breeze", "breeze", "hall", "breeze", "breeze", "breeze", "breeze", "brick", "breeze", "door"]),
    pillar: f([0.42, 0.4]),
    cap: f([0.62, 0.24, 0.3]),
    beam: f({ low: 2.5, high: 3, out: 0.32, depth: 0.7 }),
    brick: 1.15,
    sill: 0.12,
    back: 0.28,
    deep: 1.2,
    breeze: f({ low: 1.27, high: 2.42, thick: 0.08, hole: f([0.3, 0.11]), pitch: f([0.46, 0.2]), proud: 0.012 }),
    window: f({ size: f([1.2, 1]), lift: 1.25, bars: 3 }),
    doorway: f({ from: 0.5, width: 1.9 }),
  }),
  deck: 3,
  rail: f({ height: 0.78, bar: 0.07, post: 0.09, every: 2.4, z: -0.24 }),
  balcony: f({ x: span(-8.7, 9.2), out: 1.8, slab: 0.27, rail: 1.02 }),
  frontStairs: f({ x: f([span(-8.7, -14), span(9.2, 14.5)]), z: span(-1.7, -0.6), steps: 16, tread: 0.05, stringer: f([0.07, 0.26]), rail: 0.95, posts: 6 }),
  endStairs: f({ x: span(41.4, 44.8), z: span(-0.32, -4.3), steps: 15, tread: 0.05, stringer: f([0.08, 0.24]), rail: 0.9, posts: 5, flights: 2 }),
  hall: f({ floor: 0.6, steps: 4, tread: 0.34, high: 2.5, frames: 5, cheek: 0.12 }),
  seats: f({ front: 0.9, tread: 1, riser: 0.44, rows: 10, low: 4, inner: 8.5, outer: 13.6 }),
  parapet: f({ height: 0.98, thick: 0.25, joint: 2.4 }),
  centre: f({ rows: 7, half: 8.5, wall: 9.3, rail: 0.92, posts: 5 }),
  vomitories: f({ at: f([-29.6, 29.5]), width: 2.3, rows: span(4, 8), door: f([1.15, 1.95]), rail: 0.85, posts: 4 }),
  roof: f({ half: 15.7, front: 0.8, wall: 9.3, back: 18, top: f([14.4, 12.25]), thick: 0.24, lip: f([0.5, 0.34]), rear: f([10.1, 12.3]), rib: f({ every: 1.75, width: 0.42, deep: f([0.32, 1.05]) }) }),
  house: f({ half: 13.6, high: 11.2, banner: f({ x: 0.1, size: f([13.8, 3.75]), lift: 7.05 }), speakers: f({ at: f([-10.5, 10.7]), size: f([0.5, 1.15, 0.4]), lift: 8.95 }), doors: f({ at: f([-8.6, 8.8]), size: f([1, 2.1]), lift: 6.95 }), side: f({ z: span(10.2, 11.8), low: 7.4, high: 9.9 }) }),
  lamps: f({ at: f([-15.2, -8, -0.5, 7.5, 15.2]), size: f([0.42, 0.34, 0.3]), lift: 0.22 }),
  lines: f({ joint: 0.02 }),
  people: f({ margin: 1.2, clear: 2.2 }),
});

export const FCU_STAND_LOOKS = f({
  fcuStep: f({ texture: "brushed_concrete", tint: 0xa3c2cc, meters: 3, gain: 1.45 }),
  fcuRise: f({ texture: "concrete_wall_008", tint: 0xb2ccd6, meters: 3, gain: 3 }),
});

export const FCU_BALUSTERS = f({ color: 0xe6e6e1, pitch: 0.34, wire: 0.22, far: f([0.3, 0.8]), opacity: 1, roughness: 0.7, metalness: 0, diagonal: false, bars: true });

const between = (points) => points.slice(1).map((to, index) => [points[index], to]);
export const bays = () => between(FCU_STAND.base.pillars).map(([left, right], index) => ({ left, right, fill: FCU_STAND.base.fills[index] }));

export const rowTop = (row) => FCU_STAND.deck + (row + 1) * FCU_STAND.seats.riser;
export const rowDepth = (row) => FCU_STAND.seats.front + row * FCU_STAND.seats.tread;

// 觀眾只坐兩翼，讓開出入口與兩端（正中央那區階高不同）。
export function seatSpans() {
  const { seats, half, vomitories, people } = FCU_STAND;
  return vomitories.at.flatMap((x) => {
    const [from, to] = x < 0 ? [-half + people.margin, -seats.outer - people.margin] : [seats.outer + people.margin, half - people.margin];
    return [span(from, x - people.clear), span(x + people.clear, to)];
  });
}
