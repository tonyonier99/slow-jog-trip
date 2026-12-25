import { slab } from "../city/minquanFrame.js";

const list = (...items) => Object.freeze(items);

export const CORNER_BANYAN = list([90.6, 28, 1.05, 1.05], [99.5, 29, 1.2], [64.8, 27.8, 1.15], [56.4, 28.4, 1.4, 0.62], [49.6, 28.6, 0.95, 0.65]);
export const CORNER_LOW = list(CORNER_BANYAN[1], CORNER_BANYAN[3]);
export const CORNER_TIERED = list([47.6, 12.9, 1.25, 0.72], [63, 14.4, 1, 0.75]);
export const CORNER_SCRUB = list([67.9, 17.4, 0.9]);
export const CORNER_LAWN = slab(47.2, 98, 16.3, 50);
export const CORNER_FLOOD = Object.freeze({ at: list(-67.65, -69.29), faceDeg: 45, height: 7.6 });
