// 規則見 docs/技術規範.md 第 9 節第 188 條：兩棟共用的立面小工具（world 種類：直接用遊戲座標）。
import { ARCH_LANG, ARCH_LANG_COLORS as C } from "./archLangConfig.js";
import { faceOf, merge, pane, pickFrom } from "./xuesiHallParts.js";

export { box, faceOf, merge, pair, pane, pickFrom } from "./xuesiHallParts.js";
export const rangeOf = (count) => Array.from({ length: count }, (_, index) => index);
export const quadsOf = (...items) => ({ quads: items.flat() });

const pointOn = (face) => (s, y, t) => (face.axis === "x" ? [face.at + face.sign * t, y, s] : [s, y, face.at + face.sign * t]);
const sideways = (face, sign) => (face.axis === "x" ? [0, 0, sign] : [sign, 0, 0]);

export const flat = (face, [a, b], y, [t0, t1], color, up) => {
  const at = pointOn(face);
  return { points: [at(a, y, t0), at(b, y, t0), at(b, y, t1), at(a, y, t1)], normal: [0, up, 0], color };
};
const cheek = (face, s, [y0, y1], [t0, t1], color, sign) => {
  const at = pointOn(face);
  return { points: [at(s, y0, t0), at(s, y0, t1), at(s, y1, t1), at(s, y1, t0)], normal: sideways(face, sign), color };
};
// eave 是正面＋下面（頂面在樓上，街上看不到），ledge 是正面＋上下，fin 是正面＋兩側，block 是正面＋上下＋兩側（貼牆那面不畫）。
export const eave = (face, span, y, reach, color) => [pane(face, span, y, reach[1], color), flat(face, span, y[0], reach, color, -1)];
export const ledge = (face, span, y, reach, color) => [pane(face, span, y, reach[1], color), flat(face, span, y[1], reach, color, 1), flat(face, span, y[0], reach, color, -1)];
export const fin = (face, span, y, reach, color) => [pane(face, span, y, reach[1], color), cheek(face, span[0], y, reach, color, -1), cheek(face, span[1], y, reach, color, 1)];
export const block = (face, span, y, reach, color) => [...ledge(face, span, y, reach, color), cheek(face, span[0], y, reach, color, -1), cheek(face, span[1], y, reach, color, 1)];

const { storey, bay, column, parapet, recess, inset, cooler } = ARCH_LANG;
const floorOf = (level) => storey.rise * level;
const headOf = (level) => (level === storey.count - 1 ? storey.top : floorOf(level) + storey.head);
export const LEVELS = Object.freeze(rangeOf(storey.count));

export function glassRow(face, [a, b], [y0, y1], cols, tones, salt = 0, proud = 0) {
  const step = (b - a) / cols;
  return rangeOf(cols).map((index) => pane(face, [a + step * index, a + step * (index + 1)], [y0, y1], proud - recess, pickFrom(tones, a + index + salt, y0)));
}

// 遠看整格一片玻璃；分片深淺只在走近時由細節格疊上去（見第 188 條「三角形」）。
const NEAR_PROUD = 0.012;
export const glassPair = (face, span, y, cols, tones, salt = 0) => ({ coarse: glassRow(face, span, y, 1, tones, salt), fine: glassRow(face, span, y, cols, tones, salt, NEAR_PROUD) });

const barsOf = (face, [a, b], y, cols) => rangeOf(cols - 1).map((index) => {
  const s = a + ((b - a) * (index + 1)) / cols;
  return pane(face, [s - bay.bar / 2, s + bay.bar / 2], y, -recess + 0.03, C.frame);
});

function windowRow(face, span, level, cols) {
  const [sill, head] = [floorOf(level) + storey.sill, headOf(level)];
  const transom = head - bay.transom;
  const low = glassPair(face, span, [sill, transom], cols, C.glass);
  const high = glassPair(face, span, [transom + bay.shade, head], cols, C.upper, 3);
  return {
    coarse: [
      ...low.coarse,
      ...high.coarse,
      ...eave(face, span, [transom, transom + bay.shade], [-recess, bay.shadeOut], C.shade),
    ],
    fine: [...low.fine, ...high.fine, ...barsOf(face, span, [sill, head], cols)],
  };
}

