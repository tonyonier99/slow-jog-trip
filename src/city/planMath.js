export const hash = (index, salt = 0) => {
  const value = Math.sin(index * 12.9898 + salt * 78.233) * 43758.5453;
  return value - Math.floor(value);
};

export function openRing(ring) {
  const [first, last] = [ring[0], ring[ring.length - 1]];
  return first[0] === last[0] && first[1] === last[1] ? ring.slice(0, -1) : ring;
}

export function cleanRing(ring) {
  const open = openRing(ring);
  return open.filter(([x, z], index) => {
    const [px, pz] = open[(index + open.length - 1) % open.length];
    return x !== px || z !== pz;
  });
}

export function ringArea(ring) {
  const twice = ring.reduce((sum, [x, z], index) => {
    const [nextX, nextZ] = ring[(index + 1) % ring.length];
    return sum + x * nextZ - nextX * z;
  }, 0);
  return Math.abs(twice) / 2;
}

export function ringCenter(ring) {
  const sum = ring.reduce(([sx, sz], [x, z]) => [sx + x, sz + z], [0, 0]);
  return [sum[0] / ring.length, sum[1] / ring.length];
}

export function insideRing(x, z, ring) {
  let inside = false;
  for (let i = 0, j = ring.length - 1; i < ring.length; j = i++) {
    const zi = ring[i][1];
    const zj = ring[j][1];
    if (zi > z === zj > z) continue;
    const xi = ring[i][0];
    if (x < ((ring[j][0] - xi) * (z - zi)) / (zj - zi) + xi) inside = !inside;
  }
  return inside;
}

export function distanceToSegment(x, z, [ax, az], [bx, bz]) {
  const dx = bx - ax;
  const dz = bz - az;
  const lengthSquared = dx * dx + dz * dz;
  const t = lengthSquared === 0 ? 0 : Math.max(0, Math.min(1, ((x - ax) * dx + (z - az) * dz) / lengthSquared));
  return Math.hypot(x - (ax + dx * t), z - (az + dz * t));
}

export function closestOnSegment(x, z, [ax, az], [bx, bz]) {
  const dx = bx - ax;
  const dz = bz - az;
  const lengthSquared = dx * dx + dz * dz;
  const t = lengthSquared === 0 ? 0 : Math.max(0, Math.min(1, ((x - ax) * dx + (z - az) * dz) / lengthSquared));
  return [ax + dx * t, az + dz * t];
}

export const segmentsOf = (line) => line.slice(1).map((point, index) => [line[index], point]);

export function pointsAlong(line, step) {
  const points = [];
  let untilNext = 0;
  segmentsOf(line).forEach(([[ax, az], [bx, bz]]) => {
    const length = Math.hypot(bx - ax, bz - az);
    for (let at = untilNext; at < length; at += step) points.push([ax + ((bx - ax) * at) / length, az + ((bz - az) * at) / length]);
    untilNext = (untilNext - length) % step;
    if (untilNext < 0) untilNext += step;
  });
  return points;
}
