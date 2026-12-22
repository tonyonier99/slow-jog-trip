// 規則見 docs/技術規範.md 第 9 節第 149 條「人文社會館南面」：照 B24／B25 整面改成紅磚＋玻璃（實際公尺，不跟樓高換算）；圖書館東面改由第 180 條的 libraryEastFace.js 產生。
const list = (...items) => Object.freeze(items.map((item) => Object.freeze(item)));
const pair = (a, b) => Object.freeze([a, b]);
const at = (x, z) => Object.freeze([x, z]);

export const BRICK_FACE = Object.freeze({ brick: 0xa65a43, beige: 0xd9c6a3, coping: 0x9a958c, mullion: 0xd8d9d6, frame: 0xc3c6c4 });
const GLASS = Object.freeze({ hum: 0x55666f });

const panel = (near, span, y, out, color) => ({ kind: "panel", near, span, y, out, color, fixed: true });
const glass = (near, span, y, out, { tint, bar, cols, rows }) => ({ kind: "grid", near, span, y, out, glass: tint, barColor: bar, bar: 0.08, cols, rows, fixed: true });
const colsFor = ([s0, s1], every) => Math.max(1, Math.round((s1 - s0) / every));

// 見第 149 條：人文社會館南面（B24 2010、B25）紅磚墩與磚窗下牆框住橫向玻璃，東段是兩層一格的大玻璃；冷氣與窗框在磚面後面（外推 0.5 蓋過 0.36 的冷氣）。
const HUM_S = at(-2, 132.9);
const HUM_WEST = pair(-12, 22);
const HUM_EAST = pair(22, 37.2);
const HUM_TOP = 15.0;
const HUM = Object.freeze({ reach: 0.5, back: pair(0.38, 0.44), plinth: 0.9, sill: 1.0, head: 0.6, pier: 0.8, every: 7, mullion: 1.75, parapet: 15.7, coping: 0.1 });
const HUM_FLOORS = Object.freeze([0, 4.2, 7.8, 11.4, HUM_TOP]);

const humWest = () => {
  const rows = HUM_FLOORS.slice(0, -1).map((y0, index) => pair(y0 + (index === 0 ? HUM.plinth : HUM.sill), HUM_FLOORS[index + 1] - HUM.head));
  return [
    ...rows.map((y) => glass(HUM_S, HUM_WEST, y, HUM.back, { tint: GLASS.hum, bar: BRICK_FACE.frame, cols: colsFor(HUM_WEST, HUM.mullion), rows: 2 })),
    panel(HUM_S, HUM_WEST, pair(0, HUM.plinth), pair(0, HUM.reach), BRICK_FACE.brick),
    ...HUM_FLOORS.slice(1, -1).map((y) => panel(HUM_S, HUM_WEST, pair(y - HUM.head, y + HUM.sill), pair(0, HUM.reach), BRICK_FACE.brick)),
  ];
};

const humEast = () => [
  glass(HUM_S, HUM_EAST, pair(HUM.plinth, HUM_TOP - HUM.head), HUM.back, { tint: GLASS.hum, bar: BRICK_FACE.frame, cols: colsFor(HUM_EAST, HUM.mullion), rows: 8 }),
  panel(HUM_S, HUM_EAST, pair(0, HUM.plinth), pair(0, HUM.reach), BRICK_FACE.brick),
  ...[HUM_FLOORS[2]].map((y) => panel(HUM_S, HUM_EAST, pair(y - 0.3, y + 0.3), pair(0, HUM.reach), BRICK_FACE.brick)),
];

export const HUMANITIES_SOUTH = list(
  ...humWest(),
  ...humEast(),
  panel(HUM_S, pair(HUM_WEST[0], HUM_EAST[1]), pair(HUM_TOP - HUM.head, HUM.parapet), pair(0, HUM.reach), BRICK_FACE.brick),
  panel(HUM_S, pair(HUM_WEST[0], HUM_EAST[1]), pair(HUM.parapet, HUM.parapet + HUM.coping), pair(-0.1, HUM.reach + 0.05), BRICK_FACE.coping),
  { kind: "piers", near: HUM_S, span: pair(HUM_WEST[0], HUM_EAST[1]), y: pair(0, HUM.parapet), every: HUM.every, width: HUM.pier, out: HUM.reach + 0.1, color: BRICK_FACE.brick, fixed: true },
);
