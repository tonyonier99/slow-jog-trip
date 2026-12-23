import { RUBBER_LOOK } from "./groundLookConfig.js";

const BYTE = 255;
const toLinear = (value) => (value <= 0.04045 ? value / 12.92 : ((value + 0.055) / 1.055) ** 2.4);
const toSrgb = (value) => (value <= 0.0031308 ? value * 12.92 : 1.055 * value ** (1 / 2.4) - 0.055);
const channels = (hex) => [(hex >> 16) & BYTE, (hex >> 8) & BYTE, hex & BYTE].map((value) => value / BYTE);

export function rubberShadeOf(venueId, surfaceName) {
  const look = RUBBER_LOOK.venues[venueId];
  return look && look.surfaces.includes(surfaceName) ? look.shade : RUBBER_LOOK.shade;
}

export function rubberTone(hex, shade) {
  const [r, g, b] = channels(hex).map((value, index) => Math.round(Math.min(1, toSrgb(toLinear(value) * shade[index])) * BYTE));
  return (r << 16) | (g << 8) | b;
}

export function rubberDetailOf(venueId, surfaceName) {
  const look = RUBBER_LOOK.venues[venueId];
  return look?.detail !== undefined && look.surfaces.includes(surfaceName) ? look.detail : RUBBER_LOOK.detail;
}

export function rubberAgingOf(venueId, surfaceName) {
  const look = RUBBER_LOOK.venues[venueId];
  return look && look.surfaces.includes(surfaceName) ? look.aging ?? null : null;
}

export function rubberDustOf(venueId, surfaceName) {
  const look = RUBBER_LOOK.venues[venueId];
  return look && look.surfaces.includes(surfaceName) ? look.dust : RUBBER_LOOK.dust.depth;
}
