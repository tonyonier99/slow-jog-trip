import * as THREE from "three";
import { mergeGeometries } from "three/addons/utils/BufferGeometryUtils.js";
import { chainLinkMaterial } from "./chainLink.js";
import { fencePieces, hutPieces, parkedPieces, pillarPieces, postPieces, signPieces } from "./schoolFence.js";
import { MINQUAN_HALL_TONES } from "./minquanHallTones.js";
import { hallPieces } from "./schoolHalls.js";
import { flagCloths, flagStandPieces, lawnKerbPieces } from "./schoolYard.js";
import { facadeNames, facadePieces } from "./schoolFacade.js";
import { corridorCloseUps } from "./schoolCloseUp.js";
import { SCHOOL_BARS, SCHOOL_BARS_DARK, SCHOOL_FINE, SCHOOL_LATTICE, SCHOOL_PAINT } from "./schoolFrontConfig.js";
import { coarseBlocks, hiddenBeyond, splitFine, veiled } from "./schoolFine.js";
import { northShopSigns } from "./northShopSign.js";
import { ARCADE_BLOCK, ARCADE_NAME, BLOCK_COLORS, BLOCK_SKINS } from "./schoolBlocksConfig.js";
import { hexNameMesh } from "./schoolHex.js";
import { cornerNames } from "./cornerHall.js";
import { bowFacadePieces, bowNameMeshes } from "./schoolBow.js";
import { courtPieces } from "./schoolCourt.js";
import { hallFrame, hedgeRuns, schoolOf, toWorld } from "./schoolFrontPlan.js";
import { eaveVineRuns } from "./scienceFront.js";
import { EAVE_WING } from "./scienceFrontConfig.js";
import { paintMesh } from "./schoolPaint.js";
import { buildSchoolStreet, schoolStreetProps } from "./schoolStreet.js";
import { STREET_COLORS } from "./schoolStreetConfig.js";
import { plantHedges } from "../city/plantPlanting.js";
import { QUALITY } from "../quality.js";
import { bermPieces, gatePierPieces } from "./schoolCoastWall.js";
import { plazaLampPieces, walkwayPieces, walkwayVineRuns } from "./coastPergola.js";
import { WALKWAY } from "./coastPergolaConfig.js";
import { leafCardMesh } from "./leafCards.js";
import { PLANT_KITS } from "../city/treeConfig.js";
import { seatMosaicMaterial } from "./seatMosaic.js";
import { ROAD_WALL } from "./roadWallConfig.js";
import { LANE_COLORS, LANE_SKINS } from "./laneHomesConfig.js";
import { CORNER_YARD_COLORS } from "./cornerYardConfig.js";
import { DORM_COLORS, DORM_SKINS } from "./dormRowConfig.js";
import { SEVENTH_COLORS } from "./seventhConfig.js";
import { TOWN_COLORS } from "./coastTownConfig.js";
import { GARDEN_COLORS } from "./coastGardenConfig.js";
import { GLASS_COLORS } from "./coastGlassHallConfig.js";
import { FIFTH_HOTEL_COLORS } from "./fifthHotelConfig.js";
import { COAST_NORTH_COLORS } from "./coastNorthConfig.js";
import { FIFTH_CORNER_COLORS } from "./fifthCornerConfig.js";
import { POOL_COLORS } from "./poolCoastConfig.js";
import { TEAL_COLORS } from "./tealHallConfig.js";
import { XINYI_COLORS, XINYI_SKINS } from "./xinyiBackConfig.js";
import { gateCrossingLights, gateCrossingPieces, keptStreetPiece } from "./gateCrossing.js";
import { GATE_COLORS } from "./gateCrossingConfig.js";

const BARS = "bars";
const BARS_DARK = "barsDark";
const LATTICE = "lattice";

function paintMeshes(pieces, textures, venueId) {
  const skins = { ...SCHOOL_PAINT.skins, ...BLOCK_SKINS, ...LANE_SKINS, ...XINYI_SKINS, ...DORM_SKINS };
  const skinKeys = new Map(Object.entries(skins).flatMap(([key, skin]) => [key, ...(skin.also ?? [])].map((name) => [name, key])));
  const plain = pieces.filter((item) => !skinKeys.has(item.material));
  const look = SCHOOL_FINE[venueId];
  const street = look?.streetMerged ? schoolStreetProps(venueId).filter(keptStreetPiece) : [];
  const base = { palette: { ...SCHOOL_PAINT.colors, ...BLOCK_COLORS, ...LANE_COLORS, ...TOWN_COLORS, ...GARDEN_COLORS, ...GLASS_COLORS, ...FIFTH_HOTEL_COLORS, ...FIFTH_CORNER_COLORS, ...COAST_NORTH_COLORS, ...SEVENTH_COLORS, ...CORNER_YARD_COLORS, ...DORM_COLORS, ...MINQUAN_HALL_TONES, ...POOL_COLORS, ...TEAL_COLORS, ...XINYI_COLORS, ...GATE_COLORS, ...STREET_COLORS }, texture: SCHOOL_PAINT.texture, meters: SCHOOL_PAINT.meters, roughness: SCHOOL_PAINT.roughness };
  const skinned = Object.entries(skins).map(([key, skin]) => [pieces.filter((item) => skinKeys.get(item.material) === key), skin]).filter(([items]) => items.length > 0);
  const { coarse, cells } = splitFine(plain, look);
  const fineBase = look?.fineShadow === false ? { ...base, shadow: false } : base;
  const veil = (lod, on) => (on ? veiled(lod, look.veil.from) : lod);
  const fine = cells.map((cell) => veil(hiddenBeyond(paintMesh(cell.items, textures, fineBase), look.view), cell.veiled));
  const blocks = coarseBlocks([...coarse, ...street], QUALITY.id === "low" && look ? { veil: look.veil } : look).map(({ items, veiled: on }) => (on ? veil(hiddenBeyond(paintMesh(items, textures, base), Infinity), true) : paintMesh(items, textures, base)));
  return [...blocks, ...fine, ...skinned.map(([items, skin]) => paintMesh(items, textures, { ...base, ...skin }))];
}

