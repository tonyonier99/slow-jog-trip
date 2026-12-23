// 規則見 docs/技術規範.md 第 9 節第 68 條（成排停放的機車）。
import { ACTIVE_CITY, CITY } from "./cityConfig.js";
import { hash } from "./planMath.js";
import { profileOf } from "./roadProfile.js";
import { SCOOTER_ROWS as R } from "./scooterRowConfig.js";
import { QUALITY } from "../quality.js";

const NOTHING = Object.freeze({ scooters: Object.freeze([]), obstacles: Object.freeze([]) });
const yawOf = ([dx, dz]) => Math.atan2(-dz, dx);
const inArea = ({ x, z }, [px, pz]) => px >= x[0] && px <= x[1] && pz >= z[0] && pz <= z[1];
const keyOf = (x, z) => `${Math.floor(x / R.cell)},${Math.floor(z / R.cell)}`;

function cellGrid(items, spanOf) {
  const cells = new Map();
  items.forEach((item) => {
    const [x0, z0, x1, z1] = spanOf(item);
    for (let cx = Math.floor(x0 / R.cell); cx <= Math.floor(x1 / R.cell); cx += 1) {
      for (let cz = Math.floor(z0 / R.cell); cz <= Math.floor(z1 / R.cell); cz += 1) cells.set(`${cx},${cz}`, [...(cells.get(`${cx},${cz}`) ?? []), item]);
    }
  });
  return (x, z) => cells.get(keyOf(x, z)) ?? [];
}

function segmentGap(x, z, a, b) {
  const [dx, dz] = [b[0] - a[0], b[1] - a[1]];
  const length = dx * dx + dz * dz || 1;
  const t = Math.max(0, Math.min(1, ((x - a[0]) * dx + (z - a[1]) * dz) / length));
  return Math.hypot(x - a[0] - dx * t, z - a[1] - dz * t);
}

function sidewalkCentres(roads) {
  const reach = R.radius + CITY.bodyRadius;
  const pieces = roads.flatMap((road) => {
    const profile = profileOf(road);
    if (!profile?.drivable || !(profile.sidewalk > 0)) return [];
    const centre = profile.carriage / 2 + profile.sidewalk / 2;
    return road.line.slice(1).map((b, index) => ({ a: road.line[index], b, centre }));
  });
  const near = cellGrid(pieces, ({ a, b, centre }) => [Math.min(a[0], b[0]) - centre - reach, Math.min(a[1], b[1]) - centre - reach, Math.max(a[0], b[0]) + centre + reach, Math.max(a[1], b[1]) + centre + reach]);
  return (x, z) => near(x, z).some(({ a, b, centre }) => Math.abs(segmentGap(x, z, a, b) - centre) < reach);
}

export const scooterEnds = ({ x, z, yaw = 0 }) => [-1, 1].map((end) => ({ x: x + Math.cos(yaw) * end * R.ends, z: z - Math.sin(yaw) * end * R.ends, radius: R.radius }));

export const parkedTwoWheelers = (clutter) => R.twoWheelers.flatMap((kind) => clutter.byKind[kind] ?? []).flatMap(scooterEnds);

function doorFree(edge, s) {
  const units = Math.max(1, Math.round(edge.length / R.door.unitWidth));
  const width = edge.length / units;
  const t = (s % width) / width;
  const margin = R.door.margin / width;
  return t < R.door.from - margin || t > R.door.to + margin;
}

function slotsOf(length, seed, pitch = R.pitch) {
  const slots = [];
  for (let s = R.margin, step = 0; s <= length - R.margin; step += 1) {
    slots.push({ s, salt: seed * 97 + step });
    s += pitch * (1 + (hash(seed * 97 + step, R.salt + 1) - 0.5) * 2 * R.pitchJitter);
  }
  return slots;
}

function clusterOf(slots, seed, most) {
  if (!most || slots.length <= 1) return slots;
  const count = Math.min(slots.length, 1 + Math.floor(hash(seed, R.salt + 9) * most));
  const start = Math.floor(hash(seed, R.salt + 10) * (slots.length - count + 1));
  return slots.slice(start, start + count);
}

function rowOnEdge(building, edge, edgeIndex, zone) {
  const seed = building.index * 41 + edgeIndex;
  const share = edge.shop ? zone.fronts : zone.homes;
  if (edge.length < R.minEdge || hash(seed, R.salt) >= share) return [];
  if (QUALITY.id === "low" && hash(seed, R.salt + 2) >= R.low) return [];
  const along = [(edge.b[0] - edge.a[0]) / edge.length, (edge.b[1] - edge.a[1]) / edge.length];
  const heading = hash(seed, R.salt + 3) < 0.5 ? edge.normal : [-edge.normal[0], -edge.normal[1]];
  const open = slotsOf(edge.length, seed).filter(({ s, salt }) => hash(salt, R.salt + 4) >= R.gap && (edge.shop || doorFree(edge, s)));
  return clusterOf(open, seed, zone.most)
    .map(({ s, salt }) => {
      const skew = hash(salt, R.salt + 5) < R.skew ? (hash(salt, R.salt + 6) < 0.5 ? -1 : 1) * R.skewTurn : 0;
      const yaw = yawOf(heading) + (hash(salt, R.salt + 7) - 0.5) * 2 * R.wobble + skew;
      const at = (out) => ({ x: edge.a[0] + along[0] * s + edge.normal[0] * (out + (zone.shift ?? 0)), z: edge.a[1] + along[1] * s + edge.normal[1] * (out + (zone.shift ?? 0)) });
      const turn = hash(seed, R.salt + 8) < 0.5 ? -1 : 1;
      return [{ kind: "scooter", ...at(R.out), yaw }, { kind: "scooter", ...at(R.angled.out), yaw: yaw + R.angled.turn * turn }, { kind: "scooter", ...at(R.parallel.out), yaw: yaw + R.parallel.turn * turn }];
    });
}

