import { describeBuildings } from "./buildingGeometry.js";
import { calmStreets, withPavedStreets } from "./calmStreets.js";
import { createCityCollision, createLiveObstacles, withObstacles, withSolids } from "./cityCollision.js";
import { splitCanopies } from "./canopies.js";
import { ACTIVE_CITY, CITY } from "./cityConfig.js";
import { withPlanMoves } from "./planWarp.js";
import { withRoadWidths } from "./roadWidths.js";
import { placeClutter } from "./clutterPlacement.js";
import { placeFurniture } from "./furniturePlacement.js";
import { withInfill } from "./infill.js";
import { LANDMARKS } from "./landmarkConfig.js";
import { pickLandmarks } from "./landmarkPick.js";
import { placeCars } from "./parkedCars.js";
import { insideRing, ringCenter } from "./planMath.js";
import { insideAny } from "./spatialIndex.js";
import { withAdditions } from "./planAdditions.js";
import { surveyWaterside } from "./waterside.js";
import { withPondWater } from "./pondWater.js";
import { withCampusLawns } from "./campusLawns.js";
import { courtBlockers } from "../venue/courtDetail.js";
import { benchBlockers } from "../venue/lotDetail.js";
import { lotParkingBlockers } from "../venue/lotCars.js";
import { poolBlockers } from "../venue/poolDetail.js";
import { layoutOf, surroundSolids, wallStops } from "../venue/venueLayout.js";
import { perimeterOf, withPerimeterTrees } from "../venue/perimeterPlace.js";
import { edgeOf, withEdgeAreas, withEdgeGreens, withEdgeTrees } from "../venue/edgePlace.js";
import { gateObstacles, gateSolids, withoutHidden } from "../venue/campusGatePlan.js";
import { stairHouseStops } from "../venue/schoolCloseUp.js";
import { nearTownTrees, townBlocks } from "../venue/vistaTownPlan.js";
import { roadsBeyond } from "../venue/roadReach.js";
import { huilanStops } from "./huilanPlan.js";
import { planRoadside, withRoadsideScooters } from "./roadsidePlan.js";
import { parkedTwoWheelers, planScooterRows, withScooterRows } from "./scooterRows.js";
import { marketEdges, shedObstacles, stallObstacles, stallSpots, withoutMarketSheds } from "./nightMarketPlan.js";

// 見 docs/技術規範.md 第 9 節第 90、93 條（CITY.levelsByName：指定名稱的建築層數；CITY.storeysByName：這些棟自己的樓高；沒設定的地點原樣）。
// 第 128 條：CITY.storeysFor 可以讓個別幾棟用自己的樓高（例：一樓特別高），沒列的照 storeysByName。
const storeysOf = (name, storeys) => CITY.storeysFor?.[name] ?? storeys;
const named = (table, storeys) => (building) => (Object.hasOwn(table, building.name ?? "") ? { ...building, levels: table[building.name], ...(storeysOf(building.name, storeys) ? { storeys: storeysOf(building.name, storeys) } : {}) } : building);
const withLevelsByName = (plan, table, storeys) => (table ? { ...plan, buildings: plan.buildings.map(named(table, storeys)) } : plan);

function withCover(probe, rings) {
  const covered = insideAny(rings, CITY.collisionCell, insideRing);
  return Object.freeze({ ...probe, inBuilding: (x, z) => probe.inBuilding(x, z) || covered(x, z) });
}

const MADE_UP = Object.freeze(["infill", "skyline"]);

function withoutAbsent(plan, spots, lots) {
  if (spots.length + lots.length === 0) return plan;
  const onLot = ({ use, ring }) => MADE_UP.includes(use) && lots.some((lot) => insideRing(...ringCenter(ring), lot));
  const absent = (building) => spots.some(([x, z]) => insideRing(x, z, building.ring)) || onLot(building);
  return { ...plan, buildings: plan.buildings.map((building, order) => ({ ...building, order: building.order ?? order })).filter((building) => !absent(building)) };
}

// 見 docs/技術規範.md 第 9 節第 78 條（CITY.extraAreas，沒設定的地點原樣）。
const withExtraAreas = (plan) => (CITY.extraAreas ? { ...plan, areas: [...plan.areas, ...CITY.extraAreas] } : plan);

// 見 docs/技術規範.md 第 9 節第 124 條（CITY.areaEdits：區域外框裡離 at 很近的那個頂點換成 with 這幾點；沒設定的地點原樣）。
const editedRing = (ring, edits) => ring.flatMap((point) => edits.find(({ at }) => near(point, at))?.with ?? [point]);
const withAreaEdits = (plan) => (CITY.areaEdits ? { ...plan, areas: plan.areas.map((area) => ({ ...area, ring: editedRing(area.ring, CITY.areaEdits) })) } : plan);

// 見 docs/技術規範.md 第 9 節第 198 條「球場配置」（CITY.courtEdits：外框中心離 at 很近的球場換外框或拿掉；沒設定的地點原樣）。
function editedCourt(court, { items, within }) {
  const [x, z] = boundsCenter(court.ring);
  const edit = items.find(({ at }) => Math.hypot(at[0] - x, at[1] - z) < within);
  if (!edit) return [court];
  return edit.ring ? [{ ...court, ...(edit.sport ? { sport: edit.sport } : {}), ring: [...edit.ring, edit.ring[0]] }] : [];
}
const middle = (values) => (Math.min(...values) + Math.max(...values)) / 2;
const boundsCenter = (ring) => [middle(ring.map(([x]) => x)), middle(ring.map(([, z]) => z))];
const withCourtEdits = (plan) => (CITY.courtEdits ? { ...plan, courts: plan.courts.flatMap((court) => editedCourt(court, CITY.courtEdits)) } : plan);

