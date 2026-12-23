// 規則見 docs/技術規範.md 第 9 節第 108 條（蒲葵）與第 213 條（掃描葉面的扇葉）。
import { hash } from "../city/planMath.js";
import { QUALITY } from "../quality.js";
import { CITY } from "../city/cityConfig.js";
import { FAN_PALM, FAN_SKIRT, FAN_ZONES } from "./palmConfig.js";
import { PALM_ATLAS } from "./palmLeafConfig.js";
import { bootInto, trunkInto, trunkRadius, trunkShares } from "./fanBark.js";
import { DOWN, GOLDEN, RAD, TAU, add, between, createSink, cross, mix, tube, unit } from "./palmShapes.js";

const levelOf = (level) => (QUALITY.id === "low" ? "low" : level);

// 規則見 docs/技術規範.md 第 9 節第 173 條：FAN_ZONES 框到的扇葉棕櫚改樹幹樣子；沒框到照舊。
export function fanZoneOf(base) {
  return (FAN_ZONES[CITY.venue] ?? []).find(({ clip: [x0, z0, x1, z1] }) => base[0] >= x0 && base[0] <= x1 && base[1] >= z0 && base[1] <= z1) ?? null;
}

export function trunkShape(base, seed, rings) {
  const { trunk: spec } = FAN_PALM;
  const zone = fanZoneOf(base);
  const height = between(spec.height, hash(seed, 1)) * (base[2] ?? 1);
  const lean = between(zone?.lean ?? spec.lean, hash(seed, 2));
  const heading = hash(seed, 3) * TAU;
  const bow = zone ? between(zone.bow, hash(seed, 8)) : 0;
  const sway = (share) => bow * Math.sin(share * Math.PI * 2);
  const axisAt = (share) => [base[0] + Math.cos(heading) * lean * share * share - Math.sin(heading) * sway(share), height * share, base[1] + Math.sin(heading) * lean * share * share + Math.cos(heading) * sway(share)];
  const profile = { ...spec, ...(zone?.radii ?? {}) };
  const shares = trunkShares(rings, profile.foot);
  return { axis: shares.map(axisAt), radii: shares.map(trunkRadius(profile)), shares, top: axisAt(1), topRadius: profile.top };
}

function trunk(sink, base, seed, { sides, rings }) {
  const shape = trunkShape(base, seed, rings);
  trunkInto(sink, { ...shape, kind: "fan", look: fanZoneOf(base)?.bark ?? FAN_PALM.bark, sides, seed });
  return bootInto(sink, shape.top, FAN_PALM.boot, shape.topRadius, { sides, seed });
}

function leafFrame(index, count, seed, spec) {
  const azimuth = index * GOLDEN + hash(seed, 4) * TAU;
  const share = index / Math.max(1, count - 1);
  const elevation = between(spec.elevationDeg, share) * RAD;
  const out = [Math.cos(azimuth), 0, Math.sin(azimuth)];
  const reach = unit([out[0] * Math.cos(elevation), Math.sin(elevation), out[2] * Math.cos(elevation)]);
  const level = unit(cross([0, 1, 0], out));
  const upright = unit(cross(reach, level));
  const roll = between(spec.rollDeg, hash(seed, 11)) * RAD;
  const side = add(add([0, 0, 0], level, Math.cos(roll)), upright, Math.sin(roll));
  return { reach, side, normal: unit(cross(reach, side)), share };
}

// 葉柄：從樹心彎出去的細桿；遠處與流暢版只剩兩面。
function petiole(sink, from, to, spec, tint, dry) {
  const { u, green, dry: brown } = PALM_ATLAS.stem;
  const v = dry ? brown : green;
  const middle = add(mix(from, to, 0.5), DOWN, -spec.petioleBow * Math.hypot(...add(to, from, -1)));
  const axis = spec.stalkRings > 1 ? [from, middle, to] : [from, to];
  tube(sink, axis, axis.map((_, ring) => (spec.petioleWidth / 2) * (1 - 0.45 * (ring / (axis.length - 1)))), { sides: spec.stalkSides, uvAt: (around, ring) => [between(u, around), between(v, ring / 2)], tintAt: () => tint });
}

