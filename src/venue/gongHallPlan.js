import { GONG } from "./gongHallConfig.js";
import { GONG_GROUNDS, gongHedgeSolids } from "./gongGroundsConfig.js";

// 見 docs/技術規範.md 第 9 節第 194 條「擋人範圍」。
const CENTRE = Object.freeze([180, 150]);
const CORNERS = Object.freeze([Object.freeze([-1, -1]), Object.freeze([1, -1]), Object.freeze([1, 1]), Object.freeze([-1, 1])]);
const tankRing = ([x, z]) => Object.freeze(CORNERS.map(([dx, dz]) => Object.freeze([x + dx * GONG.tanks.radius, z + dz * GONG.tanks.radius])));

export const GONG_SITES = Object.freeze([
  Object.freeze({
    gongHalls: Object.freeze([Object.freeze({ at: CENTRE })]),
    solids: Object.freeze([...GONG.solids, ...GONG.tanks.at.map(tankRing)]),
    edgeStops: Object.freeze([GONG.pit.parapet, GONG.railing.line]),
    stops: GONG.benches.map(({ at }) => at),
  }),
  Object.freeze({ view: GONG_GROUNDS.view, hedges: GONG_GROUNDS.northHedges, solids: gongHedgeSolids(), lamps: GONG_GROUNDS.lamps }),
]);
