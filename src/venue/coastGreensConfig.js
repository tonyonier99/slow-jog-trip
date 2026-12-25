import { QUALITY } from "../quality.js";
import { coastPoint } from "./coastLine.js";
import { DECK_VINES } from "./coastGardenConfig.js";

const f = Object.freeze;
const list = (...items) => f(items.map((item) => f(item)));
const ROADSIDE = f([0.734, 0.679]);
const run = (cards, tint, facing = true) => ([from, to, o, width, height, lift]) => ({ line: f([coastPoint(from, o), coastPoint(to, o)]), box: f({ width, height, lift }), scale: 1, lift: 0, tint, cards, ...(facing ? { out: ROADSIDE } : {}) });
const MOUND = f([[0, 0.42, 0.62], [0.24, 0.8, 1], [0.62, 1, 0.74]].map((part) => f(part)));
const mound = ([from, to, o, width, height, lift]) => MOUND.map(([start, end, tall]) => shrub([from + (to - from) * start, from + (to - from) * end, o, width * tall, height * tall, lift]));
const weeds = run("coastWeed", 0x6f8a3c);
const shrub = run("coastBush", 0x5f8034);
const thicket = run("woodsDeep", 0x2f4220, false);
const woodsClump = run("coastWoods", 0x26361c, false);
const vine = run("southVine", 0x35491f);
const deckVine = run("deckVine", 0x688539);

const LOW_TALLEST = 1.3;
const drawn = ({ view, hedges }) => ({ view, hedges: QUALITY.id === "low" ? f(hedges.filter(({ box }) => box.height <= LOW_TALLEST && box.lift <= LOW_TALLEST)) : hedges });
const WOODS = f({ view: 330, from: -372, to: -66, step: 51, clumps: 7, o: -37, width: 3, rises: f([2.4, 1.5, 3, 1.9, 1.2, 3.3, 1.7, 2.6, 2.1, 1.4, 3]), sets: f([0, 1.6, -0.9, 1.1, -1.4, 0.5]), overlap: 0.9 });
const clump = (index) => {
  const wide = WOODS.step / WOODS.clumps;
  const start = WOODS.from + wide * index;
  return [start - WOODS.overlap, start + wide + WOODS.overlap, WOODS.o - WOODS.sets[index % WOODS.sets.length], WOODS.width, WOODS.rises[index % WOODS.rises.length], 0];
};
const TOWN_WOODS = f({ view: 260, parts: list([-10, 36], [36, 82], [82, 128], [128, 200]), wide: 4.6, o: -20.6, width: 2.6, rises: f([3.4, 2.2, 4.6, 2.8, 4, 1.9, 3.2]), sets: f([0, 2.2, -1.4, 1.1]) });
const townWoods = TOWN_WOODS.parts.map(([from, to], part) => ({
  view: TOWN_WOODS.view,
  hedges: list(...Array.from({ length: Math.round((to - from) / TOWN_WOODS.wide) }, (_, index) => {
    const start = from + TOWN_WOODS.wide * index;
    return woodsClump([start - WOODS.overlap, start + TOWN_WOODS.wide + WOODS.overlap, TOWN_WOODS.o - TOWN_WOODS.sets[index % TOWN_WOODS.sets.length], TOWN_WOODS.width, TOWN_WOODS.rises[(index + part) % TOWN_WOODS.rises.length], 0]);
  })),
}));
const woodsEdge = Array.from({ length: Math.round((WOODS.to - WOODS.from) / WOODS.step) }, (_, part) => ({
  view: WOODS.view,
  hedges: list(...Array.from({ length: WOODS.clumps }, (__, index) => woodsClump(clump(part * WOODS.clumps + index)))),
}));

export const COAST_GREENS = list(...woodsEdge, ...townWoods, ...[
  { view: 45, hedges: list(...[[-93.4, -91, 12.8, 1.9, 1.9, 0.5], [-91, -88.4, 13.2, 2.1, 3.1, 0.5], [-85, -82.4, 13.2, 2, 2.3, 0.5], [-82.2, -79.4, 13.6, 2.2, 2.9, 0.5], [-101.4, -100, 13.4, 1.3, 1.6, 0.5]].flatMap(mound), ...[[-83.6, -80.8, 17.4, 0.5, 1.7, 4.4]].map(vine), ...[[-104.4, -99, 12.4, 0.8, 0.22, 0.6]].map(weeds)) },
  { view: 45, hedges: list(...[[-120.8, -118.4, 13, 1.7, 1.5, 0.5], [-131.6, -128.6, 12.8, 2.4, 2.2, 0.5], [-155.2, -153.8, 12.6, 1.2, 1, 0.5]].flatMap(mound), ...[[-128, -121.6, 12.6, 1.2, 0.2, 0.6], [-165.8, -162, 12, 0.9, 0.2, 0.6]].map(weeds)) },
  { view: 45, hedges: list(...[[-62.6, -59.9, 13.9, 2.2, 1.7, 0], [-60.1, -58.6, 13.6, 1.7, 1.25, 0], [-58.4, -57.2, 13.4, 1.2, 0.6, 0], [-56.4, -55.2, 13.4, 1.0, 0.45, 0]].map(shrub), ...[[-61.4, -54.4, 12.7, 0.5, 0.3, 0]].map(weeds), ...[[-66.4, -61.4, 17, 0.7, 0.6, 2.9]].map(vine)) },
  ...(QUALITY.id === "low" ? [] : [{ view: 90, hedges: list(...[[8, 42, 14.75, 0.5, 0.32, 1.08], [42, 78, 14.75, 0.5, 0.3, 0.98]].map(weeds)) }]),
  { view: 150, hedges: list(...DECK_VINES.map(([from, to, height, lift]) => deckVine([from, to, 14.95, 0.5, height, lift]))) },
  { view: 90, hedges: list(...[[89.4, 92.6, 15.7, 1.1, 1, 1.4], [92.2, 95.4, 15.6, 1.3, 1.3, 2.1], [95, 98.6, 15.5, 1.5, 1.6, 2.6]].map(shrub)) },
  ...[[-162, -137], [-134, -112], [-109, -86], [-83, -62]].map(([from, to], index) => ({ view: 90, hedges: list(thicket([from, to, -19.4 - (index % 2) * 1.2, 2.8, 2.7, 0.05])) })),
  { view: 50, hedges: list(...[[-58, -36, -13.6, 2.6, 2.5, 0.1], [-33, -14, -14.4, 2.8, 2.9, 0.1]].map(thicket)) },
  { view: 45, hedges: list(...[[93, 106, 17.2, 0.8, 0.5, 0.05], [93.6, 106, 18.2, 1.1, 0.4, 0.5], [95, 107, 19.6, 1.3, 0.4, 0.95]].map(weeds), ...[[96.5, 99.5, 18.9, 1.8, 0.9, 0.8], [101.5, 106, 19.5, 2.0, 1.0, 1.0]].map(shrub)) },
].map(drawn).filter(({ hedges }) => hedges.length > 0));
