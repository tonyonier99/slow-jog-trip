import { QUALITY } from "../quality.js";
import { coastPoint } from "./coastLine.js";

const f = Object.freeze;
const list = (...items) => f(items.map((item) => f(item)));
const ROADSIDE = f([0.734, 0.679]);
const run = (cards, tint, facing = true) => ([from, to, o, width, height, lift]) => ({ line: f([coastPoint(from, o), coastPoint(to, o)]), box: f({ width, height, lift }), scale: 1, lift: 0, tint, cards, ...(facing ? { out: ROADSIDE } : {}) });
const weeds = run("coastWeed", 0x6f8a3c);
const shrub = run("coastShrub", 0x3f5a26);
const thicket = run("woodsDeep", 0x2f4220, false);
const vine = run("southVine", 0x35491f);

const LOW_TALLEST = 1.3;
const drawn = ({ view, hedges }) => ({ view, hedges: QUALITY.id === "low" ? f(hedges.filter(({ box }) => box.height <= LOW_TALLEST && box.lift <= LOW_TALLEST)) : hedges });
export const COAST_GREENS = list(...[
  { view: 34, hedges: list(...[[-88, -77.5, 11.0, 0.9, 0.3, 0.75], [-76.6, -69, 11.0, 0.8, 0.42, 0.72]].map(weeds), ...[[-79.5, -77.2, 12.2, 1.6, 1.9, 0.7], [-73.5, -70.6, 12.0, 1.8, 2.3, 0.7]].map(shrub), ...[[-88, -83.5, 14.4, 0.7, 3.4, 1.0], [-82.6, -79.4, 14.6, 0.6, 1.9, 1.4], [-77.4, -73.8, 14.4, 0.8, 4.2, 0.9]].map(vine)) },
  { view: 34, hedges: list(...[[-67.5, -58.6, 11.1, 0.9, 0.35, 0.75]].map(weeds), ...[[-71.0, -66.4, 13.0, 3.0, 2.9, 0.6], [-70.3, -67.0, 13.0, 2.4, 2.6, 3.4], [-62.8, -58.2, 13.0, 2.9, 2.7, 0.6], [-62.0, -58.9, 13.0, 2.3, 2.4, 3.2], [-65.8, -63.4, 12.2, 1.2, 1.1, 0.7]].map(shrub), ...[[-73, -70.8, 14.6, 0.6, 2.4, 1.2], [-65.6, -63.2, 14.4, 0.7, 3.0, 1.0]].map(vine)) },
  { view: 45, hedges: list(...[[-47.6, -44.9, 12.9, 2.2, 1.7, 0], [-45.1, -43.6, 12.6, 1.7, 1.25, 0], [-43.4, -42.2, 12.4, 1.2, 0.6, 0], [-41.4, -40.2, 12.4, 1.0, 0.45, 0]].map(shrub), ...[[-46.4, -39.4, 11.7, 0.5, 0.3, 0]].map(weeds)) },
  { view: 50, hedges: list(...[[-58, -36, -13.6, 2.6, 2.5, 0.1], [-33, -14, -14.4, 2.8, 2.9, 0.1]].map(thicket)) },
  { view: 45, hedges: list(...[[88.0, 101, 14.9, 0.8, 0.5, 0.05], [88.6, 101, 15.9, 1.1, 0.4, 0.5], [90.0, 102, 17.3, 1.3, 0.4, 0.95]].map(weeds), ...[[91.5, 94.5, 16.6, 1.8, 0.9, 0.8], [96.5, 101, 17.2, 2.0, 1.0, 1.0]].map(shrub)) },
].map(drawn).filter(({ hedges }) => hedges.length > 0));