function placeable(probe, onSidewalkCentre, taken, keepClear) {
  const clear = (point) => {
    const { x, z, radius } = point;
    if (probe.inBuilding(x, z) || probe.inCarriageway(x, z) || probe.inWater(x, z)) return false;
    if (probe.centreGap(x, z) < radius + CITY.bodyRadius || probe.offFootway(x, z, radius + CITY.bodyRadius)[0] !== x || onSidewalkCentre(x, z)) return false;
    if (keepClear.some((spot) => Math.hypot(spot.x - x, spot.z - z) < spot.r)) return false;
    return taken(x, z).every((other) => Math.hypot(other.x - x, other.z - z) >= other.radius + radius + R.spacing);
  };
  return (scooter) => scooterEnds(scooter).every(clear);
}

// 見 docs/技術規範.md 第 9 節第 168 條「西安街」：site.lines 指定一條線，沿線每 R.pitch 停一台（車身轉 turn），沒設照舊；第 202 條：tight 時同一排的車可以貼著停（間距只看 R.pitch），沒設照舊；第 194 條「東側路口」：model 指定整排同一種車型，沒設照舊；第 206 條「機車」：pitch 指定這一排的車距、fineEvery 是每幾台才有一台用最細的模型（0 是整排都不用）、coarse 是其他車粗幾級，沒設照舊。
function lineCandidates(lines) {
  return lines.flatMap(({ line, turn, model, tight, pitch, fineEvery, coarse = 1 }, lineIndex) =>
    line.slice(1).flatMap((to, index) => {
      const from = line[index];
      const length = Math.hypot(to[0] - from[0], to[1] - from[1]);
      const along = [(to[0] - from[0]) / length, (to[1] - from[1]) / length];
      return slotsOf(length, lineIndex * 31 + index, pitch).map(({ s, salt }, step) => ({
        kind: "scooter",
        x: from[0] + along[0] * s,
        z: from[1] + along[1] * s,
        yaw: yawOf(along) + turn + (hash(salt, R.salt + 7) - 0.5) * 2 * R.wobble,
        ...(model ? { model } : {}),
        ...(tight ? { tight } : {}),
        ...(fineEvery === undefined || (fineEvery > 0 && step % fineEvery === 0) ? {} : { coarse }),
      }));
    }),
  );
}

export function planScooterRows(buildings, roads, probe, obstacles) {
  const site = R.sites[ACTIVE_CITY];
  if (!site) return NOTHING;
  const reach = R.radius * 2 + R.spacing;
  const grid = cellGrid(obstacles, ({ x, z, radius }) => [x - radius - reach, z - radius - reach, x + radius + reach, z + radius + reach]);
  const accepted = [];
  const taken = (x, z) => [...grid(x, z), ...accepted.filter((other) => Math.abs(other.x - x) < reach + other.radius && Math.abs(other.z - z) < reach + other.radius)];
  const fits = placeable(probe, sidewalkCentres(roads), taken, site.keepClear);
  const candidates = buildings.flatMap((building) => building.edges.flatMap((edge, edgeIndex) => {
    const zone = edge.faces ? site.zones.find((item) => inArea(item.area, edge.mid)) : null;
    return zone ? rowOnEdge(building, edge, edgeIndex, zone) : [];
  }));
  const scooters = [];
  const lineFits = (scooter) => scooterEnds(scooter).every(({ x, z, radius }) => !probe.inBuilding(x, z) && (scooter.tight ? grid : taken)(x, z).every((other) => Math.hypot(other.x - x, other.z - z) >= other.radius + radius + R.spacing));
  lineCandidates(site.lines ?? []).forEach((scooter) => {
    if (!lineFits(scooter)) return;
    scooters.push(scooter);
    accepted.push(...scooterEnds(scooter));
  });
  candidates.forEach((choices) => {
    const scooter = choices.find(fits);
    if (!scooter) return;
    scooters.push(scooter);
    accepted.push(...scooterEnds(scooter));
  });
  return { scooters, obstacles: scooters.flatMap(scooterEnds) };
}

export function withScooterRows(clutter, rows) {
  if (rows.scooters.length === 0) return clutter;
  const byKind = { ...clutter.byKind, scooter: [...(clutter.byKind.scooter ?? []), ...rows.scooters] };
  return { byKind, obstacles: [...clutter.obstacles, ...rows.obstacles] };
}
