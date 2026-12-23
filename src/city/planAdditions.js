import { insideRing } from "./planMath.js";

export function withAdditions(plan, additions) {
  const coverOf = ({ ring }) => additions.find((added) => !added.over && insideRing(ring[0][0], ring[0][1], added.takes ?? added.ring));
  const placed = plan.buildings.map((building) => ({ building, cover: coverOf(building) }));
  const kept = placed.reduce((list, { building, cover }) => (!cover ? [...list, building] : cover.inPlace && !list.includes(cover) ? [...list, cover] : list), []);
  return { ...plan, buildings: [...kept, ...additions.filter((added) => !added.inPlace || !kept.includes(added))] };
}

