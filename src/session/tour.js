import { TOUR } from "../config.js";
import { stepPlayer } from "../motion.js";

const DEG_TO_RAD = Math.PI / 180;
const FULL_TURN = 2 * Math.PI;

const paceOf = (street) => (street.bendOf ? TOUR.cadence : 0);

export const tourFrom = (start) => Object.freeze({ player: start, seconds: 0 });

export function stepTour(tour, dt, street) {
  const player = stepPlayer(tour.player, { cadence: paceOf(street), mode: TOUR.mode, targetTurnRate: 0 }, dt, street.resolveMove, street.bendOf);
  return { player, seconds: tour.seconds + dt };
}

export function swivelOf(seconds, view) {
  if (view === "third") return (seconds * TOUR.orbitDegPerSecond * DEG_TO_RAD) % FULL_TURN;
  return Math.sin((seconds / TOUR.glanceSeconds) * FULL_TURN) * TOUR.glanceDeg * DEG_TO_RAD;
}

export const tourLook = (tour, view, street) => ({ player: tour.player, mode: TOUR.mode, cadence: paceOf(street), swivel: swivelOf(tour.seconds, view) });
