import { nightBrickMaterial, nightPieces } from "./southNight.js";
import { NIGHT_BRICK, NIGHT_LOOK, NIGHT_STOPS } from "./southNightConfig.js";
import { annexPieces, annexSolids } from "./southLaneAnnex.js";
import { chainLinkMaterial } from "./chainLink.js";
import { ANNEX, LANE_BARS, LANE_LAMP, SHED, SOUTH_LOOK, LANE_ASPHALT, LANE_PAVER } from "./southLaneConfig.js";
import { barrierPieces, barrierStops, cornerHedges, cornerPieces, cornerStops } from "./southLaneCorner.js";
import { laneGroundPieces, lanePaverMaterial, laneRedMaterial, stripHedge, stripRing } from "./southLaneGround.js";
import { shedPieces, shedSolids } from "./southLaneShed.js";
import { towerPieces, towerSolid } from "./southLaneTowers.js";
import { laneWallPieces, laneWallStops } from "./southLaneWall.js";

export function southLanePieces(lane) {
  return [
    ...lane.walls.flatMap(laneWallPieces), ...laneGroundPieces(lane), ...lane.towers.flatMap(towerPieces),
    ...(lane.sheds ? shedPieces() : []), ...(lane.annex ? annexPieces() : []), ...(lane.corner ? cornerPieces() : []), ...(lane.barriers ? barrierPieces() : []), ...(lane.night ? nightPieces() : []),
  ];
}

export const southLaneStops = (lane) => [
  ...lane.walls.flatMap(laneWallStops), ...lane.lamps.map(({ at: [x, z] }) => ({ x, z, radius: LANE_LAMP.stop })),
  ...(lane.corner ? cornerStops() : []), ...(lane.barriers ? barrierStops() : []), ...(lane.night ? NIGHT_STOPS : []),
];

export const southLaneSolids = (lane) => [
  ...lane.towers.map(towerSolid), ...lane.strips.map(stripRing), ...lane.planters.map(({ ring }) => ring),
  ...(lane.sheds ? shedSolids() : []), ...(lane.annex ? annexSolids() : []),
];

export const southLaneHedges = (lane) => [...lane.vines, ...lane.strips.map(stripHedge), ...(lane.corner ? cornerHedges() : [])];

export const southLanePoints = (lane) => [
  ...lane.walls.flatMap(({ line }) => line), ...(lane.sheds ? [SHED.origin] : []), ...(lane.annex ? [ANNEX.origin] : []),
  ...lane.towers.map(({ at: [x, z], size: [wide, deep] }) => [x + wide / 2, z + deep / 2]),
];

export const southLaneMaterials = (makeLook) => [
  ...Object.entries({ ...SOUTH_LOOK, ...NIGHT_LOOK }).map(([key, look]) => [key, makeLook(look)]),
  ["laneRed", laneRedMaterial(makeLook(SOUTH_LOOK.laneRed))],
  ["nightBrick", nightBrickMaterial(makeLook(NIGHT_BRICK.look))],
  ["lanePaver", lanePaverMaterial(makeLook(LANE_PAVER.base))],
  ["laneAsphalt", makeLook(LANE_ASPHALT)],
  ["laneBars", chainLinkMaterial(LANE_BARS.color, LANE_BARS, "south-lane-bars")],
];
