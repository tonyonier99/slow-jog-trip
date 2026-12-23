import { MOS_NORTH } from "./mosNorthConfig.js";
import { sidingWall, slab } from "./mosParts.js";
import { artMesh, lampStrips, roomFaces, shelves, toneBox } from "./mosShopKit.js";
import { MOS_SHOPS } from "./mosShopsConfig.js";

// 規則見 docs/技術規範.md 第 9 節第 224 條「門旁第一間」：橫條面磚牆、敞開的矮窗洞、暗的店內與層架。
export function kioskPieces() {
  const { x: [x0, x1], z, skin, depth, hole, shelf, ledge, beam } = MOS_NORTH.kiosk;
  const { top, back } = MOS_NORTH;
  const wall = (span, y) => sidingWall(span, y, [z - skin, z]);
  const inside = [Math.max(back + 0.04, z - skin - depth), z - skin];
  return [
    ...wall([x0, hole.x[0]], [0, beam[0]]),
    ...wall([hole.x[1], x1], [0, beam[0]]),
    ...wall(hole.x, [0, hole.y[0]]),
    slab("mosPier", [x0, x1], [beam[0], top], [z - skin, z + 0.02]),
    slab("mosTaupe", [hole.x[0] - 0.02, hole.x[1] + 0.02], [hole.y[0], hole.y[0] + 0.05], [z - skin - 0.05, z + 0.04]),
    ...[hole.x[0], hole.x[1] - 0.05].map((at) => slab("mosTaupe", [at, at + 0.05], hole.y, [z - skin, z + 0.015])),
    slab("mosTaupe", hole.x, [hole.y[1] - 0.06, hole.y[1]], [z - skin, z + 0.015]),
    artMesh([
      ...roomFaces({ x: hole.x, y: [hole.y[0] - 0.6, hole.y[1]], z: inside, tones: { wall: "wallShade", side: "packDark", ceiling: "wood", floor: "floor" } }),
      ...toneBox([hole.x[0], hole.x[0] + 1.3], [hole.y[0], hole.y[1]], [inside[0], inside[0] + 0.12], "dusk"),
      ...(MOS_SHOPS.full ? [...shelves(shelf), ...shelves(ledge)] : []),
      ...lampStrips({ x: hole.x, y: hole.y[1], z: [inside[0] + 0.2, inside[0] + 0.3], count: 2, long: 1.2 }),
    ]),
  ];
}
