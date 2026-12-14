import { CITY, FACADE } from "./cityConfig.js";
import { hash } from "./planMath.js";

const lerp = ([low, high], share) => low + (high - low) * share;

export function windowOf(index, look = CITY) {
  return { wide: lerp(look.windowWide, hash(index, 21)), tall: lerp(look.windowTall, hash(index, 22)), lightFrame: hash(index, 23) >= 0.5 };
}

export function baysOf(length) {
  const count = Math.floor(length / FACADE.bay);
  return { count, width: count > 0 ? length / count : 0 };
}

export function windowRect(bay, storey, bays, opening) {
  const left = (bay + 0.5 - opening.wide / 2) * bays.width;
  const low = (storey + FACADE.sillShare) * CITY.levelHeight;
  return { left, right: left + opening.wide * bays.width, low, high: low + opening.tall * CITY.levelHeight };
}
