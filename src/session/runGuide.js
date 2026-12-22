import { TOUR } from "../config.js";
import { followerOf, placeOn, progressed } from "./tourRoute.js";

// 規則見 docs/技術規範.md 第 9 節第 200 條：不轉身就沿著路線跑；轉身就照自己的方向，轉到順著路線又離得近時再接回去。
const DEG = Math.PI / 180;
const { rejoin } = TOUR;

function headingAlong(route, onRoute, player) {
  const bend = followerOf(route, onRoute, { lookAhead: rejoin.lookAhead, turnDegPerMeter: Infinity });
  return Math.abs(bend(player, { x: player.x + 1, z: player.z }, player.yaw)) <= rejoin.withinDeg * DEG;
}

export const guideFrom = (route, player) => (route ? placeOn(route, player, TOUR.follow.joinWithin) : null);

export function guideNow(route, onRoute, player, turning) {
  if (!route || turning) return null;
  if (onRoute) return onRoute;
  const found = placeOn(route, player, rejoin.withinMeters);
  return found && headingAlong(route, found, player) ? found : null;
}

export const guideBend = (route, onRoute, fallback) => (onRoute ? followerOf(route, onRoute, TOUR.follow) : fallback);

export const guideAfter = (route, onRoute, player) => (onRoute ? { ...onRoute, along: progressed(route, onRoute, player, TOUR.follow.window) } : null);
