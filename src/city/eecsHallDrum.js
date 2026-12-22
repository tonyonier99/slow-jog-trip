// 規則見 docs/技術規範.md 第 9 節第 186 條「圓筒」：北面兩層退縮的圓筒量體，一個折面一扇窗（數字在 eecsHallConfig.js 的 drum）。
import { EECS, EECS_COLORS } from "./eecsHallConfig.js";
import { inside, pickOf, quads, rangeOf, slope } from "./eecsHallParts.js";

const C = EECS_COLORS;
const D = EECS.drum;
const RAD = Math.PI / 180;
const STEP = 360 / D.facets;
const tone = pickOf(C.high);
// 圓筒整面背光，折面之間靠牆色深淺分出弧度：東北側亮、往西暗（B07）。
const wallTone = (centre) => C.drum[Math.min(C.drum.length - 1, Math.floor(((D.reach - centre) / (2 * D.reach)) * C.drum.length))];

const spot = (angle, radius, y) => inside(D.at[0] + Math.sin(angle * RAD) * radius, y, D.at[1] - Math.cos(angle * RAD) * radius);
const centres = rangeOf(D.facets).map((index) => D.from + STEP * index - 180).filter((angle) => Math.abs(angle) <= D.reach);

function strip([a0, a1], [y0, y1], radius, color) {
  const mid = ((a0 + a1) / 2) * RAD;
  return { points: [spot(a0, radius, y0), spot(a1, radius, y0), spot(a1, radius, y1), spot(a0, radius, y1)], color, facing: [Math.sin(mid), -Math.cos(mid)] };
}

// 弦比弧往內縮，窗格與橫線照折面的弦走才不會浮在牆外。
function windowSet(centre, [y0, y1], radius, seed) {
  const half = (STEP * D.wide) / 2;
  const [from, to] = [centre - half, centre + half];
  const chord = (radius * Math.cos((STEP / 2) * RAD)) / Math.cos(half * RAD);
  const cross = y1 - (y1 - y0) * D.split;
  const pane = strip([from, to], [y0, y1], chord + 0.03, tone(seed, y0));
  const bars = rangeOf(4).map((index) => {
    const at = from + (index * 2 * half) / 3;
    return strip([at - 0.12, at + 0.12], [y0, y1], chord + 0.06, C.frame);
  });
  const rows = [y0, cross, y1].map((y) => strip([from, to], [y - 0.05, y + 0.05], chord + 0.06, C.frame));
  const sill = strip([from - 0.3, to + 0.3], [y0 - 0.16, y0 - 0.05], chord + 0.09, C.ledge);
  return { pane: [pane, sill], fine: [...bars, ...rows] };
}

function lid(radius, y) {
  return centres.map((centre) => ({ points: [spot(0, 0, y), spot(centre - STEP / 2, radius, y), spot(centre + STEP / 2, radius, y), spot(centre + STEP / 2, radius, y)], color: C.roof }));
}

export function drumModels() {
  const { upper } = D;
  const windows = centres.flatMap((centre, index) => [windowSet(centre, D.window, D.radius, index), windowSet(centre, D.base, D.radius, index + 40), windowSet(centre, upper.window, upper.radius, index + 80)]);
  const walls = centres.flatMap((centre) => {
    const facet = [centre - STEP / 2, centre + STEP / 2];
    return [strip(facet, [0, D.top], D.radius, wallTone(centre)), strip(facet, D.band, D.radius + D.bandOut, C.ledge), strip(facet, upper.y, upper.radius, wallTone(centre))];
  });
  return [quads([...walls, ...windows.flatMap(({ pane }) => pane)]), quads(windows.flatMap(({ fine }) => fine), { fullOnly: true, fine: true }), slope([...lid(D.radius, D.top), ...lid(upper.radius, upper.y[1])])];
}

const ringOf = (radius) => centres.map((centre) => [D.at[0] + Math.sin((centre - STEP / 2) * RAD) * radius, D.at[1] - Math.cos((centre - STEP / 2) * RAD) * radius]);
export const drumRing = () => ringOf(D.mass);
