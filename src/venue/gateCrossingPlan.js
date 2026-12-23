import { GATE_CROSSING_REPLACES, GATE_SIDE, GATE_SIGNALS, SIGNAL_POLE } from "./gateCrossingConfig.js";

const circle = ([x, z], radius) => ({ x, z, radius });

function wallStops({ from, to }) {
  const count = Math.max(1, Math.ceil(Math.hypot(to[0] - from[0], to[1] - from[1]) / GATE_SIDE.stopEvery));
  return Array.from({ length: count + 1 }, (_, index) => index / count).map((share) => circle([from[0] + (to[0] - from[0]) * share, from[1] + (to[1] - from[1]) * share], GATE_SIDE.stop));
}

export const gateCrossingStops = () => [...GATE_SIGNALS.map(({ at }) => circle(at, SIGNAL_POLE.stop)), ...GATE_SIDE.walls.flatMap(wallStops), ...GATE_SIDE.posts.map(({ at }) => circle(at, GATE_SIDE.stop)), circle(GATE_SIDE.hut.at, GATE_SIDE.hutStop)];

export const keptStreetStop = ({ x, z }) => !GATE_CROSSING_REPLACES.some(([cx, cz, radius]) => Math.hypot(x - cx, z - cz) < radius);
