import { box, posed, post } from "../city/landmarkParts.js";
import { BANYAN } from "./southLaneTreesConfig.js";
import { BARRIER, CORNER } from "./southLaneConfig.js";
import { banyanPieces } from "./southLaneTrees.js";

function tubSpots() {
  const { line: [a, b], every } = CORNER.tubs;
  const count = Math.round(Math.hypot(b[0] - a[0], b[1] - a[1]) / every);
  return Array.from({ length: count + 1 }, (_, index) => [a[0] + ((b[0] - a[0]) * index) / count, a[1] + ((b[1] - a[1]) * index) / count]);
}

export function cornerPieces() {
  const { tubs, pots, cart } = CORNER;
  return [
    ...BANYAN.trees.flatMap(banyanPieces),
    ...tubSpots().flatMap(([x, z]) => [post("tubGrey", tubs.radius * 0.9, tubs.high, [x, 0, z], tubs.sides, tubs.radius), ...tubs.rings.map((y) => post("tubGrey", tubs.radius * 0.97, 0.06, [x, y, z], tubs.sides, tubs.radius * 1.0)), post("tubGrey", tubs.radius * 1.05, 0.07, [x, tubs.high - 0.05, z], tubs.sides)]),
    ...pots.flatMap(({ at: [x, z], radius, high, look }) => [post(look, radius * 0.86, high, [x, 0, z], tubs.sides, radius), post(look, radius * 1.06, 0.07, [x, high - 0.07, z], tubs.sides)]),
    posed(box("cartBlack", cart.size, [0, 0, 0]), { yaw: cart.yaw, at: [cart.at[0], 0, cart.at[1]] }),
  ];
}

export const cornerHedges = () => [{ line: CORNER.tubs.line, box: CORNER.tubs.hedge, scale: 1, lift: 0, tint: 0x3f5a28, cards: "laneShrub" }, ...CORNER.plants];

export const cornerStops = () => [...tubSpots().map(([x, z]) => ({ x, z, radius: CORNER.tubs.radius + 0.1 })), ...CORNER.pots.map(({ at: [x, z], radius }) => ({ x, z, radius: radius + 0.08 })), { x: CORNER.cart.at[0], z: CORNER.cart.at[1], radius: 0.9 }];

export function barrierPieces() {
  const { posts, box: size, arm } = BARRIER;
  return posts.flatMap(([x, z], index) => {
    const toward = index === 0 ? -1 : 1;
    return [box("barrierBlue", size, [x, 0, z]), box("barrierWhite", [arm.size, arm.size, arm.length], [x, arm.y, z + (toward * arm.length) / 2])];
  });
}

export const barrierStops = () => BARRIER.posts.map(([x, z]) => ({ x, z, radius: 0.35 }));
