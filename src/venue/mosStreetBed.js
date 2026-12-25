import { box, post } from "../city/landmarkParts.js";
import { rod } from "./mosGateKit.js";
import { quadMesh, slab } from "./mosParts.js";
import { shopCell } from "./mosShopArt.js";
import { artMesh, frontFace } from "./mosShopKit.js";
import { MOS_BED as B } from "./mosStreetBedConfig.js";

function sloped(look, { x: [x0, x1], z: [z0, z1], h: [high, low] }) {
  const flank = (x, sign) => ({ points: [[x, 0, z0], [x, 0, z1], [x, low, z1], [x, high, z0]], toward: [sign, 0, 0] });
  return quadMesh(look, [flank(x0, -1), flank(x1, 1), { points: [[x0, high, z0], [x1, high, z0], [x1, low, z1], [x0, low, z1]], toward: [0, 1, 0] }]);
}

function walls() {
  const { look, back, fill, front, side, far, steps, soil, pad, coping } = B;
  const capped = ({ x, z, y }) => [slab(look, x, [0, y], z), slab(look, [x[0] - coping, x[1] + coping], [y, y + coping * 2], [z[0] - coping, z[1] + coping])];
  return [...capped(back), ...capped(front), ...steps.flatMap(capped), slab(pad.look, fill.x, [0, fill.y], fill.z), sloped(look, side), sloped(look, far), sloped("mosSoil", soil), slab(pad.look, pad.x, [0, pad.y], pad.z)];
}

function wrapped(from, to, radius) {
  const { from: low, to: high, stripes, gap } = B.pole.wrap;
  const length = Math.hypot(...to.map((value, axis) => value - from[axis]));
  const point = (reach) => from.map((value, axis) => value + ((to[axis] - value) * reach) / length);
  const step = (high - low) / stripes;
  return Array.from({ length: stripes }, (_, index) => rod(index % 2 === 0 ? "mosOrange" : "mosLine", point(low + step * index), point(low + step * (index + 1)), radius + gap, 12));
}

function utilityPole() {
  const { at: [x, z], base, radius, height, foot, joint, braces, brace, plate, flag } = B.pole;
  const [wide, tall] = plate.size;
  const cloth = flag.points.map(([dx, y]) => [x + dx, y, z]);
  return [
    quadMesh(flag.look, [{ points: cloth, toward: [0, 0, 1] }, { points: cloth, toward: [0, 0, -1] }]),
    box("mosInk", [foot.size, foot.thick, foot.size], [x, base, z]),
    post("mosInk", foot.flare / 2 + radius * 0.4, foot.tall, [x, base + foot.thick, z], 12, radius),
    post("mosInk", radius, height, [x, base, z], 14),
    ...wrapped([x, base, z], [x, height, z], radius),
    ...braces.flatMap((end) => [rod("mosInk", [x, joint, z], end, brace, 8), ...wrapped(end, [x, joint, z], brace)]),
    box("mosSign", [wide, tall, 0.05], [x, plate.y, z + radius + 0.04]),
  ];
}

function lampPost() {
  const { at: [x, z], radius, height, foot, look, board, arm, lantern } = B.lamp;
  const [wide, tall] = board.size;
  const [ax, ay, az] = arm.to;
  return [
    box("mosOldWall", [foot.size, foot.tall, foot.size], [x, 0, z]),
    post(look, radius, height, [x, 0, z], 14, radius * 0.8),
    box(board.look, [0.03, tall, wide], [x + board.out, board.y, z]),
    ...board.rails.map((level) => box("mosInk", [0.05, 0.05, wide * 0.8], [x + board.out - 0.04, board.y + level, z])),
    rod(look, [x, arm.y, z], arm.to, arm.radius, 8),
    post("mosCream", lantern.low, lantern.tall, [ax, ay, az], 12, lantern.high),
    post("mosBronze", lantern.cap, 0.07, [ax, ay + lantern.tall, az], 14, lantern.cap * 0.75),
  ];
}

function placard() {
  const { x, y, z, blade, legs } = B.sign;
  const cell = shopCell("blade", blade);
  return [
    slab("mosCream", x, y, z),
    artMesh([frontFace([x[0] + 0.03, x[1] - 0.03], [y[0] + 0.03, y[1] - 0.03], z[1] + 0.004, cell)]),
    ...x.map((at, side) => slab("mosSteel", [at - (side ? 0.12 : -0.06), at - (side ? 0.06 : -0.12)], [y[0] - legs, y[0]], z)),
  ];
}

export const streetBedPieces = () => [...walls(), ...placard(), ...utilityPole(), ...lampPost()];
export const streetBedHedges = () => B.hedges.map(({ x, z, scale, lift }) => ({ from: [x[0], z], to: [x[1], z], scale, lift, tint: B.hedgeTint }));
