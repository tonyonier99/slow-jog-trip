import { box } from "./mesh.js";
import { STREET } from "./streetConfig.js";

export const SHOP_ROOM = Object.freeze({
  depth: 3.4,
  floorLift: 0.04,
  ceilingDrop: 0.08,
  lining: 0.03,
  light: Object.freeze([1.2, 0.04, 0.18]),
  lightSpacing: 2.2,
  lightRows: Object.freeze([0.35, 0.75]),
  shelf: Object.freeze({ height: 1.9, depth: 0.36, boards: 4, board: 0.03, margin: 0.3 }),
  goods: Object.freeze({ minWidth: 0.14, maxWidth: 0.36, minHeight: 0.14, maxHeight: 0.32, gap: 0.03 }),
  counter: Object.freeze([1.2, 0.92, 0.5]),
});

function shelves(group, mats, random, width, backZ) {
  const { shelf, goods } = SHOP_ROOM;
  const span = width - shelf.margin * 2;
  const z = backZ + shelf.depth / 2 + 0.06;
  const rise = shelf.height / shelf.boards;
  for (let level = 0; level < shelf.boards; level += 1) {
    const y = 0.25 + level * rise;
    group.add(box(mats.shopShelf, [span, shelf.board, shelf.depth], [0, y, z]));
    let x = -span / 2;
    while (x < span / 2 - goods.maxWidth) {
      const w = random.range(goods.minWidth, goods.maxWidth);
      const h = random.range(goods.minHeight, Math.min(goods.maxHeight, rise - 0.08));
      group.add(box(random.pick(mats.goods), [w, h, shelf.depth * 0.7], [x + w / 2, y + shelf.board / 2 + h / 2, z]));
      x += w + goods.gap;
    }
  }
}

export function addShopRoom(group, spec, mats, random) {
  const wall = STREET.wallThickness;
  const height = STREET.groundFloorHeight;
  const width = spec.width - wall * 2;
  const length = SHOP_ROOM.depth - wall;
  const midZ = -wall - length / 2;
  const backZ = -SHOP_ROOM.depth;

  group.add(box(mats.shopFloor, [width, SHOP_ROOM.floorLift, length], [0, SHOP_ROOM.floorLift / 2, midZ]));
  group.add(box(mats.shopWall, [width, SHOP_ROOM.ceilingDrop, length], [0, height - SHOP_ROOM.ceilingDrop / 2, midZ]));
  group.add(box(mats.shopWall, [width, height, SHOP_ROOM.lining], [0, height / 2, backZ + SHOP_ROOM.lining / 2]));
  [-1, 1].forEach((side) =>
    group.add(box(mats.shopWall, [SHOP_ROOM.lining, height, length], [side * (width / 2 - SHOP_ROOM.lining / 2), height / 2, midZ])),
  );

  const lightY = height - SHOP_ROOM.ceilingDrop - SHOP_ROOM.light[1] / 2;
  const columns = Math.max(1, Math.floor(width / SHOP_ROOM.lightSpacing));
  SHOP_ROOM.lightRows.forEach((row) => {
    for (let i = 0; i < columns; i += 1) {
      const x = (i - (columns - 1) / 2) * SHOP_ROOM.lightSpacing;
      group.add(box(mats.shopLight, SHOP_ROOM.light, [x, lightY, -wall - length * row]));
    }
  });

  shelves(group, mats, random, width, backZ);
  const counterX = random.pick([-1, 1]) * (width / 2 - SHOP_ROOM.counter[0] / 2 - 0.4);
  group.add(box(mats.shopShelf, SHOP_ROOM.counter, [counterX, SHOP_ROOM.counter[1] / 2, midZ + 0.3]));
}
