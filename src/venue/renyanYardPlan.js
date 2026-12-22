import { DAIS_RISE, YARD, YARD_EDGE, bedRing } from "./renyanYardConfig.js";

// 規則見 docs/技術規範.md 第 9 節第 175 條「第三輪：前廣場」：斜坡可走的高度、擋邊、花台外框。不引入 three。
const ACROSS_X = Math.PI / 2;
const { ramp: R, hedgeBed: W, greyBed: G, tier: T } = YARD;
const RAMP_SOUTH = YARD_EDGE + R.width;

const pad = (at, yaw, x, z, low, high, lowSide) => Object.freeze({ at: Object.freeze(at), yaw, x: Object.freeze(x), z: Object.freeze(z), low, high, steps: 0, lowSide });

export function yardPads() {
  const mid = YARD_EDGE + R.width / 2;
  const [half, long, flat] = [R.width / 2, (R.to - R.from) / 2, (R.end - R.to) / 2];
  return [
    pad([(R.from + R.to) / 2, mid], ACROSS_X, [-half, half], [-long, long], 0, DAIS_RISE, -1),
    pad([(R.to + R.end) / 2, mid], 0, [-flat, flat], [-half, half], DAIS_RISE, DAIS_RISE, 1),
  ];
}

export const yardEdges = () => [[[R.from, RAMP_SOUTH + 0.2], [R.end, RAMP_SOUTH + 0.2]]];

export const yardSolids = () => [bedRing(W, 0, 1), bedRing(G, 0, -1), [[T.west, T.north], [T.east, T.north], [T.east, T.south], [T.west, T.south]]];
