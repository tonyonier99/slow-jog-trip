import { respecied } from "./treeSpecies.js";
import { CITY, CITY_LIGHTS, FURNITURE, OBSTACLES, PARKS, POLES } from "./cityConfig.js";
import { pondRingsOf } from "./pondConfig.js";
import { QUALITY } from "../quality.js";
import { FURNITURE_PLACING as PLACING } from "./furnitureConfig.js";
import { distanceToSegment, hash, insideRing, openRing, pointsAlong, segmentsOf } from "./planMath.js";
import { offsetPieces, profileOf } from "./roadProfile.js";

const QUARTER = Math.PI / 2;
const { seed: SEED, salt: SALT } = PLACING;
export const yawOf = ([dx, dz]) => Math.atan2(-dz, dx);

// 規則見 docs/技術規範.md 第 9 節第 91 條（CITY.lampSkip：這些路段改由場地自己的路燈，沒設定照舊）。
const lampSkipped = (road, [x, z]) => (CITY.lampSkip ?? []).some(({ name, rect }) => road.name === name && x > rect[0] && z > rect[1] && x < rect[2] && z < rect[3]);

function lampPlacements(plan, probe) {
  const placements = [];
  plan.roads.forEach((road, index) => {
    const profile = profileOf(road);
    if (!profile?.drivable || (CITY.lampClasses && !CITY.lampClasses.includes(road.class))) return;
    const side = index % 2 === 0 ? 1 : -1;
    const edge = profile.carriage / 2 + (profile.sidewalk ? FURNITURE.lampOffset : -FURNITURE.lampOffset);
    offsetPieces(road.line, side * edge, FURNITURE.lampSpacing).forEach((piece) => {
      const [x, z] = piece.a;
      if (lampSkipped(road, piece.a) || probe.inBuilding(x, z) || probe.inCarriageway(x, z, index) || probe.inWater(x, z)) return;
      placements.push({ x, z, yaw: yawOf(piece.dir) + side * QUARTER });
    });
  });
  return placements;
}

function glowPlacements(plan, probe) {
  const { kinds, spacing, height, share } = CITY_LIGHTS.glow;
  return plan.roads
    .filter((road) => kinds.includes(road.class))
    .flatMap((road) => pointsAlong(road.line, spacing))
    .filter(([x, z]) => !probe.inBuilding(x, z) && !probe.inWater(x, z))
    .map(([x, z]) => ({ x, z, y: height, share }));
}

// 見 docs/技術規範.md 第 9 節第 94 條：CITY.signalPosts 把某個號誌點換成指定的幾支（位置與朝向）；沒設定照舊。
const SIGNAL_MATCH = 1;
const postsAt = ([x, z]) => (CITY.signalPosts ?? []).find(({ point, added }) => !added && Math.hypot(point[0] - x, point[1] - z) < SIGNAL_MATCH)?.posts ?? null;

// 見 docs/技術規範.md 第 9 節第 160 條：signalPosts 標 added 的是圖資沒有號誌點、照照片補的柱子；沒設照舊。
const addedPosts = () => (CITY.signalPosts ?? []).filter(({ added }) => added).flatMap(({ posts }) => posts);

function signalPlacements(plan, probe) {
  const signals = plan.points.filter((point) => point.kind === "traffic_signals");
  const fixed = [...signals.flatMap(({ at }) => postsAt(at) ?? []), ...addedPosts()].map(({ at: [x, z], yaw }) => ({ x, z, yaw }));
  return [...fixed, ...signals
    .filter(({ at }) => !postsAt(at))
    .map(({ at: [x, z] }) => ({ x, z, road: probe.drivableRoadAt(x, z) }))
    .filter(({ road }) => road)
    .map(({ x, z, road }) => {
      const reach = road.carriage / 2 + FURNITURE.signalOffset;
      return { x: x - road.dir[1] * reach, z: z + road.dir[0] * reach, yaw: yawOf(road.dir) + QUARTER };
    })];
}

