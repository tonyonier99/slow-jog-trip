// 規則見 docs/技術規範.md 第 9 節第 149 條「圖書館東面」「人文社會館南面」：照 B66、B24／B25 整面改成紅磚＋玻璃（實際公尺，不跟樓高換算）。
const list = (...items) => Object.freeze(items.map((item) => Object.freeze(item)));
const pair = (a, b) => Object.freeze([a, b]);
const at = (x, z) => Object.freeze([x, z]);

export const BRICK_FACE = Object.freeze({ brick: 0xa65a43, beige: 0xd9c6a3, coping: 0x9a958c, mullion: 0xd8d9d6, frame: 0xc3c6c4 });
const GLASS = Object.freeze({ lib: 0x5f7682, hum: 0x55666f, door: 0x353d43, doorBar: 0xa3a7a8 });

const panel = (near, span, y, out, color) => ({ kind: "panel", near, span, y, out, color, fixed: true });
const glass = (near, span, y, out, { tint, bar, cols, rows }) => ({ kind: "grid", near, span, y, out, glass: tint, barColor: bar, bar: 0.08, cols, rows, fixed: true });
const colsFor = ([s0, s1], every) => Math.max(1, Math.round((s1 - s0) / every));

// 見第 149 條：一、二樓是紅磚牆上開方窗（磚墩＋磚窗下牆），窗內是玻璃。
function brickStorey(near, span, [y0, y1], spec) {
  const { sill, head, bay, reach, back, tint } = spec;
  return [
    glass(near, span, pair(y0 + sill, y0 + head), back, { tint, bar: BRICK_FACE.frame, cols: colsFor(span, bay) * 2, rows: 2 }),
    panel(near, span, pair(y0, y0 + sill), pair(0, reach), BRICK_FACE.brick),
    panel(near, span, pair(y0 + head, y1), pair(0, reach), BRICK_FACE.brick),
    { kind: "piers", near, span, y: pair(y0 + sill, y0 + head), every: bay, width: spec.pier, out: reach, color: BRICK_FACE.brick, fixed: true },
  ];
}

// 見第 149 條：三樓以上是米黃橫帶＋整排玻璃（白色直櫺）。
function ribbonStorey(near, span, [y0, y1], { band, reach, back, tint, mullion }) {
  return [
    panel(near, span, pair(y0, y0 + band), pair(0, reach), BRICK_FACE.beige),
    glass(near, span, pair(y0 + band, y1), back, { tint, bar: BRICK_FACE.mullion, cols: colsFor(span, mullion), rows: 1 }),
  ];
}

const LIB_E = at(1, 250);
const LIB_WINGS = Object.freeze([pair(-26.7, -4.2), pair(4.2, 28)]);
const LIB_NORTH_BRICK = pair(15.5, 28);
const LIB_SPEC = Object.freeze({ sill: 1.0, head: 3.3, bay: 3.6, pier: 0.9, reach: 0.42, back: pair(0.06, 0.16), tint: GLASS.lib, band: 1.0, mullion: 1.5 });
const LIB_FLOORS = Object.freeze({ ground: pair(0, 4.2), second: pair(4.2, 7.8), third: pair(7.8, 10.8), fourth: pair(10.8, 13.8) });

const libWing = (span) => [
  ...brickStorey(LIB_E, span, LIB_FLOORS.ground, { ...LIB_SPEC, sill: 0.9, head: 3.4 }),
  ...brickStorey(LIB_E, span, LIB_FLOORS.second, LIB_SPEC),
  ...ribbonStorey(LIB_E, span, LIB_FLOORS.fourth, LIB_SPEC),
];
const libThird = () => {
  const [south, north] = LIB_WINGS;
  const northRibbon = pair(north[0], LIB_NORTH_BRICK[0]);
  return [
    ...ribbonStorey(LIB_E, south, LIB_FLOORS.third, LIB_SPEC),
    ...ribbonStorey(LIB_E, northRibbon, LIB_FLOORS.third, LIB_SPEC),
    ...brickStorey(LIB_E, LIB_NORTH_BRICK, LIB_FLOORS.third, LIB_SPEC),
  ];
};

// 見第 149 條：中央退縮的玻璃樓梯間，前面一座兩層樓高的紅磚山牆門廊（照片門廊上的圓形校徽不畫）。
const LIB_PORCH = Object.freeze({ half: 4.1, pier: 0.9, out: pair(0.42, 2.6), beam: pair(4.4, 5.0), apex: 6.9, roof: 0.05, door: pair(0, 3.4), doorHalf: 2.6 });
const libPorch = () => {
  const P = LIB_PORCH;
  return [
    glass(LIB_E, pair(-4.2, 4.2), pair(0.4, 13.8), pair(0.02, 0.1), { tint: GLASS.lib, bar: BRICK_FACE.mullion, cols: 4, rows: 8 }),
    panel(LIB_E, pair(-P.half, -P.half + P.pier), pair(0, P.beam[1]), P.out, BRICK_FACE.brick),
    panel(LIB_E, pair(P.half - P.pier, P.half), pair(0, P.beam[1]), P.out, BRICK_FACE.brick),
    panel(LIB_E, pair(-P.half, P.half), P.beam, P.out, BRICK_FACE.brick),
    { kind: "gable", near: LIB_E, span: pair(-P.half - 0.2, P.half + 0.2), base: P.beam[1], apex: P.apex, out: pair(P.out[0], P.out[1] + 0.1), roof: P.roof, color: BRICK_FACE.brick, roofColor: BRICK_FACE.coping, fixed: true },
    glass(LIB_E, pair(-P.doorHalf, P.doorHalf), P.door, pair(0.1, 0.18), { tint: GLASS.door, bar: GLASS.doorBar, cols: 4, rows: 1 }),
    ...libPorchStair(),
  ];
};

// 見 docs/技術規範.md 第 9 節第 156 條「圖書館東面入口」：B66 山牆門廊前是紅磚墊高平台＋紅磚台階，兩側紅磚側牆（級數、高度推測；可走面在 campusPlazaConfig.js 的 LIB_EAST_PADS）。
export const LIB_EAST_STAIR = Object.freeze({ landing: 0.9, landingOut: pair(0.42, 3.0), half: 2.6, count: 6, rise: 0.15, run: 0.3, cheekOut: 4.8 });
function libPorchStair() {
  const S = LIB_EAST_STAIR;
  const { half: porch } = LIB_PORCH;
  return [
    panel(LIB_E, pair(-porch, porch), pair(0, S.landing), S.landingOut, BRICK_FACE.brick),
    { kind: "steps", near: LIB_E, span: pair(-S.half, S.half), count: S.count, rise: S.rise, run: S.run, from: S.landingOut[1], color: BRICK_FACE.brick, fixed: true },
    panel(LIB_E, pair(S.half, porch), pair(0, S.landing), pair(S.landingOut[1], S.cheekOut), BRICK_FACE.brick),
    panel(LIB_E, pair(-porch, -S.half), pair(0, S.landing), pair(S.landingOut[1], S.cheekOut), BRICK_FACE.brick),
  ];
}

export const LIB_EAST_BRICK = list(...LIB_WINGS.flatMap(libWing), ...libThird(), ...libPorch());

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
