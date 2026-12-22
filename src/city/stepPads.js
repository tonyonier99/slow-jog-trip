// 規則見 docs/技術規範.md 第 9 節第 80 條（平的地點裡局部可走的台階與平台）。不引入 three。

function localOf({ at, yaw }, x, z) {
  const [cos, sin] = [Math.cos(yaw), Math.sin(yaw)];
  const [dx, dz] = [x - at[0], z - at[1]];
  return [dx * cos - dz * sin, dx * sin + dz * cos];
}

function riseShare(t, steps) {
  if (steps === 0) return t;
  return (Math.min(steps - 1, Math.floor(t * steps)) + 1) / steps;
}

const smooth = (share) => { const t = Math.min(1, Math.max(0, share)); return t * t * (3 - 2 * t); };

// 圓丘（radius、high）與長坡（profile、taper）：見 docs/技術規範.md 第 9 節第 192 條「草坡」。
const domeHeight = ({ radius, high }, lx, lz) => (Math.hypot(lx, lz) >= radius ? null : high * smooth(1 - Math.hypot(lx, lz) / radius));

function bermHeight({ x: [x0, x1], profile, taper }, lx, lz) {
  const last = profile.length - 1;
  if (lx <= x0 || lx >= x1 || lz <= profile[0][0] || lz >= profile[last][0]) return null;
  const index = profile.findIndex(([z]) => z >= lz);
  const [[z0, low], [z1, high]] = [profile[index - 1], profile[index]];
  return (low + (high - low) * smooth((lz - z0) / (z1 - z0))) * smooth(Math.min(lx - x0, x1 - lx) / taper);
}

function padHeight(pad, x, z) {
  const [lx, lz] = localOf(pad, x, z);
  if (pad.radius) return domeHeight(pad, lx, lz);
  if (pad.profile) return bermHeight(pad, lx, lz);
  const { x: [x0, x1], z: [z0, z1] } = pad;
  if (lx < x0 || lx > x1 || lz < z0 || lz > z1) return null;
  const fromLow = pad.lowSide > 0 ? (z1 - lz) / (z1 - z0) : (lz - z0) / (z1 - z0);
  return pad.low + (pad.high - pad.low) * riseShare(fromLow, pad.steps);
}

export function padHeightAt(pads, x, z) {
  for (const pad of pads) {
    const height = padHeight(pad, x, z);
    if (height !== null) return height;
  }
  return null;
}
