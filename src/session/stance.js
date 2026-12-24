import { STANCE } from "../config.js";
import { extend, NO_SAMPLES } from "../samples.js";

export const notSeen = NO_SAMPLES;

export const watchStance = (widths, body, timeMs) => (body?.tracked ? extend(widths, body.shoulderWidth, timeMs, STANCE.windowMs) : notSeen);

export function stanceOf(widths) {
  if (widths.length === 0) return "unseen";
  const values = widths.map(({ value }) => value);
  const [least, most] = [Math.min(...values), Math.max(...values)];
  if (most > STANCE.widest) return "close";
  const covered = widths[widths.length - 1].timeMs - widths[0].timeMs >= STANCE.windowMs * STANCE.coverShare;
  return covered && most - least <= most * STANCE.drift ? "ready" : "moving";
}
