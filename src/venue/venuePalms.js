import * as THREE from "three";
import { hash } from "../city/planMath.js";
import { QUALITY } from "../quality.js";
import { CITY } from "../city/cityConfig.js";
import { FAN_BARK, FAN_PALM, FAN_SKIRT, FAN_ZONES } from "./palmConfig.js";

const TAU = 2 * Math.PI;
const GOLDEN = Math.PI * (3 - Math.sqrt(5));
const between = ([low, high], share) => low + (high - low) * share;
const add = (a, b, scale = 1) => [a[0] + b[0] * scale, a[1] + b[1] * scale, a[2] + b[2] * scale];
const unit = (v) => {
  const length = Math.hypot(...v) || 1;
  return v.map((value) => value / length);
};
const cross = (a, b) => [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]];
// 規則見 docs/技術規範.md 第 9 節第 108 條（FAN_SKIRT 的 far：遠處的扇葉棕櫚少畫幾片葉；沒設就照舊）。
const detail = (level) => {
  const crown = { ...FAN_PALM.crown, ...(FAN_SKIRT[CITY.venue]?.crown ?? {}) };
  if (QUALITY.id === "low") return { ...crown, ...FAN_PALM.low };
  return level === "far" ? { ...crown, ...FAN_PALM.far, ...(FAN_SKIRT[CITY.venue]?.far ?? {}) } : { ...crown, sides: FAN_PALM.trunk.sides };
};

function createSink() {
  const position = [];
  const color = [];
  const tri = (a, b, c, tint) => {
    position.push(...a, ...b, ...c);
    [a, b, c].forEach(() => color.push(tint.r, tint.g, tint.b));
  };
  return { position, color, tri, quad: (a, b, c, d, tint) => [tri(a, b, c, tint), tri(a, c, d, tint)] };
}

function tube(sink, axis, radii, sides, tintAt) {
  const rings = axis.map((centre, ring) => Array.from({ length: sides }, (_, side) => {
    const angle = (side / sides) * TAU;
    return [centre[0] + Math.cos(angle) * radii[ring], centre[1], centre[2] + Math.sin(angle) * radii[ring]];
  }));
  for (let ring = 0; ring < rings.length - 1; ring += 1) {
    for (let side = 0; side < sides; side += 1) {
      const next = (side + 1) % sides;
      sink.quad(rings[ring][side], rings[ring + 1][side], rings[ring + 1][next], rings[ring][next], tintAt(ring));
    }
  }
}

// 規則見 docs/技術規範.md 第 9 節第 173 條：FAN_ZONES 框到的扇葉棕櫚改樹幹樣子；沒框到照舊。
export function fanZoneOf(base) {
  return (FAN_ZONES[CITY.venue] ?? []).find(({ clip: [x0, z0, x1, z1] }) => base[0] >= x0 && base[0] <= x1 && base[1] >= z0 && base[1] <= z1) ?? null;
}

export function trunkShape(base, seed, rings = FAN_PALM.trunk.rings) {
  const { trunk: spec } = FAN_PALM;
  const zone = fanZoneOf(base);
  const height = between(spec.height, hash(seed, 1)) * (base[2] ?? 1);
  const lean = between(zone?.lean ?? spec.lean, hash(seed, 2));
  const heading = hash(seed, 3) * TAU;
  const bow = zone ? between(zone.bow, hash(seed, 8)) : 0;
  const sway = (share) => bow * Math.sin(share * Math.PI * 2);
  const axisAt = (share) => [base[0] + Math.cos(heading) * lean * share * share - Math.sin(heading) * sway(share), height * share, base[1] + Math.sin(heading) * lean * share * share + Math.cos(heading) * sway(share)];
  const shares = Array.from({ length: rings + 1 }, (_, ring) => ring / rings);
  const { base: thick, foot, mid, top } = { ...spec, ...(zone?.radii ?? {}) };
  const radius = (share) => (share < foot ? thick + (mid - thick) * (share / foot) : mid + (top - mid) * ((share - foot) / (1 - foot)));
  return { axis: shares.map(axisAt), radii: shares.map(radius), top: axisAt(1) };
}

// 見 docs/技術規範.md 第 9 節第 94 條：FAN_BARK 有列這個場地時樹幹另外用樹皮貼圖畫（fanBark.js），這裡只畫葉鞘與葉。
function trunk(sink, base, seed, sides) {
  const { trunk: spec, boot } = FAN_PALM;
  const { axis, radii, top } = trunkShape(base, seed, fanZoneOf(base)?.rings);
  const bark = new THREE.Color(spec.color);
  const scar = bark.clone().multiplyScalar(spec.scar);
  if (!FAN_BARK[CITY.venue]) tube(sink, axis, radii, sides, (ring) => (ring % 2 === 0 ? bark : scar));
  const bootTop = add(top, [0, boot.length, 0]);
  tube(sink, [top, bootTop], [fanZoneOf(base)?.radii?.top ?? spec.top, boot.radius], sides, () => new THREE.Color(boot.color));
  return bootTop;
}

