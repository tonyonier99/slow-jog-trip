// 規則見 docs/技術規範.md 第 9 節第 213 條「樹幹」：蒲葵與椰子的樹幹都用掃描棕櫚樹皮，合在同一張圖、同一個網格。
import { hash } from "../city/planMath.js";
import { PALM_BARKS } from "./palmLeafConfig.js";
import { TAU, add, tube } from "./palmShapes.js";

const PLAIN = Object.freeze([1, 1, 1]);

// 沿樹高的取樣點：基部多兩圈，膨大處才圓。
export const trunkShares = (rings, foot) => [0, foot / 2, ...Array.from({ length: rings }, (_, ring) => foot + ((1 - foot) * ring) / (rings - 1))];

export const trunkRadius = ({ base, foot, mid, top }) => (share) => {
  if (share >= foot) return mid + (top - mid) * ((share - foot) / (1 - foot));
  const flare = 1 - share / foot;
  return mid + (base - mid) * flare * flare;
};

function toneAt({ tint = PLAIN, mottle = 0, footShade = [0, 0] }, seed) {
  const [reach, shade] = footShade;
  return (ring, share) => {
    const dirt = share < reach ? 1 - shade * (1 - share / reach) : 1;
    const level = (1 - mottle * hash(seed * 97 + ring, 5)) * dirt;
    return tint.map((channel) => channel * level);
  };
}

export function trunkInto(sink, { axis, radii, shares, kind, look = {}, sides, seed }) {
  const { u, meters } = PALM_BARKS[kind];
  const lift = hash(seed, 41);
  const tone = toneAt(look, seed);
  tube(sink, axis, radii, {
    sides,
    turn: hash(seed, 42) * TAU,
    uvAt: (around, ring) => [u[0] + (u[1] - u[0]) * around, lift + axis[ring][1] / meters],
    tintAt: (ring) => tone(ring, shares[ring]),
  });
}

// 葉鞘：樹幹頂端包著棕色纖維的一段。
export function bootInto(sink, top, { length, radius, tint }, topRadius, { sides, seed }) {
  const shares = [0, 0.35, 1];
  const axis = shares.map((share) => add(top, [0, length, 0], share));
  trunkInto(sink, { axis, radii: [topRadius, radius, radius * 0.55], shares: [1, 1, 1], kind: "fan", look: { tint }, sides, seed });
  return axis.at(-1);
}