const hexNames = (school) => (QUALITY.id === "low" || !ARCADE_BLOCK.hex ? [] : school.halls.filter((hall) => hall.kind === "arcade" && hall.named).map((hall) => hexNameMesh(hall, ARCADE_NAME, ARCADE_BLOCK.hex)));

function barsMesh(pieces, spec = SCHOOL_BARS, name = "school-front-bars") {
  const material = chainLinkMaterial(spec.color, spec, name);
  const mesh = new THREE.Mesh(mergeGeometries(pieces.map((item) => item.geometry)), material);
  mesh.castShadow = false;
  return mesh;
}

function darkBarsMeshes(pieces) {
  const dark = pieces.filter((item) => item.material === BARS_DARK);
  return dark.length > 0 ? [barsMesh(dark, SCHOOL_BARS_DARK, "school-front-bars-dark")] : [];
}

const LATTICE_VIEW = 90;
function latticeMeshes(pieces) {
  const found = pieces.filter((item) => item.material === LATTICE);
  return found.length > 0 ? splitFine(found, { radius: Infinity, cell: 60 }).cells.map(({ items }) => hiddenBeyond(barsMesh(items, SCHOOL_LATTICE, "school-front-lattice"), LATTICE_VIEW)) : [];
}

function mosaicMeshes(pieces) {
  if (pieces.length === 0) return [];
  const mesh = new THREE.Mesh(mergeGeometries(pieces.map((item) => item.geometry)), seatMosaicMaterial());
  mesh.receiveShadow = true;
  return [mesh];
}

function walkwayVines(school, plants) {
  const kit = plants?.[PLANT_KITS.hedge];
  if (!kit || QUALITY.id === "low") return [];
  const runs = (school.walkways ?? []).flatMap(walkwayVineRuns);
  return runs.length > 0 ? [hiddenBeyond(leafCardMesh(runs, kit), WALKWAY.vines.view)] : [];
}

function hallVines(school, plants) {
  const kit = plants?.[PLANT_KITS.hedge];
  if (!kit || QUALITY.id === "low") return [];
  const runs = school.halls.filter((hall) => hall.part === "wing").flatMap((hall) => eaveVineRuns((point) => toWorld(hallFrame(hall), point)));
  return runs.length > 0 ? [hiddenBeyond(leafCardMesh(runs, kit, true), EAVE_WING.vine.view)] : [];
}

export function buildSchoolFront(venueId, textures, plants) {
  const group = new THREE.Group();
  const school = schoolOf(venueId);
  if (!school) return group;
  const pieces = [...school.halls.flatMap(hallPieces), ...school.huts.flatMap(hutPieces), ...school.pillars.flatMap(pillarPieces), ...(school.posts ?? []).flatMap(postPieces), ...school.fences.flatMap(fencePieces), ...school.parked.flatMap(parkedPieces), ...(school.signs ?? []).flatMap(signPieces), ...(school.flags ?? []).flatMap(flagStandPieces), ...(school.walkways ?? []).flatMap(walkwayPieces), ...(school.berms ?? []).flatMap(bermPieces), ...(school.plazaLamps ?? []).flatMap(plazaLampPieces), ...(school.gatePiers ?? []).flatMap(gatePierPieces), ...(school.lawnKerbs ? lawnKerbPieces(venueId) : []), ...facadePieces(venueId), ...bowFacadePieces(venueId), ...courtPieces(venueId), ...(school.crossing ? gateCrossingPieces() : [])];
  const special = new Set([BARS, BARS_DARK, LATTICE, ROAD_WALL.mosaic.material]);
  group.add(...paintMeshes(pieces.filter((item) => !special.has(item.material)), textures, venueId), ...mosaicMeshes(pieces.filter((item) => item.material === ROAD_WALL.mosaic.material)), ...buildSchoolStreet(venueId, textures, { propsMerged: Boolean(SCHOOL_FINE[venueId]?.streetMerged) }), barsMesh(pieces.filter((item) => item.material === BARS)), ...darkBarsMeshes(pieces), ...latticeMeshes(pieces),...flagCloths(school.flags ?? []), ...facadeNames(venueId), ...bowNameMeshes(venueId), ...hexNames(school), ...cornerNames(school), ...northShopSigns(venueId), ...walkwayVines(school, plants), ...hallVines(school, plants), ...corridorCloseUps(venueId, textures), ...(school.crossing ? [gateCrossingLights()] : []), ...(QUALITY.id === "low" ? [] : plantHedges(plants, hedgeRuns(venueId))));
  return group;
}