const panelRow = (face, span, level, color, base) => eave(face, span, [level ? headOf(level - 1) : 0, floorOf(level) + storey.sill], [-recess, bay.panel], level ? color : base);

function fanOf(face, s, y, t) {
  const half = cooler.fan / 2;
  return [pane(face, [s - half, s + half], [y - half, y + half], t, C.grille)];
}

export function coolerAt(face, s, level) {
  const [width, height, depth] = cooler.size;
  const y = floorOf(level) + storey.sill + cooler.foot - height / 2;
  const reach = [bay.panel, bay.panel + depth];
  return [...block(face, [s - width / 2, s + width / 2], [y, y + height], reach, C.cooler), ...fanOf(face, s - width * 0.16, y + height / 2, reach[1] + 0.01)];
}

const rolled = (a, b) => Math.abs(Math.sin(a * 12.9898 + b * 78.233) * 43758.5453) % 1;
const spreadCoolers = (face, [a, b], level, share) => (rolled(a, level) < share ? coolerAt(face, a + (b - a) * (rolled(b, level) < 0.5 ? 0.24 : 0.76), level) : []);

// 一格開間：每層窗下牆、下段玻璃、遮陽橫板、上段氣窗；levels 可挑樓層，cooled 為假時不擺冷氣（另外指定）。
export function frameBay(face, span, { panel, base = panel, levels = LEVELS, cooled = true, share = cooler.share, cols = bay.cols }) {
  const rows = levels.map((level) => windowRow(face, span, level, cols));
  return {
    coarse: levels.flatMap((level, index) => [...panelRow(face, span, level, panel, base), ...rows[index].coarse]),
    fine: [...rows.flatMap((row) => row.fine), ...(cooled ? levels.flatMap((level) => spreadCoolers(face, span, level, share)) : [])],
  };
}

export const post = (face, s, wide, color = C.white, foot = 0) => fin(face, [s - wide / 2, s + wide / 2], [foot, column.top], [-inset, column.out], color);
export const crown = (face, span, color = C.parapet) => ledge(face, span, parapet.y, [-inset, parapet.out], color);
export const spansOf = (columns) => columns.slice(1).map((to, index) => [columns[index], to]);

export function gather(parts) {
  return { coarse: parts.flatMap((part) => part.coarse ?? part), fine: parts.flatMap((part) => part.fine ?? []) };
}

const NO_SPAN = Object.freeze([0, 0]);
export const world = (near, parts) => Object.freeze({ kind: "world", near, span: NO_SPAN, fixed: true, ...merge(parts) });

const { slab } = ARCH_LANG;
export const FACES = Object.freeze({
  north: faceOf("z", slab.z[0], -1), south: faceOf("z", slab.z[1], 1), east: faceOf("x", slab.x[1], 1), west: faceOf("x", slab.x[0], -1), court: faceOf("x", ARCH_LANG.wing.x[1], 1),
});

// 整塊北面兩端相同的收頭（B33 西端、B18 東端）：白色角柱、深灰實牆、離地的白色樓梯箱；dir 是由端點往中間的方向。
export function northEnd(corner, dir) {
  const { post: width, blank, box: stair } = ARCH_LANG.north;
  const face = FACES.north;
  const at = (from, to) => [corner + dir * from, corner + dir * to].sort((a, b) => a - b);
  const [wall, start, end] = [width + blank, width + blank, width + blank + stair.width];
  return [
    ...fin(face, at(0, width), [0, column.top], [-inset, column.out], C.northWhite),
    ...fin(face, at(width, wall), [0, parapet.y[1]], [-inset, 0.12], C.blank),
    ...block(face, at(start, end), [stair.foot, column.top], [-inset, stair.out], C.northWhite),
    pane(face, at(start, start + stair.width * 0.45), [0, stair.foot], -recess, C.doorGreen),
    pane(face, at(start + stair.width * 0.45, end), [0, stair.foot], 0, C.base),
    ...fin(face, at(start, start + 0.22), [0, stair.foot], [-inset, stair.out], C.northWhite),
  ];
}
