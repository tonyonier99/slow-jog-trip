import { TOUR } from "../config.js";
import { stepPlayer } from "../motion.js";
import { followerOf, placeOn, progressed } from "./tourRoute.js";

const DEG_TO_RAD = Math.PI / 180;
const FULL_TURN = 2 * Math.PI;

const paceOf = (street, tour) => (tour.onRoute || (street.bendOf && !tour.offTrack) ? TOUR.cadence : 0);

const NO_STREET = Object.freeze({});

export function tourFrom(start, street = NO_STREET, offTrack = false) {
  const onRoute = street.tourRoute ? placeOn(street.tourRoute, start, TOUR.follow.joinWithin) : null;
  return Object.freeze({ player: start, seconds: 0, onRoute, offTrack });
}

export function stepTour(tour, dt, street) {
  const route = tour.onRoute ? street.tourRoute : null;
  const bend = route ? followerOf(route, tour.onRoute, TOUR.follow) : street.bendOf;
  const player = stepPlayer(tour.player, { cadence: paceOf(street, tour), mode: TOUR.mode, targetTurnRate: 0 }, dt, street.resolveMove, bend);
  const onRoute = route ? { ...tour.onRoute, along: progressed(route, tour.onRoute, player, TOUR.follow.window) } : null;
  return { player, seconds: tour.seconds + dt, onRoute, offTrack: tour.offTrack };
}

export function swivelOf(seconds, view) {
  if (view === "third") return (seconds * TOUR.orbitDegPerSecond * DEG_TO_RAD) % FULL_TURN;
  return Math.sin((seconds / TOUR.glanceSeconds) * FULL_TURN) * TOUR.glanceDeg * DEG_TO_RAD;
}

export const tourLook = (tour, view, street) => ({ player: tour.player, mode: TOUR.mode, cadence: paceOf(street, tour), swivel: swivelOf(tour.seconds, view) });
