// 規則見 docs/技術規範.md 第 9 節第 43 條。
import { CITY, FACADE } from "./cityConfig.js";
import { ROW_LOOK } from "./rowConfig.js";
import { ROOF_KINDS, ROOF_LOOKS, ROOF_PATTERN } from "./roofKindConfig.js";
import { hash, insideRing, ringArea } from "./planMath.js";

export const ROW = ROW_LOOK[CITY.venue] ?? null;
const ROOF_SPOTS = ROOF_KINDS[CITY.venue] ?? null;
const VARIANTS = 3;
export const ROW_CODE = Object.freeze({ flags: 4, variants: VARIANTS, units: 4 * VARIANTS });
export const UNIT_SALT = 5;
export const VARIANT_SALT = 2;

const clamp = (value, [low, high]) => Math.min(high, Math.max(low, value));

function unitWidthOf(building, longest) {
  const units = building.units ?? 1;
  const guess = units > 1 ? longest / units : ROW.unitTargets[building.use] ?? ROW.unitTarget;
  return clamp(guess, ROW.unitRange);
}

function unitsOn(edge, building, width, longest) {
  if (edge.length < longest * ROW.longShare) return 1;
  const split = ROW.splitUses.includes(building.use) || (building.units ?? 1) > 1;
  return split ? Math.min(ROW.maxUnits, Math.max(1, Math.round(edge.length / width))) : 1;
}

const outsideRow = (building) => Boolean((ROW.skipNamed && building.name) || (ROW.maxArea && building.area > ROW.maxArea));

export function withRowUnits(building, edges) {
  if (!ROW || !ROW.uses.includes(building.use) || (building.levels ?? 0) > ROW.maxLevels || outsideRow(building)) return edges;
  const longest = Math.max(...edges.map((edge) => edge.length));
  const width = unitWidthOf(building, longest);
  return edges.map((edge) => ({ ...edge, rowUnits: unitsOn(edge, building, width, longest) }));
}

export const rowVariant = (index) => index % VARIANTS;

export function rowWindowCode(flags, variant, units) {
  return flags + ROW_CODE.flags * variant + ROW_CODE.units * units;
}

export function rowBays(length, units) {
  if (!ROW || units < 2) return null;
  const perUnit = Math.max(1, Math.floor(length / units / FACADE.bay));
  const count = units * perUnit;
  return { count, width: length / count, perUnit };
}

export function rowOpening(opening, bay, bays, variant) {
  if (!bays?.perUnit) return opening;
  const pick = (Math.floor(bay / bays.perUnit) * UNIT_SALT + variant * VARIANT_SALT) % ROW.wide.length;
  return { ...opening, wide: Math.min(ROW.maxWide, opening.wide * ROW.wide[pick]), tall: Math.min(ROW.maxTall, opening.tall * ROW.tall[pick]) };
}

function kindName(ring, named) {
  if (named?.roof) return named.roof;
  if (!ROOF_SPOTS) return null;
  return Object.keys(ROOF_SPOTS).find((name) => ROOF_SPOTS[name].some(([x, z]) => insideRing(x, z, ring))) ?? null;
}

function pitchOf(look, ring, edges) {
  if (!look.pitch) return null;
  const longest = Math.max(...edges.map((edge) => edge.length));
  const depth = ringArea(ring) / longest;
  const { gable, inset, slope, rise, hip, overhang } = look.pitch;
  const extra = hip ? { hip, overhang } : {};
  return { gable, inset, rise: clamp((depth / 2) * slope, rise), ...extra };
}

export function roofKindOf(ring, edges, named, index) {
  const name = kindName(ring, named);
  if (!name) return null;
  const look = ROOF_LOOKS[name];
  const color = look.colors[Math.floor(hash(index, 47) * look.colors.length)];
  return { name, color, pattern: look.pattern ? ROOF_PATTERN[look.pattern].code : 0, gableTone: look.gableTone, pitch: pitchOf(look, ring, edges) };
}
