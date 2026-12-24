import { ACTIVE_CITY } from "./cityConfig.js";

const f = Object.freeze;
const BANDS = f({ meilun: f({ at: f([231.4, -157.2]), along: f([0.679, -0.734]), inward: f([-0.734, -0.679]), s: f([-362, 118]), o: f([-9.5, 6.5]) }) });

const number = (value) => value.toFixed(4);
const vec = ([x, z]) => `vec2(${number(x)}, ${number(z)})`;
const inside = ([low, high], value) => `step(${number(low)}, ${value}) * step(${value}, ${number(high)})`;

export function patchFree(at) {
  const band = BANDS[ACTIVE_CITY];
  if (!band) return "";
  const [s, o] = [band.along, band.inward].map((axis) => `dot(${at} - ${vec(band.at)}, ${vec(axis)})`);
  return ` * (1.0 - ${inside(band.s, s)} * ${inside(band.o, o)})`;
}
