// 規則見 docs/技術規範.md 第 9 節第 72 條（階梯一階一階）。不引入 three。
import { GROUND } from "./groundConfig.js";
import { segmentsOf } from "./planMath.js";

function runOf([a, b], width, heightAt) {
  const length = Math.hypot(b[0] - a[0], b[1] - a[1]);
  if (length < GROUND.stairs.minRun) return null;
  const [ha, hb] = [heightAt(...a), heightAt(...b)];
  const [low, high, bottom, top] = ha <= hb ? [a, b, ha, hb] : [b, a, hb, ha];
  const count = Math.max(1, Math.round((top - bottom) / GROUND.stairs.riser));
  const along = [(high[0] - low[0]) / length, (high[1] - low[1]) / length];
  return Object.freeze({ low, high, bottom, top, count, length, along, half: width / 2 });
}

export function stairRuns(roads, widthOf, heightAt) {
  return Object.freeze(roads.filter((road) => road.steps).flatMap((road) => segmentsOf(road.line).map((segment) => runOf(segment, widthOf(road) * GROUND.stairs.widthShare, heightAt)).filter(Boolean)));
}

export const treadTop = (run, index) => run.bottom + ((run.top - run.bottom) * (index + 1)) / run.count + GROUND.stairs.lift;

export function stairHeightAt(runs, x, z) {
  for (const run of runs) {
    const [dx, dz] = [x - run.low[0], z - run.low[1]];
    const s = dx * run.along[0] + dz * run.along[1];
    if (s < 0 || s > run.length || Math.abs(dx * run.along[1] - dz * run.along[0]) > run.half) continue;
    return treadTop(run, Math.min(run.count - 1, Math.floor((s / run.length) * run.count)));
  }
  return null;
}
