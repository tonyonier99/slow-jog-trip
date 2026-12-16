// 規則見 docs/技術規範.md 第 9 節第 52、53、56 條。
import { prepareCity } from "./cityPlan.js";
import { withObstacles } from "./cityCollision.js";
import { planPromenade } from "./promenadePlan.js";
import { pavilionStops } from "./riverPavilion.js";
import { fixtureStops } from "./riverFixtures.js";
import { planBelts } from "./riverBelts.js";
import { planRiverCars } from "./riverCars.js";
import { QUALITY } from "../quality.js";

const HIGH = QUALITY.id === "high";

function withBelts(placed, belts) {
  const trees = HIGH ? placed.trees : [...placed.trees, ...belts.trees, ...belts.woods];
  return { ...placed, trees, bushes: [...placed.bushes, ...belts.bushes] };
}

function withPromenade(prepared) {
  const promenade = planPromenade(prepared.waterside, prepared.collision.probe, prepared.plan.reaches);
  const belts = promenade ? planBelts(promenade, prepared.plan, prepared.collision.probe, prepared.waterside.inPit) : null;
  const cars = planRiverCars(promenade, prepared.collision.probe);
  const stops = [...(promenade?.obstacles ?? []), ...(belts?.obstacles ?? []), ...cars.obstacles, ...pavilionStops(prepared.plan), ...fixtureStops(prepared.plan, promenade)];
  const placed = belts ? withBelts(prepared.placed, belts) : prepared.placed;
  return { ...prepared, promenade, belts, placed, riverCars: cars.cars, collision: stops.length > 0 ? withObstacles(prepared.collision, stops) : prepared.collision };
}

export const prepareSegment = (plan) => withPromenade(prepareCity(plan));
