import * as THREE from "three";
import { mergeGeometries } from "three/addons/utils/BufferGeometryUtils.js";
import { chainLinkMaterial } from "./chainLink.js";
import { fencePieces, hutPieces, parkedPieces, pillarPieces, postPieces, signPieces } from "./schoolFence.js";
import { hallPieces } from "./schoolHalls.js";
import { flagCloths, flagStandPieces, lawnKerbPieces } from "./schoolYard.js";
import { facadeNames, facadePieces } from "./schoolFacade.js";
import { corridorCloseUps } from "./schoolCloseUp.js";
import { SCHOOL_BARS, SCHOOL_BARS_DARK, SCHOOL_FINE, SCHOOL_PAINT } from "./schoolFrontConfig.js";
import { hiddenBeyond, splitFine } from "./schoolFine.js";
import { ARCADE_BLOCK, ARCADE_NAME, BLOCK_COLORS, BLOCK_SKINS } from "./schoolBlocksConfig.js";
import { hexNameMesh } from "./schoolHex.js";
import { bowFacadePieces, bowNameMeshes } from "./schoolBow.js";
import { sideGateFlags, sideGatePieces } from "./schoolSideGate.js";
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
import { corridorPieces, pergolaPieces, pergolaVineRun, plazaLampPieces } from "./coastPergola.js";
import { PERGOLA } from "./coastPergolaConfig.js";
import { leafCardMesh } from "./leafCards.js";
import { PLANT_KITS } from "../city/treeConfig.js";
import { seatMosaicMaterial } from "./seatMosaic.js";
import { ROAD_WALL } from "./roadWallConfig.js";
import { LANE_COLORS, LANE_SKINS } from "./laneHomesConfig.js";
import { XINYI_COLORS, XINYI_SKINS } from "./xinyiBackConfig.js";

// 規則見 docs/技術規範.md 第 9 節第 41、54、86、88、94、99、103 條。
const BARS = "bars";
const BARS_DARK = "barsDark";

function paintMeshes(pieces, textures, venueId) {
  const skins = { ...SCHOOL_PAINT.skins, ...BLOCK_SKINS, ...LANE_SKINS, ...XINYI_SKINS };
  // 見 docs/技術規範.md 第 9 節第 171 條「第三輪：玻璃分色」：skin.also 列的顏色跟主鍵同一塊網格；沒設照舊一鍵一塊。
  const skinKeys = new Map(Object.entries(skins).flatMap(([key, skin]) => [key, ...(skin.also ?? [])].map((name) => [name, key])));
  const plain = pieces.filter((item) => !skinKeys.has(item.material));
  const look = SCHOOL_FINE[venueId];
  const street = look?.streetMerged ? schoolStreetProps(venueId) : [];
  const base = { palette: { ...SCHOOL_PAINT.colors, ...BLOCK_COLORS, ...LANE_COLORS, ...XINYI_COLORS, ...(street.length > 0 ? STREET_COLORS : {}) }, texture: SCHOOL_PAINT.texture, meters: SCHOOL_PAINT.meters, roughness: SCHOOL_PAINT.roughness };
  const skinned = Object.entries(skins).map(([key, skin]) => [pieces.filter((item) => skinKeys.get(item.material) === key), skin]).filter(([items]) => items.length > 0);
  const { coarse, cells } = splitFine(plain, look);
  const fineBase = look?.fineShadow === false ? { ...base, shadow: false } : base;
  const fine = cells.map((items) => hiddenBeyond(paintMesh(items, textures, fineBase), look.view));
  return [paintMesh([...coarse, ...street], textures, base), ...fine, ...skinned.map(([items, skin]) => paintMesh(items, textures, { ...base, ...skin }))];
}

const hexNames = (school) => (QUALITY.id === "low" || !ARCADE_BLOCK.hex ? [] : school.halls.filter((hall) => hall.kind === "arcade" && hall.named).map((hall) => hexNameMesh(hall, ARCADE_NAME, ARCADE_BLOCK.hex)));

function barsMesh(pieces, spec = SCHOOL_BARS, name = "school-front-bars") {
  const material = chainLinkMaterial(spec.color, spec, name);
  const mesh = new THREE.Mesh(mergeGeometries(pieces.map((item) => item.geometry)), material);
  mesh.castShadow = false;
  return mesh;
}

// 見 docs/技術規範.md 第 9 節第 166 條「民權路深色矮欄杆」：沒有 barsDark 零件就不建。
function darkBarsMeshes(pieces) {
  const dark = pieces.filter((item) => item.material === BARS_DARK);
  return dark.length > 0 ? [barsMesh(dark, SCHOOL_BARS_DARK, "school-front-bars-dark")] : [];
}

// 規則見 docs/技術規範.md 第 9 節第 160 條（海岸路白牆的馬賽克沿用 193 縣道牆的碎石花）。
function mosaicMeshes(pieces) {
  if (pieces.length === 0) return [];
  const mesh = new THREE.Mesh(mergeGeometries(pieces.map((item) => item.geometry)), seatMosaicMaterial());
  mesh.receiveShadow = true;
  return [mesh];
}

// 見 docs/技術規範.md 第 9 節第 171 條「第三輪：藤架與廣場」（遠了收起）。
function pergolaVines(school, plants) {
  const kit = plants?.[PLANT_KITS.hedge];
  if (!kit || QUALITY.id === "low") return [];
  const runs = (school.pergolas ?? []).map(pergolaVineRun);
  return runs.length > 0 ? [hiddenBeyond(leafCardMesh(runs, kit), PERGOLA.vines.view)] : [];
}

// 見 docs/技術規範.md 第 9 節第 227 條「科學館臨路面」（遠了收起、流暢版不畫）。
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
  const pieces = [...school.halls.flatMap(hallPieces), ...school.huts.flatMap(hutPieces), ...school.pillars.flatMap(pillarPieces), ...(school.posts ?? []).flatMap(postPieces), ...school.fences.flatMap(fencePieces), ...school.parked.flatMap(parkedPieces), ...(school.signs ?? []).flatMap(signPieces), ...(school.flags ?? []).flatMap(flagStandPieces), ...(school.pergolas ?? []).flatMap(pergolaPieces), ...(school.berms ?? []).flatMap(bermPieces), ...(school.corridors ?? []).flatMap(corridorPieces), ...(school.plazaLamps ?? []).flatMap(plazaLampPieces), ...(school.gatePiers ?? []).flatMap(gatePierPieces), ...(school.lawnKerbs ? lawnKerbPieces(venueId) : []), ...facadePieces(venueId), ...bowFacadePieces(venueId), ...sideGatePieces(venueId), ...courtPieces(venueId)];
  const special = new Set([BARS, BARS_DARK, ROAD_WALL.mosaic.material]);
  group.add(...paintMeshes(pieces.filter((item) => !special.has(item.material)), textures, venueId), ...mosaicMeshes(pieces.filter((item) => item.material === ROAD_WALL.mosaic.material)), ...buildSchoolStreet(venueId, textures, { propsMerged: Boolean(SCHOOL_FINE[venueId]?.streetMerged) }), barsMesh(pieces.filter((item) => item.material === BARS)), ...darkBarsMeshes(pieces),...flagCloths(school.flags ?? []), ...sideGateFlags(venueId), ...facadeNames(venueId), ...bowNameMeshes(venueId), ...hexNames(school), ...pergolaVines(school, plants), ...hallVines(school, plants), ...corridorCloseUps(venueId, textures), ...(QUALITY.id === "low" ? [] : plantHedges(plants, hedgeRuns(venueId))));
  return group;
}
