// 見 docs/技術規範.md 第 9 節第 183 條「第二輪」：台基、台階、坡道可走，花台與扶手擋人；與 city/scienceHallModels.js 同一組尺寸。
import { SCIENCE_CANOPY as K, SCIENCE_FRONTS, SCIENCE_PARTS as P, SCIENCE_PLANTER } from "../city/scienceHallConfig.js";
import { pointOn } from "../city/scienceHallFaces.js";
import { SCIENCE_ENTRY as E, SCIENCE_FACE as FACE } from "../city/scienceHallModels.js";

const range = (half) => Object.freeze([-half, half]);
const yawOf = ([x, z]) => Math.atan2(x, z);
const at = (face, s, t) => Object.freeze(pointOn(face, s, t));
const pad = (point, yaw, xs, zs, low, high, steps, lowSide) => Object.freeze({ at: point, yaw, x: xs, z: zs, low, high, steps, lowSide });
const ENTRY_FACE = Object.freeze({ origin: E.entry, along: E.along, out: E.out });

export function scienceEntryPads() {
  const { podium, steps, ramp } = P;
  const yaw = yawOf(E.out);
  const front = steps.run * steps.count;
  return Object.freeze([
    pad(at(ENTRY_FACE, 0, podium.depth / 2), yaw, range(podium.half), range(podium.depth / 2), podium.height, podium.height, 0, 1),
    pad(at(ENTRY_FACE, 0, podium.depth + front / 2), yaw, range(podium.half - podium.cheek), range(front / 2), 0, podium.height, steps.count, 1),
    pad(at(FACE.endWall, (ramp.from + ramp.to) / 2, ramp.inset + ramp.width / 2), yawOf(FACE.endWall.along), range(ramp.width / 2), range((ramp.to - ramp.from) / 2), 0, podium.height, 0, 1),
  ]);
}

export function scienceEntryEdges() {
  const { podium, ramp } = P;
  const { out, span } = SCIENCE_PLANTER;
  const mid = (out[0] + out[1]) / 2;
  const rail = ramp.inset + ramp.width - 0.1;
  return Object.freeze([
    Object.freeze([at(ENTRY_FACE, -podium.half, 0), at(ENTRY_FACE, -podium.half, podium.depth)]),
    Object.freeze([at(FACE.endWall, ramp.from + podium.depth, rail), at(FACE.endWall, ramp.to, rail)]),
    ...Object.entries(SCIENCE_FRONTS).map(([name, t]) => Object.freeze([at(FACE[name], 0, t), at(FACE[name], FACE[name].length, t)])),
    Object.freeze(span.map((s) => at(FACE.west, s, mid))),
    Object.freeze([at(FACE.west, span[0], mid), at(FACE.west, span[0], out[0])]),
    ...K.posts.map((s) => Object.freeze([at(FACE.diagonal, s, K.postOut - K.post), at(FACE.diagonal, s, K.postOut)])),
  ]);
}

export function scienceHedges() {
  const { hedge } = P;
  const { out, bushes, bush, height, shrub } = SCIENCE_PLANTER;
  const mid = (hedge.out[0] + hedge.out[1]) / 2;
  const line = (face, [s0, s1], t) => Object.freeze([at(face, s0, t), at(face, s1, t)]);
  return Object.freeze([
    { line: line(FACE.endWall, hedge.span, mid), scale: hedge.height, lift: 0 },
    ...bushes.map((s) => ({ line: line(FACE.west, [s, s + bush], (out[0] + out[1]) / 2 - 0.05), scale: shrub, lift: height - 0.1 })),
  ]);
}
