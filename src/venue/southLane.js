import { nightBrickMaterial, nightLit, nightPieces } from "./southNight.js";
import { NIGHT_BRICK, NIGHT_GLOW, NIGHT_LOOK, NIGHT_STOPS } from "./southNightConfig.js";
import { bankPieces, bankSolid } from "./southLaneBank.js";
import { annexPieces, annexSolids } from "./southLaneAnnex.js";
import { chainLinkMaterial } from "./chainLink.js";
import { ANNEX, LANE_BARS, LANE_LAMP, SHED, SOUTH_LOOK, LANE_ASPHALT, LANE_PAVER } from "./southLaneConfig.js";
import { barrierPieces, barrierStops, cornerHedges, cornerPieces, cornerStops } from "./southLaneCorner.js";
import { laneGroundPieces, laneLawnMaterial, lanePaverMaterial, laneRedMaterial, stripHedge, stripRing } from "./southLaneGround.js";
import { shedPieces, shedSolids } from "./southLaneShed.js";
import { towerPieces, towerSolid } from "./southLaneTowers.js";
import { laneWallPieces, laneWallStops } from "./southLaneWall.js";

export function southLanePieces(lane) {
  return [
    ...lane.walls.flatMap(laneWallPieces), ...laneGroundPieces(lane), ...lane.towers.flatMap(towerPieces),
    ...(lane.sheds ? shedPieces() : []), ...(lane.annex ? annexPieces() : []), ...(lane.corner ? cornerPieces() : []), ...(lane.barriers ? barrierPieces() : []), ...(lane.night ? nightPieces() : []), ...(lane.bank ? bankPieces() : []),
  ];
}

export const southLaneStops = (lane) => [
  ...lane.walls.flatMap(laneWallStops), ...lane.lamps.map(({ at: [x, z] }) => ({ x, z, radius: LANE_LAMP.stop })),
  ...(lane.corner ? cornerStops() : []), ...(lane.barriers ? barrierStops() : []), ...(lane.night ? NIGHT_STOPS : []),
];

export const southLaneSolids = (lane) => [
  ...lane.towers.map(towerSolid), ...lane.strips.map(stripRing), ...lane.planters.map(({ ring }) => ring),
  ...(lane.sheds ? shedSolids() : []), ...(lane.annex ? annexSolids() : []), ...(lane.bank ? [bankSolid()] : []),
];

export const southLaneHedges = (lane) => [...lane.vines, ...lane.strips.map(stripHedge), ...(lane.corner ? cornerHedges() : [])];

export const southLanePoints = (lane) => [
  ...lane.walls.flatMap(({ line }) => line), ...(lane.sheds ? [SHED.origin] : []), ...(lane.annex ? [ANNEX.origin] : []),
  ...lane.towers.map(({ at: [x, z], size: [wide, deep] }) => [x + wide / 2, z + deep / 2]),
];

export const southLaneMaterials = (makeLook) => [
  ...Object.entries(SOUTH_LOOK).map(([key, look]) => [key, makeLook(look)]),
  ...Object.entries(NIGHT_LOOK).map(([key, look]) => [key, nightLit(makeLook(look), NIGHT_GLOW.goods)]),
  ["laneRed", nightLit(laneRedMaterial(makeLook(SOUTH_LOOK.laneRed)), NIGHT_GLOW.road)],
  ["laneLawn", laneLawnMaterial(makeLook(SOUTH_LOOK.laneLawn))],
  ["nightBrick", nightLit(nightBrickMaterial(makeLook(NIGHT_BRICK.look)), NIGHT_GLOW.wall)],
  ["lanePaver", lanePaverMaterial(makeLook(LANE_PAVER.base))],
  ["laneAsphalt", nightLit(makeLook(LANE_ASPHALT), NIGHT_GLOW.road)],
  ["laneBars", chainLinkMaterial(LANE_BARS.color, LANE_BARS, "south-lane-bars")],
];
