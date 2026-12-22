// 規則見 docs/技術規範.md 第 9 節第 187 條：忠勤樓南面主體、柱廊、平台台階；數字在 zhongqinConfig.js。
import { ZQ, ZQ_COLORS } from "./zhongqinConfig.js";
import { box, cross, faceOf, group, officeWindow, onFace, pair, pane, parapet, sloped, wallWith } from "./zhongqinParts.js";

const C = ZQ_COLORS;

function mainBlock() {
  const { x, z, roof, every, pier, reveal, rows, lobby } = ZQ.front;
  const south = faceOf("z", z[1], 1);
  const count = Math.round((x[1] - x[0]) / every);
  const step = (x[1] - x[0]) / count;
  const bays = Array.from({ length: count }, (_, index) => pair(x[0] + step * index + pier / 2, x[0] + step * (index + 1) - pier / 2));
  const band = (y) => onFace(south, x, [y - 0.22, y], [0, 0.18], C.slab);
  const glassDoor = (face, item, depth) => ({ ...officeWindow(face, item, depth, C.shop) });
  return group(
    { boxes: [box(x, [0, roof], [z[0], z[1] - reveal], C.warm), ...parapet(x, z, roof, 0.4), ...rows.map(([low]) => band(low))] },
    wallWith(south, x, [0, roof], [...cross(bays, rows), ...cross(bays, [lobby], { window: glassDoor })], { depth: reveal, color: C.warm }),
  );
}

function portico() {
  const { columns, half, z, beam, roof, x, front } = ZQ.portico;
  const depth = [z - half, z + half];
  const wall = ZQ.front.z[1];
  return {
    boxes: [
      ...columns.map((at) => box([at - half, at + half], [ZQ.terrace.height, roof[0]], depth, C.column)),
      box([columns[0], columns.at(-1)], beam, [z - half * 0.7, z + half * 0.7], C.column),
      box(x, roof, [wall, front], C.slab),
      ...columns.filter((_, index) => index % 2 === 0).map((at) => box([at - half * 0.7, at + half * 0.7], [roof[0] - 0.5, roof[0]], [wall, z - half], C.column)),
    ],
  };
}

function terrace() {
  const { x, back, front, height, steps, rails } = ZQ.terrace;
  const wall = ZQ.front.z[1];
  const open = ZQ.corners[0];
  const treads = Array.from({ length: steps.count }, (_, index) => box(steps.x, [0, height - steps.rise * index], [front + steps.run * index, front + steps.run * (index + 1)], C.step));
  const drop = steps.run * steps.count;
  const rail = (at) => [0.5, 0.92].map((up) => sloped([[at - 0.03, height + up, front], [at + 0.03, height + up, front], [at + 0.03, up, front + drop], [at - 0.03, up, front + drop]], C.rail, [0, 1, 0]));
  const posts = (at) => [0, 0.5, 1].map((share) => box([at - 0.03, at + 0.03], [Math.max(0, height * (1 - share) - 0.05), height * (1 - share) + 0.92], [front + drop * share - 0.03, front + drop * share + 0.03], C.rail));
  return group({
    boxes: [box([x[0], ZQ.front.x[0]], [0, height], [back, front], C.step), box([ZQ.front.x[0], x[1]], [0, height], [wall, front], C.step), ...treads],
    quads: [pane(faceOf("z", open.z[0], 1), [ZQ.stair.outer.x[1], ZQ.front.x[0]], [height, 4.6], 0.03, C.shop[2])],
    fine: rails.flatMap(rail),
    fineBoxes: rails.flatMap(posts),
  });
}

export const southFront = () => group(mainBlock(), portico(), terrace());
