const BEARING = (37.93 * Math.PI) / 180;
export const [SIN, COS] = [Math.sin(BEARING), Math.cos(BEARING)];
export const YAW_ALONG = BEARING;
export const ORIGIN = Object.freeze([-73, -57.9]);

const rounded = (value) => Math.round(value * 1000) / 1000;

export const spot = (a, o) => Object.freeze([rounded(ORIGIN[0] + a * SIN + o * COS), rounded(ORIGIN[1] - a * COS + o * SIN)]);

export function alongOf([x, z]) {
  const [dx, dz] = [x - ORIGIN[0], z - ORIGIN[1]];
  return [dx * SIN - dz * COS, dx * COS + dz * SIN];
}

export const slab = (a0, a1, o0, o1) => Object.freeze([spot(a0, o0), spot(a1, o0), spot(a1, o1), spot(a0, o1)]);

