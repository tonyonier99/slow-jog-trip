import { describeBuildings } from "./buildingGeometry.js";
import { calmStreets, withPavedStreets } from "./calmStreets.js";
import { createCityCollision, createLiveObstacles, withObstacles, withSolids } from "./cityCollision.js";
import { splitCanopies } from "./canopies.js";
import { ACTIVE_CITY, CITY } from "./cityConfig.js";
import { withPlanMoves } from "./planWarp.js";
import { placeClutter } from "./clutterPlacement.js";
import { placeFurniture } from "./furniturePlacement.js";
import { withInfill } from "./infill.js";
import { LANDMARKS } from "./landmarkConfig.js";
import { pickLandmarks } from "./landmarkPick.js";
import { placeCars } from "./parkedCars.js";
import { insideRing, ringCenter } from "./planMath.js";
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
import { huilanStops } from "./huilanPlan.js";
import { planRoadside, withRoadsideScooters } from "./roadsidePlan.js";
import { parkedTwoWheelers, planScooterRows, withScooterRows } from "./scooterRows.js";
import { marketEdges, shedObstacles, stallObstacles, stallSpots, withoutMarketSheds } from "./nightMarketPlan.js";

// 見 docs/技術規範.md 第 9 節第 90、93 條：設 over 的補充外框疊在原本的棟上、不取代任何一棟；設 inPlace 的補充外框佔被取代那棟的位置（後面各棟的序號與外觀不變），沒設照舊加在最後。
// 設 takes（一圈外框）的補充外框改用 takes 判斷取代哪一棟（第 107 條：新外框沒蓋到舊外框第一點時用）；沒設照舊用自己的外框。
// CITY.backdrops：地圖範圍外、取代遠景方塊的真建築（見 docs/技術規範.md 第 9 節第 91 條）；沒設定的地點照舊。
function withAdditions(plan, additions) {
  const coverOf = ({ ring }) => additions.find((added) => !added.over && insideRing(ring[0][0], ring[0][1], added.takes ?? added.ring));
  const placed = plan.buildings.map((building) => ({ building, cover: coverOf(building) }));
  const kept = placed.reduce((list, { building, cover }) => (!cover ? [...list, building] : cover.inPlace && !list.includes(cover) ? [...list, cover] : list), []);
  return { ...plan, buildings: [...kept, ...additions.filter((added) => !added.inPlace || !kept.includes(added))] };
}

// 見 docs/技術規範.md 第 9 節第 90、93 條（CITY.levelsByName：指定名稱的建築層數；CITY.storeysByName：這些棟自己的樓高；沒設定的地點原樣）。
const named = (table, storeys) => (building) => (Object.hasOwn(table, building.name ?? "") ? { ...building, levels: table[building.name], ...(storeys ? { storeys } : {}) } : building);
const withLevelsByName = (plan, table, storeys) => (table ? { ...plan, buildings: plan.buildings.map(named(table, storeys)) } : plan);

function withCover(probe, rings) {
  return Object.freeze({ ...probe, inBuilding: (x, z) => probe.inBuilding(x, z) || rings.some((ring) => insideRing(x, z, ring)) });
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

// 見 docs/技術規範.md 第 9 節第 81 條（CITY.roadWidths：指定幾條路的寬度，中心線不動；沒設定的地點原樣）。
const near = (point, at) => Math.hypot(point[0] - at[0], point[1] - at[1]) < 0.5;
const widthFor = (road) => (CITY.roadWidths ?? []).find(({ start, next }) => near(road.line[0], start) && near(road.line[1], next))?.width;
const withRoadWidths = (plan) => (CITY.roadWidths ? { ...plan, roads: plan.roads.map((road) => (widthFor(road) ? { ...road, width: widthFor(road) } : road)) } : plan);

const withoutGhosts = (plan) => (plan.roads.some((road) => road.ghost) ? { ...plan, roads: plan.roads.filter((road) => !road.ghost) } : plan);

export function prepareCity(source) {
  const measured = withEdgeAreas(withCampusLawns(withPondWater(withExtraAreas(withPlanMoves(withRoadWidths(source), CITY.planMoves)))), CITY.venue);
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
  const { placed, parked } = calmStreets(buildings, placeFurniture(perimeter ? withPerimeterTrees(withEdgeTrees(shown, edge), perimeter) : shown, placing), placeCars(shown, placing));
  const posts = shedObstacles(sheds, plan.roads);
  const fronts = marketEdges(buildings, plan.roads, placing);
  const stalls = stallSpots(plan.roads, placing, base.isWalkable, [...placed.obstacles, ...clutter.obstacles, ...parked.obstacles, ...posts]);
  const live = createLiveObstacles();
  const others = [...placed.obstacles, ...clutter.obstacles, ...roadside.obstacles, ...landmarks.obstacles, ...parked.obstacles, ...huilanStops(blocking, waterside.spans), ...(venue ? [...venue.obstacles, ...perimeter.obstacles, ...(edge?.obstacles ?? []), ...wallStops(measured), ...courtBlockers(measured), ...poolBlockers(measured), ...benchBlockers(measured), ...lotParkingBlockers(measured), ...gateObstacles(CITY.venue)] : []), ...stallObstacles(stalls), ...posts];
  const rows = planScooterRows(buildings, shown.roads, placing, [...others, ...parkedTwoWheelers(clutter)]);
  const collision = withObstacles(base, [...others, ...rows.obstacles], live);
  return { plan: perimeter ? { ...withEdgeGreens(plan, edge), perimeter, edge } : plan, buildings, clutter: withScooterRows(clutter, rows), placed, parked, landmarks, collision, live, canopies, waterside, venue, roadside, market: { sheds, stalls, fronts } };
}