// 裂片沿半徑往外走，越外圈越往下垂：每一圈的方向是「葉面方向」與「正下方」照 hang 混合。
function rayPoints(frame, centre, size, angle, spec, salt) {
  const ray = add(add([0, 0, 0], frame.reach, Math.cos(angle)), frame.side, Math.sin(angle));
  const pleat = spec.cup * Math.abs(Math.sin(angle));
  const outward = unit(add(ray, frame.normal, pleat));
  const loose = 1 + (hash(salt, 9) - 0.5) * spec.ragged;
  return spec.radii.reduce((done, radius, ring) => {
    const before = done.at(-1);
    const hang = Math.min(0.97, spec.hang[ring] * loose * (0.7 + 0.6 * frame.share));
    const way = unit(mix(outward, DOWN, hang));
    const facing = unit(add(mix(frame.normal, ray, hang * 0.8), [0, 1, 0], 0.35));
    return [...done, { point: add(before.point, way, size * (radius - before.radius)), radius, facing }];
  }, [{ point: centre, radius: 0, facing: frame.normal }]).slice(1);
}

function blade(sink, frame, centre, size, spec, tint, salt) {
  const { scale, spreadDeg } = PALM_ATLAS.fan;
  const [u, v] = PALM_ATLAS.fan[spec.dry ? "dry" : "green"];
  const flip = hash(salt, 10) < 0.5 ? -1 : 1;
  const lit = (radius) => tint.map((channel) => channel * between(spec.shade, radius));
  const hub = sink.vertex(centre, frame.normal, [u, v], lit(0));
  const rays = Array.from({ length: spec.sectors + 1 }, (_, sector) => {
    const angle = (sector / spec.sectors - 0.5) * spreadDeg * RAD;
    return rayPoints(frame, centre, size, angle * spec.close, spec, salt * 31 + sector).map(({ point, radius, facing }) => sink.vertex(point, facing, [u + flip * Math.sin(angle) * radius * scale, v + Math.cos(angle) * radius * scale], lit(radius)));
  });
  rays.slice(1).forEach((ray, sector) => {
    sink.tri(hub, rays[sector][0], ray[0]);
    ray.slice(1).forEach((outer, ring) => sink.quad(rays[sector][ring], rays[sector][ring + 1], outer, ray[ring]));
  });
}

function leaf(sink, top, index, seed, spec) {
  const frame = leafFrame(index, spec.leaves, seed + index, spec);
  const salt = seed * 97 + index * 13;
  const stalk = between(spec.petiole, hash(salt, 5));
  const size = between(spec.fan, hash(salt, 6));
  const centre = add(add(top, frame.reach, stalk), DOWN, stalk * 0.12);
  const light = (1 - spec.jitter / 2 + spec.jitter * hash(salt, 7));
  const tint = mix(spec.young, spec.old, frame.share * frame.share).map((channel) => channel * light);
  petiole(sink, add(top, DOWN, frame.share * spec.stack), centre, spec, tint, spec.dry);
  blade(sink, frame, centre, size, spec, tint, salt);
}

function skirt(sink, top, seed, spec) {
  const look = { ...FAN_PALM.skirt, ...(FAN_SKIRT[CITY.venue] ?? {}), ...spec.skirtLook };
  const leaves = Math.min(QUALITY.id === "low" ? look.lowLeaves : look.leaves, spec.skirtMost ?? Infinity);
  const hang = { ...spec, ...look, leaves, dry: true };
  const from = add(top, DOWN, look.drop);
  Array.from({ length: leaves }, (_, leafIndex) => leaf(sink, from, leafIndex, seed + leaves, hang));
}

// 見 docs/技術規範.md 第 9 節第 178 條「第二輪」：FAN_ZONES 設 crown 的那一塊換葉片大小、葉色與片數上限；第 171 條「第三輪：蒲葵」：zone.low 是流暢版的葉片與裙片上限。
function crownOf(base, level) {
  const zone = fanZoneOf(base);
  const low = QUALITY.id === "low" ? zone?.low : null;
  const spec = { ...FAN_PALM.crown, ...(zone?.crown ?? {}), ...FAN_PALM.levels[levelOf(level)] };
  return { ...spec, leaves: Math.min(spec.leaves, FAN_PALM.levels[levelOf(level)].most ?? Infinity, low?.leaves ?? Infinity), skirtMost: low?.skirt ?? zone?.skirt?.leaves, skirtLook: zone?.skirtLook };
}

export function fanPalmPieces(spots, level = "near") {
  const seeded = spots.map((base, index) => ({ base, seed: index + 1 }));
  const shown = level === "far" ? seeded.filter(({ base }) => !fanZoneOf(base)?.nearOnly) : seeded;
  return shown.map(({ base, seed }) => {
    const spec = crownOf(base, level);
    const [trunks, leaves] = [createSink(), createSink()];
    const top = trunk(trunks, base, seed, spec);
    Array.from({ length: spec.leaves }, (_, leafIndex) => leaf(leaves, top, leafIndex, seed, spec));
    skirt(leaves, top, seed, spec);
    return { root: [base[0], base[1]], trunks, leaves };
  });
}
