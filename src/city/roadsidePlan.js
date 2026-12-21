// 規則見 docs/技術規範.md 第 9 節第 59 條。
import { ACTIVE_CITY } from "./cityConfig.js";
import { hash } from "./planMath.js";
import { profileOf } from "./roadProfile.js";
import { ROADSIDE } from "./roadsideConfig.js";
import { QUALITY } from "../quality.js";

const NOTHING = Object.freeze({ mirrors: Object.freeze([]), boxes: Object.freeze([]), scooters: Object.freeze([]), obstacles: Object.freeze([]) });

const inArea = ({ x, z }, [px, pz]) => px >= x[0] && px <= x[1] && pz >= z[0] && pz <= z[1];
const yawAlong = ([dx, dz]) => Math.atan2(-dz, dx);

function pickedRoads(plan, site) {
  return plan.roads.filter((road) => site.classes.includes(road.class) && !road.deck && road.line.some((point) => inArea(site.area, point)) && (!site.names || site.names.some((name) => road.name?.startsWith(name))));
}

function closestOn(road, [x, z]) {
  return road.line.slice(1).reduce((best, b, index) => {
    const a = road.line[index];
    const [dx, dz] = [b[0] - a[0], b[1] - a[1]];
    const length = Math.hypot(dx, dz) || 1;
    const t = Math.max(0, Math.min(length, ((x - a[0]) * dx + (z - a[1]) * dz) / length));
    const at = [a[0] + (dx / length) * t, a[1] + (dz / length) * t];
    const gap = Math.hypot(x - at[0], z - at[1]);
    return gap < best.gap ? { gap, at, dir: [dx / length, dz / length] } : best;
  }, { gap: Infinity, at: null, dir: null });
}

function mirrorsOf(roads, all, probe, site) {
  return roads.flatMap((road, roadIndex) =>
    [[road.line[0], road.line[1]], [road.line.at(-1), road.line.at(-2)]].flatMap(([end, inner], endIndex) => {
      const major = all.filter((other) => other !== road).map((other) => ({ other, hit: closestOn(other, end) })).find(({ hit }) => hit.gap < ROADSIDE.touch);
      if (!major || hash(roadIndex * 2 + endIndex, ROADSIDE.salt) > site.mirrors) return [];
      const profile = profileOf(major.other);
      if (!profile) return [];
      const length = Math.hypot(end[0] - inner[0], end[1] - inner[1]) || 1;
      const into = [(end[0] - inner[0]) / length, (end[1] - inner[1]) / length];
      const reach = profile.carriage / 2 + ROADSIDE.mirror.across;
      const at = [major.hit.at[0] + into[0] * reach, major.hit.at[1] + into[1] * reach];
      const behind = [at[0] + into[0] * ROADSIDE.mirror.homeReach, at[1] + into[1] * ROADSIDE.mirror.homeReach];
      if (probe.inBuilding(at[0], at[1]) || probe.inCarriageway(at[0], at[1]) || probe.inWater(at[0], at[1]) || !probe.inBuilding(behind[0], behind[1])) return [];
      return [{ x: at[0], z: at[1], yaw: yawAlong([-into[1], into[0]]) }];
    }),
  );
}

function alongRoad(road, every, salt) {
  return road.line.slice(1).flatMap((b, index) => {
    const a = road.line[index];
    const length = Math.hypot(b[0] - a[0], b[1] - a[1]);
    const dir = [(b[0] - a[0]) / (length || 1), (b[1] - a[1]) / (length || 1)];
    return Array.from({ length: Math.floor(length / every) }, (_, step) => {
      const t = (step + 0.5) * every;
      return { at: [a[0] + dir[0] * t, a[1] + dir[1] * t], dir, seed: salt + index * 101 + step };
    });
  });
}

function besideRoad(road, spot, out, seed) {
  const profile = profileOf(road);
  const side = hash(seed, ROADSIDE.salt + 1) < 0.5 ? -1 : 1;
  const offset = (profile?.carriage ?? 0) / 2 + out;
  return [spot.at[0] - spot.dir[1] * offset * side, spot.at[1] + spot.dir[0] * offset * side, side];
}

// 見 docs/技術規範.md 第 9 節第 155 條「停車格裡的電箱」：site.boxSkip（[x0, x1, z0, z1] 清單）範圍內不放電箱；沒設照舊。
const boxSkipped = (site, x, z) => (site.boxSkip ?? []).some(([x0, x1, z0, z1]) => x >= x0 && x <= x1 && z >= z0 && z <= z1);

function boxesOf(roads, probe, site) {
  return roads.flatMap((road, roadIndex) =>
    alongRoad(road, ROADSIDE.box.every, roadIndex * 977).flatMap((spot) => {
      if (hash(spot.seed, ROADSIDE.salt + 2) > site.boxes) return [];
      const [x, z, side] = besideRoad(road, spot, ROADSIDE.box.out + ROADSIDE.box.radius, spot.seed);
      if (probe.inBuilding(x, z) || probe.inCarriageway(x, z) || probe.inWater(x, z) || !inArea(site.area, [x, z]) || boxSkipped(site, x, z)) return [];
      return [{ x, z, yaw: yawAlong(spot.dir) + (side > 0 ? Math.PI : 0) }];
    }),
  );
}

function scootersOf(roads, probe, site) {
  const { every, out, homeReach, jitter, colors } = ROADSIDE.scooter;
  return roads.flatMap((road, roadIndex) =>
    alongRoad(road, every, roadIndex * 613 + 7).flatMap((spot) => {
      if (hash(spot.seed, ROADSIDE.salt + 3) > site.scooters) return [];
      const [x, z, side] = besideRoad(road, spot, out, spot.seed + 5);
      const home = [x - spot.dir[1] * homeReach * side, z + spot.dir[0] * homeReach * side];
      if (!probe.inBuilding(home[0], home[1]) || probe.inBuilding(x, z) || probe.inCarriageway(x, z) || probe.inWater(x, z) || !inArea(site.scooterArea ?? site.area, [x, z])) return [];
      const tint = colors[Math.floor(hash(spot.seed, ROADSIDE.salt + 4) * colors.length)];
      return [{ kind: "scooter", x, z, yaw: yawAlong(spot.dir) + Math.PI / 2 + (hash(spot.seed, ROADSIDE.salt + 5) - 0.5) * jitter, tint }];
    }),
  );
}

export function planRoadside(plan, probe) {
  const site = ROADSIDE.sites[ACTIVE_CITY];
  if (!site) return NOTHING;
  const roads = pickedRoads(plan, site);
  const drivable = plan.roads.filter((road) => profileOf(road)?.drivable);
  const mirrors = QUALITY.id === "high" ? mirrorsOf(roads, drivable, probe, site) : [];
  const boxes = QUALITY.id === "high" ? boxesOf(roads, probe, site) : [];
  const scooters = scootersOf(roads, probe, site);
  const stop = (radius) => ({ x, z }) => ({ x, z, radius });
  return { mirrors, boxes, scooters, obstacles: [...mirrors.map(stop(ROADSIDE.mirror.radius)), ...boxes.map(stop(ROADSIDE.box.radius))] };
}

export function withRoadsideScooters(clutter, scooters) {
  if (scooters.length === 0) return clutter;
  const byKind = { ...clutter.byKind, scooter: [...(clutter.byKind.scooter ?? []), ...scooters] };
  return { byKind, obstacles: [...clutter.obstacles, ...scooters.map(({ x, z }) => ({ x, z, radius: ROADSIDE.scooter.radius }))] };
}
