import { DRIVE, WALKER } from "./trafficConfig.js";
import { depthOf, localOf } from "./footprint.js";

const near = (from) => (car) => Math.abs(car.x - from.x) + Math.abs(car.z - from.z) < WALKER.reach;

function slideAlong(car, from, step) {
  const { along, across } = localOf(car, from.x, from.z);
  const front = Math.abs(along) - car.half > Math.abs(across) - car.wide;
  const [tx, tz] = front ? [-car.dz, car.dx] : [car.dx, car.dz];
  const forward = step.x * tx + step.z * tz;
  const size = Math.hypot(step.x, step.z);
  const nearer = front ? across : along;
  const sign = Math.abs(forward) > size * WALKER.square ? Math.sign(forward) : Math.sign(nearer) || 1;
  return { x: from.x + tx * sign * size, z: from.z + tz * sign * size };
}

export function aroundCars(resolveMove, carsNow) {
  return (from, to) => {
    const radius = DRIVE.person.radius;
    const hit = carsNow().filter(near(from)).find((car) => {
      const deep = depthOf(car, { ...to, radius });
      return deep > 0 && deep > depthOf(car, { ...from, radius });
    });
    if (!hit) return resolveMove(from, to);
    const step = { x: to.x - from.x, z: to.z - from.z };
    const slid = resolveMove(from, slideAlong(hit, from, step));
    const moved = Math.hypot(slid.x - from.x, slid.z - from.z);
    return moved > Math.hypot(step.x, step.z) * WALKER.stuck ? slid : resolveMove(from, to);
  };
}
