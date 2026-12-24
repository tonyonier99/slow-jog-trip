import { PACE } from "./bootConfig.js";

const believable = (ms) => Number.isFinite(ms) && ms >= PACE.leastMs && ms <= PACE.mostMs;

function readAll() {
  try {
    const saved = JSON.parse(window.localStorage.getItem(PACE.key)) ?? {};
    return Object.fromEntries(Object.entries(saved).filter(([, ms]) => believable(ms)));
  } catch {
    return {};
  }
}

const firstGuess = () => (window.matchMedia("(pointer: coarse)").matches ? PACE.firstMs.touch : PACE.firstMs.wide);

export const paceOf = (place) => (readAll()[place] ?? firstGuess()) * PACE.slack;

export function keepPace(place, ms) {
  if (!believable(ms)) return;
  try {
    window.localStorage.setItem(PACE.key, JSON.stringify({ ...readAll(), [place]: Math.round(ms) }));
  } catch {
  }
}
