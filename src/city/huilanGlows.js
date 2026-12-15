// 規則見 docs/技術規範.md 第 9 節第 48 條（夜間：步道路燈、移民史館投光燈、洄瀾橋門架被照亮）。
import { corridorFrame, corridorLamps, corridorSpot, museumOf } from "./huilanSite.js";
import { huilanFrame, portalSpots, spotOf } from "./huilanPlan.js";
import { CORRIDOR, MUSEUM, SITE_GLOWS } from "./qijiaochuanLook.js";

const lift = ({ origin, along, out }, s, t) => [origin[0] + along[0] * s + out[0] * t, origin[1] + along[1] * s + out[1] * t];

export function siteGlows(plan) {
  const corridor = corridorFrame(plan);
  const lamps = corridor ? corridorLamps(corridor).map((s) => corridorSpot(corridor, s, corridor.offset - CORRIDOR.lamp.inset)).map(([x, z]) => ({ x, z, y: CORRIDOR.lamp.height, share: SITE_GLOWS.lamp })) : [];
  const museum = museumOf(plan);
  const floods = museum ? MUSEUM.flood.at.map((share) => lift(museum.frame, museum.length * share, SITE_GLOWS.floodOut)).map(([x, z]) => ({ x, z, y: MUSEUM.flood.height, share: SITE_GLOWS.flood })) : [];
  const bridge = huilanFrame(plan);
  const portals = bridge ? portalSpots(bridge).map((s) => spotOf(bridge, s, 0)).map(([x, z]) => ({ x, z, y: SITE_GLOWS.bridge.y, share: SITE_GLOWS.bridge.share })) : [];
  return [...lamps, ...floods, ...portals];
}