// 見 docs/技術規範.md 第 9 節第 74 條（CITY.openLawns）。
const OPEN = CITY.openLawns ?? null;
const isOpen = (area, ring) => Boolean(OPEN) && (OPEN.names.includes(area.name) || OPEN.spots.some(([x, z]) => insideRing(x, z, ring)));
const nearEdge = (ring, [x, z]) => segmentsOf([...ring, ring[0]]).some(([a, b]) => distanceToSegment(x, z, a, b) <= OPEN.edge);

const nearPond = ([x, z]) => Boolean(OPEN?.pond) && pondRingsOf(CITY.venue).some((ring) => segmentsOf([...ring, ring[0]]).some(([a, b]) => distanceToSegment(x, z, a, b) <= OPEN.pond.near));
const pondKit = (seed) => OPEN.pond.kits[Math.floor(hash(seed, OPEN.pond.salt) * OPEN.pond.kits.length)];
const edgeKitOf = (spot) => (nearPond(spot.at) ? pondKit(spot.seed) : OPEN.edgeKit);

function keptSpots(area, ring, spots, kind) {
  if (!isOpen(area, ring)) return spots;
  if (kind === "bush" || OPEN.bare.includes(area.name)) return [];
  return spots.filter(({ at }) => nearEdge(ring, at)).map((spot) => (OPEN.edgeKit ? { ...spot, kit: edgeKitOf(spot) } : spot));
}

function parkSpots(plan, spacing, salt, kinds = PARKS.kinds, kind = "tree") {
  return plan.areas
    .filter((area) => kinds.includes(area.kind))
    .flatMap((area, areaIndex) => {
      const ring = openRing(area.ring);
      const xs = ring.map(([x]) => x);
      const zs = ring.map(([, z]) => z);
      const spots = [];
      for (let x = Math.min(...xs); x <= Math.max(...xs); x += spacing) {
        for (let z = Math.min(...zs); z <= Math.max(...zs); z += spacing) {
          const seed = areaIndex * SEED.area + Math.round(x * SEED.snap) * SEED.column + Math.round(z * SEED.snap);
          const at = [x + (hash(seed, salt) - 0.5) * spacing, z + (hash(seed, salt + 1) - 0.5) * spacing];
          if (hash(seed, salt + 2) < PARKS.fill[area.kind] * (CITY.parkFill ?? 1) && insideRing(at[0], at[1], ring)) spots.push({ at, seed });
        }
      }
      return keptSpots(area, ring, spots, kind);
    });
}

const inPond = (x, z) => pondRingsOf(CITY.venue).some((ring) => insideRing(x, z, ring));

// 見 docs/技術規範.md 第 9 節第 78 條：CITY.extraAreas 裡標 bare 的範圍不種公園樹與灌木（沒設定的地點原樣）。
const BARE = (CITY.extraAreas ?? []).filter((area) => area.bare).map((area) => area.ring);
const inBare = (x, z) => BARE.some((ring) => insideRing(x, z, ring));

// 規則見 docs/技術規範.md 第 9 節第 91 條（CITY.treeSkip：踩在鋪面上的圖資樹不種，沒設定照舊）。
const treeSkipped = (x, z) => (CITY.treeSkip ?? []).some(({ at, radius }) => Math.hypot(at[0] - x, at[1] - z) < radius);

// 規則見 docs/技術規範.md 第 9 節第 129 條。
const THIN_SALT = 0.61;
const thinnedOut = (x, z) => (CITY.plantThin ?? []).some(({ ring, keep }) => insideRing(x, z, ring) && hash(Math.round(x * 10) + Math.round(z * 10) * 0.37, THIN_SALT) >= keep);

const clearGround = (probe) => ({ x, z }) => !probe.inBuilding(x, z) && !probe.onRoadSurface(x, z) && !probe.inWater(x, z) && !inPond(x, z) && !inBare(x, z) && !thinnedOut(x, z);

