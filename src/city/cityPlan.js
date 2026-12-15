import { describeBuildings } from "./buildingGeometry.js";
import { calmStreets, withPavedStreets } from "./calmStreets.js";
import { createCityCollision, createLiveObstacles, withObstacles, withSolids } from "./cityCollision.js";
import { splitCanopies } from "./canopies.js";
import { ACTIVE_CITY, CITY } from "./cityConfig.js";
import { placeClutter } from "./clutterPlacement.js";
import { placeFurniture } from "./furniturePlacement.js";
import { withInfill } from "./infill.js";
import { LANDMARKS } from "./landmarkConfig.js";
import { pickLandmarks } from "./landmarkPick.js";
import { placeCars } from "./parkedCars.js";
import { insideRing } from "./planMath.js";
import { surveyWaterside } from "./waterside.js";
import { courtBlockers } from "../venue/courtDetail.js";
import { benchBlockers } from "../venue/lotDetail.js";
import { lotParkingBlockers } from "../venue/lotCars.js";
import { poolBlockers } from "../venue/poolDetail.js";
import { layoutOf, surroundSolids, wallStops } from "../venue/venueLayout.js";
import { perimeterOf, withPerimeterTrees } from "../venue/perimeterPlace.js";
import { edgeOf, withEdgeTrees } from "../venue/edgePlace.js";
import { gateObstacles, gateSolids, withoutHidden } from "../venue/campusGatePlan.js";

function withAdditions(plan, additions) {
  const covered = ({ ring }) => additions.some((added) => insideRing(ring[0][0], ring[0][1], added.ring));
  return { ...plan, buildings: [...plan.buildings.filter((building) => !covered(building)), ...additions] };
}

function withCover(probe, rings) {
  return Object.freeze({ ...probe, inBuilding: (x, z) => probe.inBuilding(x, z) || rings.some((ring) => insideRing(x, z, ring)) });
}

export function prepareCity(measured) {
  const surveyed = withAdditions(measured, CITY.additions ?? []);
  const landmarks = pickLandmarks(surveyed, LANDMARKS[ACTIVE_CITY]);
  const { kept, canopies } = splitCanopies(landmarks.rest, surveyed.roads);
  const standing = { ...surveyed, buildings: [...kept, ...landmarks.solid] };
  const filled = CITY.infill ? withInfill(standing, createCityCollision(standing).probe, CITY.infillOnly ?? null) : standing;
  const paved = withPavedStreets(filled, landmarks.solid);
  const blocking = withoutHidden(paved, CITY.venue);
  const plan = withoutHidden({ ...paved, buildings: paved.buildings.filter((building) => !landmarks.solid.includes(building)) }, CITY.venue);
  const waterside = surveyWaterside(blocking);
  const venue = CITY.venue ? layoutOf(CITY.venue) : null;
  const perimeter = venue ? perimeterOf(CITY.venue, venue, blocking) : null;
  const edge = venue ? edgeOf(CITY.venue, venue, blocking, perimeter.gates) : null;
  const base = withSolids(createCityCollision(blocking, waterside), venue ? [...venue.solids, ...surroundSolids(measured), ...perimeter.solids, ...(edge?.solids ?? []), ...gateSolids(CITY.venue)] : []);
  const buildings = describeBuildings(plan, base.probe);
  const placing = withCover(base.probe, landmarks.cover);
  const clutter = placeClutter(buildings, placing);
  const { placed, parked } = calmStreets(buildings, placeFurniture(perimeter ? withPerimeterTrees(withEdgeTrees(plan, edge), perimeter) : plan, placing), placeCars(plan, placing));
  const live = createLiveObstacles();
  const collision = withObstacles(base, [...placed.obstacles, ...clutter.obstacles, ...landmarks.obstacles, ...parked.obstacles, ...(venue ? [...venue.obstacles, ...perimeter.obstacles, ...(edge?.obstacles ?? []), ...wallStops(measured), ...courtBlockers(measured), ...poolBlockers(measured), ...benchBlockers(measured), ...lotParkingBlockers(measured), ...gateObstacles(CITY.venue)] : [])], live);
  return { plan: perimeter ? { ...plan, perimeter, edge } : plan, buildings, clutter, placed, parked, landmarks, collision, live, canopies, waterside, venue };
}
