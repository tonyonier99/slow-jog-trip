export const localOf = ({ x, z, dx, dz }, px, pz) => ({ along: (px - x) * dx + (pz - z) * dz, across: -(px - x) * dz + (pz - z) * dx });

export function depthOf(box, { x, z, radius }) {
  const { along, across } = localOf(box, x, z);
  const [ox, oz] = [Math.abs(along) - box.half, Math.abs(across) - box.wide];
  const outside = Math.hypot(Math.max(ox, 0), Math.max(oz, 0));
  return radius - (outside > 0 ? outside : Math.max(ox, oz));
}

const spanOn = (box, ax, az) => {
  const middle = box.x * ax + box.z * az;
  const reach = Math.abs(box.dx * ax + box.dz * az) * box.half + Math.abs(-box.dz * ax + box.dx * az) * box.wide;
  return [middle - reach, middle + reach];
};

export function gapBetween(a, b) {
  return [[a.dx, a.dz], [-a.dz, a.dx], [b.dx, b.dz], [-b.dz, b.dx]].reduce((most, [ax, az]) => {
    const [aLow, aHigh] = spanOn(a, ax, az);
    const [bLow, bHigh] = spanOn(b, ax, az);
    return Math.max(most, bLow - aHigh, aLow - bHigh);
  }, -Infinity);
}