function bushPlacements(plan, probe) {
  const { least, spread } = PLACING.bushScale;
  const mapped = plan.points.filter((point) => point.kind === "shrub").map(({ at }, index) => ({ at, seed: SEED.mapped + index }));
  return [...parkSpots(plan, PARKS.bushSpacing, SALT.bushSpot, PARKS.bushKinds, "bush"), ...mapped]
    .map(({ at: [x, z], seed }) => ({ x, z, yaw: hash(seed, SALT.bushYaw) * Math.PI * 2, scale: least + hash(seed, SALT.bushScale) * spread, tint: FURNITURE.leafColors[Math.floor(hash(seed, SALT.bushTint) * FURNITURE.leafColors.length)] }))
    .filter(clearGround(probe));
}

// CITY.treeDims：範圍 [x0, z0, x1, z1] 內的樹葉色壓暗到 dim，沒設照舊（docs/技術規範.md 第 9 節第 175 條「第三輪：樹」）。
const regionDim = (x, z) => (CITY.treeDims ?? []).find(({ rect: [x0, z0, x1, z1] }) => x > x0 && x < x1 && z > z0 && z < z1)?.dim;
const shadeOf = (dim) => (dim ? { dim } : {});

// 見 docs/技術規範.md 第 9 節第 186 條「樓前的樹」：campusTrees 標 free 的樹是照照片指定位置，可以種在步道、車道圖層與 bare 草地上；沒標照舊濾掉。
// 見 docs/技術規範.md 第 9 節第 164 條「第三輪」：campusTrees 設 boxed 的樹種在擋人的花台裡，不做「在建物內」的排除；沒設照舊。
function treePlacements(plan, probe) {
  const [small, large] = FURNITURE.treeScale;
  const famous = CITY.featureTrees ?? [];
  const isFamous = ([x, z]) => famous.some(([fx, fz]) => Math.hypot(fx - x, fz - z) < FURNITURE.featureSnap);
  const mapped = plan.points.filter((point) => point.kind === "tree" && !isFamous(point.at)).map((point) => ({ at: point.at, scale: point.scale, ...(point.squash ? { squash: point.squash } : {}), look: point.kit ? { kit: point.kit, stake: Boolean(point.stake), pit: point.pit ?? null, face: point.face ?? 0 } : null }));
  const planted = parkSpots(plan, PARKS.treeSpacing, SALT.treeSpot).map((spot) => ({ at: spot.at, ...(spot.kit ? { look: kitLook(spot.kit) } : {}) })).filter(({ at: [x, z] }) => !probe.onRoadSurface(x, z));
  const listed = (CITY.campusTrees ?? []).map(({ at, kit, scale, pit = null, stake = false, squash, dim, leaf, free, boxed }) => ({ at, scale, ...(leaf ? { leaf } : {}), ...(free ? { free } : {}), ...(boxed ? { boxed } : {}), ...(squash ? { squash } : {}), ...(dim ? { dim } : {}), look: { ...kitLook(kit), pit, stake } }));
  return [...mapped, ...planted, ...listed]
    .map((spec, order) => ({ ...spec, index: seedOf(order) }))
    .map(({ at: [x, z], scale, squash, dim, leaf, look, free, boxed, index }) => ({ x, z, ...(leaf ? { leaf } : {}), ...(free ? { free } : {}), ...(boxed ? { boxed } : {}), scale: scale ?? small + hash(index, SALT.treeScale) * (large - small), ...(squash ? { squash } : {}), ...shadeOf(dim ?? regionDim(x, z)), yaw: hash(index, SALT.treeYaw) * Math.PI * 2, tint: FURNITURE.leafColors[Math.floor(hash(index, SALT.treeTint) * FURNITURE.leafColors.length)], ...(look ? { look } : {}) }))
    .map(respecied)
    .filter(({ x, z, free, boxed }) => (boxed || !probe.inBuilding(x, z)) && (free || (!probe.inCarriageway(x, z) && !inBare(x, z))) && !probe.inWater(x, z) && !inPond(x, z) && !treeSkipped(x, z) && !thinnedOut(x, z));
}

// 見 docs/技術規範.md 第 9 節第 199 條「樹的方向」：CITY.treeSeedShifts 從第 from 棵起把序號加上 add，圖資樹增減時後面每棵樹的大小與方向不變；沒設照舊。
const seedOf = (order) => (CITY.treeSeedShifts ?? []).reduce((sum, { from, add }) => (order >= from ? sum + add : sum), order);