function leafFrame(index, count, seed, spec) {
  const azimuth = index * GOLDEN + hash(seed, 4) * TAU;
  const share = index / Math.max(1, count - 1);
  const elevation = (between(spec.elevationDeg, share) * Math.PI) / 180;
  const out = [Math.cos(azimuth), 0, Math.sin(azimuth)];
  const reach = unit([out[0] * Math.cos(elevation), Math.sin(elevation), out[2] * Math.cos(elevation)]);
  const side = unit(cross([0, 1, 0], out));
  const normal = unit(cross(reach, side));
  return { reach, side, normal, share };
}

function fanPoint(frame, centre, size, angle, radius, lift, droop) {
  const ray = add(add([0, 0, 0], frame.reach, Math.cos(angle)), frame.side, Math.sin(angle));
  return add(add(add(centre, ray, size * radius), frame.normal, size * lift * radius), [0, -1, 0], size * droop * radius * radius);
}

function leaf(sink, top, index, seed, spec) {
  const frame = leafFrame(index, spec.leaves, seed + index, spec);
  const salt = seed * 97 + index * 13;
  const stalk = between(spec.petiole, hash(salt, 5));
  const size = between(spec.fan, hash(salt, 6));
  const centre = add(add(top, frame.reach, stalk), [0, -1, 0], stalk * 0.12);
  const tint = new THREE.Color(spec.young).lerp(new THREE.Color(spec.old), frame.share * frame.share).multiplyScalar(1 - spec.jitter / 2 + spec.jitter * hash(salt, 7));
  const valley = tint.clone().multiplyScalar(spec.valley);
  const stalkSide = add([0, 0, 0], frame.side, spec.petioleWidth / 2);
  sink.quad(add(top, stalkSide, -1), add(top, stalkSide), add(centre, stalkSide), add(centre, stalkSide, -1), valley);
  const spread = (spec.spreadDeg * Math.PI) / 180;
  const angles = Array.from({ length: spec.rays }, (_, ray) => -spread / 2 + (spread * ray) / (spec.rays - 1));
  const lift = (ray) => (ray % 2 === 0 ? spec.fold : -spec.fold);
  const at = (ray, radius, droop = spec.droop) => fanPoint(frame, centre, size, angles[ray], radius, lift(ray), droop);
  for (let ray = 0; ray < spec.rays - 1; ray += 1) {
    const shade = ray % 2 === 0 ? tint : valley;
    sink.tri(centre, at(ray, spec.inner), at(ray + 1, spec.inner), shade);
    sink.quad(at(ray, spec.inner), at(ray, spec.outer), at(ray + 1, spec.outer), at(ray + 1, spec.inner), shade);
    const tip = fanPoint(frame, centre, size, (angles[ray] + angles[ray + 1]) / 2, 1, 0, spec.droop + spec.tipDroop);
    sink.tri(at(ray, spec.outer), tip, at(ray + 1, spec.outer), shade);
  }
}

function skirt(sink, top, seed, spec) {
  const look = FAN_SKIRT[CITY.venue]?.skirt;
  if (!look) return;
  const leaves = QUALITY.id === "low" ? look.lowLeaves : (spec.skirtLeaves ?? look.leaves);
  const hang = { ...spec, ...look, leaves };
  const from = add(top, [0, -look.drop, 0]);
  Array.from({ length: leaves }, (_, leafIndex) => leaf(sink, from, leafIndex, seed + leaves, hang));
}

// 見 docs/技術規範.md 第 9 節第 178 條「第二輪」：FAN_ZONES 設 crown 的那一塊換葉片大小、葉色與片數上限，設 nearOnly 的遠處不畫；沒設照舊。
function zonedCrown(spec, base) {
  const crown = fanZoneOf(base)?.crown;
  return crown ? { ...spec, ...crown, leaves: Math.min(spec.leaves, crown.leaves) } : spec;
}

export function fanPalmPieces(spots, level = "near") {
  const plain = detail(level);
  const shown = level === "far" ? spots.filter((base) => !fanZoneOf(base)?.nearOnly) : spots;
  return shown.map((base, index) => {
    const spec = zonedCrown(plain, base);
    const sink = createSink();
    const seed = index + 1;
    const top = trunk(sink, base, seed, spec.sides);
    Array.from({ length: spec.leaves }, (_, leafIndex) => leaf(sink, top, leafIndex, seed, spec));
    skirt(sink, top, seed, spec);
    return { root: [base[0], base[1]], position: sink.position, color: sink.color };
  });
}

export const fanPalmMaterial = () => new THREE.MeshStandardMaterial({ vertexColors: true, roughness: FAN_PALM.roughness, side: THREE.DoubleSide });

export function buildPalms(spots) {
  const pieces = fanPalmPieces(spots);
  const group = new THREE.Group();
  if (spots.length === 0) return group;
  const geometry = new THREE.BufferGeometry();
  geometry.setAttribute("position", new THREE.Float32BufferAttribute(pieces.flatMap((piece) => piece.position), 3));
  geometry.setAttribute("color", new THREE.Float32BufferAttribute(pieces.flatMap((piece) => piece.color), 3));
  geometry.computeVertexNormals();
  const mesh = new THREE.Mesh(geometry, fanPalmMaterial());
  mesh.castShadow = true;
  mesh.receiveShadow = true;
  group.add(mesh);
  return group;
}