const near = (point, at) => Math.hypot(point[0] - at[0], point[1] - at[1]) < 0.5;
// 見 docs/技術規範.md 第 9 節第 81、163 條；第 169 條「小地圖」：搬到 roadWidths.js 跟小地圖工具共用。
const withCityRoadWidths = (plan) => withRoadWidths(plan, CITY.roadWidths);

// 見 docs/技術規範.md 第 9 節第 121 條「鋪面缺口」（CITY.extraRoads：整群搬動之後補的短步道，不跟著搬；沒設定的地點原樣）。
const withExtraRoads = (plan) => (CITY.extraRoads ? { ...plan, roads: [...plan.roads, ...CITY.extraRoads] } : plan);
// 見 docs/技術規範.md 第 9 節第 215 條「第二輪」（CITY.extraPoints、CITY.roadReach；沒設定的地點原樣）。
const withExtraPoints = (plan) => (CITY.extraPoints ? { ...plan, points: [...plan.points, ...CITY.extraPoints] } : plan);
const withRoadReach = (plan) => (CITY.roadReach ? { ...plan, roads: [...plan.roads, ...roadsBeyond(plan, CITY.roadReach)] } : plan);

// 見第 215 條「第二輪」：走得到的範圍附近，遠景的樹改種一般行道樹。
const withTownTrees = (shown, plan) => {
  const trees = nearTownTrees(CITY.venue, plan, CITY.walkBeyond ?? []);
  return trees.length > 0 ? { ...shown, points: [...shown.points, ...trees] } : shown;
};

const withoutGhosts = (plan) => (plan.roads.some((road) => road.ghost) ? { ...plan, roads: plan.roads.filter((road) => !road.ghost) } : plan);

export function prepareCity(source) {
  const measured = withEdgeAreas(withCampusLawns(withPondWater(withExtraAreas(withCourtEdits(withAreaEdits(withExtraPoints(withRoadReach(withExtraRoads(withPlanMoves(withCityRoadWidths(source), CITY.planMoves))))))))), CITY.venue);
  const surveyed = withLevelsByName(withAdditions(measured, [...(CITY.additions ?? []), ...(CITY.backdrops ?? [])]), CITY.levelsByName, CITY.storeysByName);
  const landmarks = pickLandmarks(surveyed, LANDMARKS[ACTIVE_CITY]);
  const { kept, canopies } = splitCanopies(landmarks.rest, surveyed.roads);
  const standing = { ...surveyed, buildings: [...kept, ...landmarks.solid] };
  const filled = CITY.infill ? withInfill(standing, createCityCollision(standing).probe, CITY.infillOnly ?? null) : standing;
  const paved = withPavedStreets(filled, landmarks.solid);
  const [absent, lots] = [CITY.absent ?? [], CITY.emptyLots ?? []];
  const { plan: blocking, sheds } = withoutMarketSheds(withoutHidden(withoutAbsent(paved, absent, lots), CITY.venue));
  const { plan } = withoutMarketSheds(withoutHidden(withoutAbsent({ ...paved, buildings: paved.buildings.filter((building) => !landmarks.solid.includes(building)) }, absent, lots), CITY.venue));
  const waterside = surveyWaterside(blocking);
  const venue = CITY.venue ? layoutOf(CITY.venue) : null;
  const perimeter = venue ? perimeterOf(CITY.venue, venue, blocking) : null;
  const edge = venue ? edgeOf(CITY.venue, venue, blocking, perimeter.gates) : null;
  const base = withSolids(createCityCollision(blocking, waterside), venue ? [...venue.solids, ...surroundSolids(measured), ...perimeter.solids, ...(edge?.solids ?? []), ...gateSolids(CITY.venue)] : []);
  const buildings = describeBuildings(plan, base.probe);
  const placing = withCover(base.probe, landmarks.cover);
  const shown = withoutGhosts(plan);
  const roadside = planRoadside(shown, placing);
  const clutter = withRoadsideScooters(placeClutter(buildings, placing), roadside.scooters);
  const { placed, parked } = calmStreets(buildings, placeFurniture(withTownTrees(perimeter ? withPerimeterTrees(withEdgeTrees(shown, edge), perimeter) : shown, plan), placing), placeCars(shown, placing));
  const posts = shedObstacles(sheds, plan.roads);
  const fronts = marketEdges(buildings, plan.roads, placing);
  const stalls = stallSpots(plan.roads, placing, base.isWalkable, [...placed.obstacles, ...clutter.obstacles, ...parked.obstacles, ...posts]);
  const live = createLiveObstacles();
  const others = [...placed.obstacles, ...clutter.obstacles, ...roadside.obstacles, ...landmarks.obstacles, ...parked.obstacles, ...huilanStops(blocking, waterside.spans), ...(venue ? [...venue.obstacles, ...perimeter.obstacles, ...(edge?.obstacles ?? []), ...wallStops(measured), ...courtBlockers(measured), ...poolBlockers(measured), ...benchBlockers(measured), ...lotParkingBlockers(measured), ...gateObstacles(CITY.venue), ...stairHouseStops(CITY.venue)] : []), ...posts];
  const rows = planScooterRows(buildings, shown.roads, placing, [...others, ...stallObstacles(stalls), ...parkedTwoWheelers(clutter)]);
  const town = townBlocks(CITY.venue, plan, CITY.walkBeyond ?? []);
  const collision = withObstacles(withSolids(base, town.rings), [...others, ...rows.obstacles, ...town.stops], live);
  return { plan: perimeter ? { ...withEdgeGreens(plan, edge), perimeter, edge } : plan, buildings, clutter: withScooterRows(clutter, rows), placed, parked, landmarks, collision, live, canopies, waterside, venue, roadside, market: { sheds, stalls, fronts } };
}