const kitLook = (kit) => ({ kit, stake: false, pit: null, face: 0 });

const grandTreePlacements = () => (CITY.featureTrees ?? []).map(([x, z], index) => ({ x, z, yaw: hash(index, 15) * Math.PI * 2, tint: FURNITURE.grandLeaf }));

function vendingPlacements(plan, probe) {
  if (!FURNITURE.vendingCountries.includes(CITY.country)) return [];
  return plan.points
    .filter((point) => point.kind === "vending_machine")
    .map(({ at: [x, z] }, index) => ({ x, z, yaw: Math.floor(hash(index, 7) * 4) * QUARTER, tint: FURNITURE.vendingColors[index % FURNITURE.vendingColors.length] }))
    .filter(({ x, z }) => !probe.inCarriageway(x, z) && !probe.inBuilding(x, z));
}

function pillarPlacements(plan, probe) {
  return plan.roads
    .filter((road) => road.class === "elevated")
    .flatMap((road) => offsetPieces(road.line, 0, FURNITURE.pillarSpacing))
    .filter((piece) => !probe.inCarriageway(...piece.a) && !probe.inBuilding(...piece.a))
    .map((piece) => ({ x: piece.a[0], z: piece.a[1], yaw: yawOf(piece.dir) }));
}

function polesAlong(road, index, probe) {
  const profile = profileOf(road);
  if (!profile) return [];
  const side = CITY.poleSides?.[road.name] ?? (index % 2 === 0 ? -1 : 1);
  const edge = profile.carriage / 2 + (profile.sidewalk ? POLES.inset : (CITY.poleShoulder ?? -POLES.inset));
  return offsetPieces(road.line, side * edge, POLES.spacing)
    .map((piece) => ({ x: piece.a[0], z: piece.a[1], yaw: yawOf(piece.dir), transformer: hash(index * 17 + piece.order, 9) < POLES.transformerShare }))
    .filter(({ x, z }) => !probe.inBuilding(x, z) && !probe.inCarriageway(x, z, index) && !probe.inWater(x, z) && !poleFree(x, z))
    .filter(({ x, z }) => probe.offFootway(x, z, OBSTACLES.poles + CITY.bodyRadius + FURNITURE.footwayGap)[0] === x);
}

const poleFree = (x, z) => (CITY.poleFree ?? []).some(([x0, z0, x1, z1]) => x > x0 && x < x1 && z > z0 && z < z1);

// CITY.poleShoulder：沒有人行道的路，電桿立在車道邊線外這麼多公尺（山路的電桿在路肩上，不在白線上；見 docs/技術規範.md 第 9 節第 106 條）；沒設定照舊往路內縮 POLES.inset。
// CITY.poleRoads：只在這些路名立電桿；CITY.poleSides：指定某條路的電桿在哪一側（見 docs/技術規範.md 第 9 節第 103 條）；沒設定就照舊。
const poleRoad = (road) => POLES.classes.includes(road.class) && (!CITY.poleRoads || CITY.poleRoads.includes(road.name));

// CITY.poleLines：見 docs/技術規範.md 第 9 節第 222 條「電線桿」：這條路的電桿一根一根列（照片看得到位置），slots 是這一排多掛的電線；沒設定照舊。
function linePoles({ points, slots }) {
  return points.map(([x, z], index) => {
    const [from, to] = index > 0 ? [points[index - 1], points[index]] : [points[0], points[1]];
    return { x, z, yaw: yawOf([to[0] - from[0], to[1] - from[1]]), transformer: false, slots };
  });
}

function polePlacements(plan, probe) {
  if (!CITY.poles || (QUALITY.id === "low" && CITY.polesLow === false)) return { poles: [], wires: [] };
  const listed = CITY.poleLines ?? [];
  const auto = plan.roads.map((road, index) => (poleRoad(road) && !listed.some(({ road: name }) => name === road.name) ? polesAlong(road, index, probe) : []));
  const runs = [...auto, ...listed.map(linePoles)];
  const wires = runs.flatMap((run) => run.slice(1).map((pole, at) => [run[at], pole])).filter(([from, to]) => Math.hypot(to.x - from.x, to.z - from.z) <= POLES.maxSpan);
  return { poles: runs.flat(), wires };
}

