import { BLINKER } from "./trafficConfig.js";

export function turningOf(car) {
  const gate = car.route.gates.find(({ turn = 0, to }) => Math.abs(turn) > BLINKER.least && to > car.s);
  if (!gate) return 0;
  const left = gate.from - car.s - car.half;
  return left < Math.max(BLINKER.near, car.v * BLINKER.seconds) ? Math.sign(gate.turn) : 0;
}

export const blinkOn = (time, id) => (time / BLINKER.period + id * BLINKER.apart) % 1 < BLINKER.lit;
