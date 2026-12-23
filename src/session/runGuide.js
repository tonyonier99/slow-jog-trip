import { TOUR } from "../config.js";
import { followerOf, placeOn, progressed } from "./tourRoute.js";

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