// CITY.manholeShare：山上車道人孔蓋比市區稀，只留這個比例（見 docs/技術規範.md 第 9 節第 96 條）；沒設定全留。
const keepManhole = (key) => CITY.manholeShare === undefined || hash(key, 13) < CITY.manholeShare;
// CITY.manholeSkip：這些範圍（例如墊高的石板廣場）裡不放人孔蓋，免得被蓋住（見 docs/技術規範.md 第 9 節第 98 條）；沒設定照舊。
const manholeSkipped = (x, z) => (CITY.manholeSkip ?? []).some((ring) => insideRing(x, z, ring));

function manholePlacements(plan, probe) {
  return plan.roads.flatMap((road, index) => {
    const profile = profileOf(road);
    if (!profile?.drivable) return [];
    const side = index % 2 === 0 ? 1 : -1;
    return offsetPieces(road.line, side * profile.carriage * FURNITURE.manholeAt, FURNITURE.manholeSpacing)
      .filter((piece) => piece.order % 2 === index % 2 && keepManhole(index * 131 + piece.order))
      .map((piece) => ({ x: piece.mid[0], z: piece.mid[1], yaw: hash(index + piece.order, 12) * Math.PI }))
      .filter(({ x, z }) => !probe.inBuilding(x, z) && !probe.inWater(x, z) && !manholeSkipped(x, z));
  });
}

function offFootways(placements, radius, probe) {
  return placements
    .map((item) => {
      const clear = radius * (item.scale ?? 1) + CITY.bodyRadius + FURNITURE.footwayGap;
      const [x, z] = probe.offFootway(item.x, item.z, clear);
      const [againX, againZ] = probe.offFootway(x, z, clear);
      return againX === x && againZ === z ? { ...item, x, z } : null;
    })
    .filter((item) => item && !probe.inBuilding(item.x, item.z) && !probe.inCarriageway(item.x, item.z) && !probe.inWater(item.x, item.z));
}

// 見 docs/技術規範.md 第 9 節第 156 條「鏡頭避樹幹」：樹幹障礙物多標 trunk，給 CITY.cameraTrunks 的鏡頭避讓用；碰撞不變。
const TRUNK_KINDS = Object.freeze(["trees", "grandTrees"]);
const asObstacles = (placements, radius, kind) => placements.map(({ x, z, scale = 1, look }) => ({ x, z, radius: (CITY.trunkReach?.[look?.kit] ?? radius) * scale, ...(TRUNK_KINDS.includes(kind) ? { trunk: true } : {}) }));

function plantedTrees(plan, probe) {
  const trees = treePlacements(plan, probe);
  return [...offFootways(trees.filter(({ boxed }) => !boxed), OBSTACLES.trees, probe), ...trees.filter(({ boxed }) => boxed)];
}

export function placeFurniture(plan, probe) {
  const placed = {
    lamps: offFootways(CITY.streetLamps ? [...lampPlacements(plan, probe), ...(CITY.extraLamps ?? [])] : [], OBSTACLES.lamps, probe),
    signals: signalPlacements(plan, probe),
    trees: plantedTrees(plan, probe),
    grandTrees: grandTreePlacements(),
    vendings: offFootways(vendingPlacements(plan, probe), OBSTACLES.vendings, probe),
    bushes: bushPlacements(plan, probe),
    pillars: pillarPlacements(plan, probe),
  };
  const { poles, wires } = polePlacements(plan, probe);
  const solid = { ...placed, poles };
  const obstacles = Object.keys(solid).flatMap((kind) => asObstacles(solid[kind], OBSTACLES[kind], kind));
  const glows = CITY.streetLamps ? glowPlacements(plan, probe) : [];
  return { ...solid, wires, manholes: manholePlacements(plan, probe), glows, obstacles };
}
