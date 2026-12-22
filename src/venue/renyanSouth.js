import { box, disc, post } from "../city/landmarkParts.js";
import { RENYAN } from "./renyanTowerConfig.js";
import { SKIN_KEYS as SKIN } from "./landmarkSkinConfig.js";
import { SIDES, pane, range, slab, spots } from "./renyanKit.js";

// 規則見 docs/技術規範.md 第 9 節第 175 條「第三輪：南面」。
const S = RENYAN.south;

function bayWall(half) {
  const { out, base, bottom, top, strips: s } = S;
  const wide = 2 * half;
  const zone = wide - 2 * s.margin;
  const pitch = zone / s.count;
  const gaps = spots(s.count, zone);
  const pillars = range(0, s.count + 1).map((index) => {
    const edge = index === 0 ? 1 : index === s.count ? -1 : 0;
    const w = edge ? (pitch - s.gap) / 2 + s.margin : pitch - s.gap;
    return slab(SKIN.cream, [w, s.to - s.from, out - base], [edge ? -edge * (half - w / 2) : -zone / 2 + index * pitch, s.from], base);
  });
  return [
    slab(SKIN.cream, [wide, top - bottom, base], [0, bottom]),
    slab(SKIN.cream, [wide, s.from - bottom, out - base], [0, bottom], base),
    slab(SKIN.cream, [wide, top - s.to, out - base], [0, s.to], base),
    ...pillars,
    ...gaps.map((x) => pane([s.gap, s.to - s.from], [x, s.from], base + 0.03, SKIN.curtain)),
  ];
}

function bayTrim(half) {
  const { out, lines, attic, low } = S;
  const wide = 2 * half;
  return [
    ...lines.at.map((y) => slab(SKIN.cream, [wide + 2 * lines.out, lines.height, out + lines.out], [0, y])),
    ...spots(attic.count, wide - 1.5).map((x) => pane([attic.width, attic.height], [x, attic.from], out + 0.03)),
    ...SIDES.flatMap((side) => range(0, low.perSide).map((index) => pane([low.width, low.height], [side * (low.near + index * low.pitch), low.from], out + 0.03, SKIN.lobby))),
  ];
}

function entrance() {
  const { entrance: e, out } = S;
  const tall = e.to - e.from;
  const inner = e.width - 2 * e.frame;
  return [
    slab(e.frameMaterial, [e.width, e.frame, out + e.out], [0, e.to - e.frame]),
    ...SIDES.map((side) => slab(SKIN.cream, [e.frame, tall - e.frame, out + e.out], [side * (e.width - e.frame) / 2, e.from])),
    pane([inner, tall - e.frame], [0, e.from], out + 0.06, SKIN.tall),
    ...e.transoms.map((share) => slab(SKIN.cream, [inner, e.transom, 0.25], [0, e.from + share * tall], out)),
  ];
}

function porch(half) {
  const { porch: p } = S;
  const wide = 2 * (half + p.over);
  const [low, high] = p.beam;
  return [
    slab(p.material, [wide, high - low, p.out], [0, low]),
    ...spots(p.columns, wide - 1).map((x) => post(SKIN.cream, p.radius, low, [x, 0, p.out - 2 * p.radius], p.sides)),
    ...spots(p.panes, wide).map((x) => pane([wide / p.panes, low], [x, 0], 0.05, SKIN.lobby)),
  ];
}

function wingFoot([from, to]) {
  const { wings: w } = S;
  const pitch = (to - from) / w.bays;
  const top = RENYAN.base * RENYAN.floor;
  const mid = (from + to) / 2;
  const centres = range(0, w.bays).map((index) => from + (index + 0.5) * pitch);
  return [
    slab(SKIN.podium, [to - from, w.from, w.proud], [mid, 0]),
    slab(SKIN.podium, [to - from, top - w.head, w.proud + 0.1], [mid, w.head]),
    slab(SKIN.podium, [to - from, w.transom * 0.12, w.proud], [mid, w.transom]),
    ...range(0, w.bays + 1).map((index) => slab(SKIN.podium, [pitch - w.glass, top, w.proud], [from + index * pitch + (index === 0 ? 0.5 : index === w.bays ? -0.5 : 0) * (pitch - w.glass), 0])),
    ...centres.map((x) => pane([w.glass, w.head - w.from], [x, w.from], 0.05, SKIN.lobby)),
  ];
}

export function renyanSouth(half, reach) {
  return [...bayWall(half), ...bayTrim(half), ...entrance(), ...porch(half), ...SIDES.flatMap((side) => wingFoot(side > 0 ? [half, reach] : [-reach, -half]))];
}

export function southCrownFace() {
  const { louvers, louver: [low, high], louverMaterial, oculus: o } = RENYAN.crown.south;
  return [
    ...louvers.map(([x, w]) => slab(louverMaterial, [w, high - low, 0.08], [x, low])),
    slab(SKIN.cream, [RENYAN.crown.south.width + 0.2, 0.25, 0.2], [0, high + 0.25]),
    disc(SKIN.cream, o.radius + o.ring, 0.12, [0, o.at, 0.05], o.sides),
    disc("archDark", o.radius, 0.16, [0, o.at, 0.06], o.sides),
  ];
}

export const coreOf = (reach, depth, top) => box(SKIN.brick, [2 * reach, top, depth], [0, 0, 0]);
