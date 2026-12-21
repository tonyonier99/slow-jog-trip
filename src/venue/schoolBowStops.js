import { SCHOOL_FACADES } from "./schoolFacadeConfig.js";
import { frameOf, spot } from "./schoolFrame.js";

// 綜合大樓弧形雨遮圓柱、玻璃圓柱樓梯間的碰撞圓：規則見 docs/技術規範.md 第 9 節第 143 條。
export function porchCurve(porch, near) {
  return { back: near, base: near + porch.reach - porch.bulge, bulge: porch.bulge };
}

export function porchColumnSpots(porch, corridor, near) {
  const frame = frameOf(corridor);
  const middle = frame.length * porch.share;
  const curve = porchCurve(porch, near);
  return [-1, 1].map((side) => spot(frame, middle + side * porch.columnSpread, curve.base - porch.inset, 0));
}

export const towerSpot = ({ from, to, toward, at, out }) => spot(frameOf({ from, to, toward }), at, out, 0);

export function bowStops(venueId) {
  const facades = SCHOOL_FACADES[venueId];
  if (!facades) return [];
  const near = facades.corridor.depth;
  const columns = facades.porches.filter((porch) => porch.bulge).flatMap((porch) => porchColumnSpots(porch, facades.corridors[porch.corridor], near).map(([x, , z]) => ({ at: [x, z], radius: porch.column })));
  const towers = (facades.towers ?? []).map((tower) => {
    const [x, , z] = towerSpot(tower);
    return { at: [x, z], radius: tower.radius };
  });
  return [...columns, ...towers];
}
