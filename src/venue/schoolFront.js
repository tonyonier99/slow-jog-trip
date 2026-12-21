import * as THREE from "three";
import { mergeGeometries } from "three/addons/utils/BufferGeometryUtils.js";
import { chainLinkMaterial } from "./chainLink.js";
import { fencePieces, hutPieces, parkedPieces, pillarPieces, postPieces, signPieces } from "./schoolFence.js";
import { hallPieces } from "./schoolHalls.js";
import { flagCloths, flagStandPieces, lawnKerbPieces } from "./schoolYard.js";
import { facadeNames, facadePieces } from "./schoolFacade.js";
import { corridorCloseUps } from "./schoolCloseUp.js";
import { SCHOOL_BARS, SCHOOL_FINE, SCHOOL_PAINT } from "./schoolFrontConfig.js";
import { hiddenBeyond, splitFine } from "./schoolFine.js";
import { ARCADE_BLOCK, ARCADE_NAME, BLOCK_COLORS, BLOCK_SKINS } from "./schoolBlocksConfig.js";
import { hexNameMesh } from "./schoolHex.js";
import { bowFacadePieces, bowNameMeshes } from "./schoolBow.js";
import { sideGateFlags, sideGatePieces } from "./schoolSideGate.js";
import { courtPieces } from "./schoolCourt.js";
import { hedgeRuns, schoolOf } from "./schoolFrontPlan.js";
import { paintMesh } from "./schoolPaint.js";
import { buildSchoolStreet, schoolStreetProps } from "./schoolStreet.js";
import { STREET_COLORS } from "./schoolStreetConfig.js";
import { plantHedges } from "../city/plantPlanting.js";
import { QUALITY } from "../quality.js";

// 規則見 docs/技術規範.md 第 9 節第 41、54、86、88、94、99、103 條。
const BARS = "bars";

function paintMeshes(pieces, textures, venueId) {
  const skins = { ...SCHOOL_PAINT.skins, ...BLOCK_SKINS };
  const plain = pieces.filter((item) => !Object.hasOwn(skins, item.material));
  const look = SCHOOL_FINE[venueId];
  const street = look?.streetMerged ? schoolStreetProps(venueId) : [];
  const base = { palette: { ...SCHOOL_PAINT.colors, ...BLOCK_COLORS, ...(street.length > 0 ? STREET_COLORS : {}) }, texture: SCHOOL_PAINT.texture, meters: SCHOOL_PAINT.meters, roughness: SCHOOL_PAINT.roughness };
  const skinned = Object.entries(skins).map(([key, skin]) => [pieces.filter((item) => item.material === key), skin]).filter(([items]) => items.length > 0);
  const { coarse, cells } = splitFine(plain, look);
  const fine = cells.map((items) => hiddenBeyond(paintMesh(items, textures, base), look.view));
  return [paintMesh([...coarse, ...street], textures, base), ...fine, ...skinned.map(([items, skin]) => paintMesh(items, textures, { ...base, ...skin }))];
}

const hexNames = (school) => (QUALITY.id === "low" || !ARCADE_BLOCK.hex ? [] : school.halls.filter((hall) => hall.kind === "arcade").map((hall) => hexNameMesh(hall, ARCADE_NAME, ARCADE_BLOCK.hex)));

function barsMesh(pieces) {
  const material = chainLinkMaterial(SCHOOL_BARS.color, SCHOOL_BARS, "school-front-bars");
  const mesh = new THREE.Mesh(mergeGeometries(pieces.map((item) => item.geometry)), material);
  mesh.castShadow = false;
  return mesh;
}

export function buildSchoolFront(venueId, textures, plants) {
  const group = new THREE.Group();
  const school = schoolOf(venueId);
  if (!school) return group;
  const pieces = [...school.halls.flatMap(hallPieces), ...school.huts.flatMap(hutPieces), ...school.pillars.flatMap(pillarPieces), ...(school.posts ?? []).flatMap(postPieces), ...school.fences.flatMap(fencePieces), ...school.parked.flatMap(parkedPieces), ...(school.signs ?? []).flatMap(signPieces), ...(school.flags ?? []).flatMap(flagStandPieces), ...(school.lawnKerbs ? lawnKerbPieces(venueId) : []), ...facadePieces(venueId), ...bowFacadePieces(venueId), ...sideGatePieces(venueId), ...courtPieces(venueId)];
  group.add(...paintMeshes(pieces.filter((item) => item.material !== BARS), textures, venueId), ...buildSchoolStreet(venueId, textures, { propsMerged: Boolean(SCHOOL_FINE[venueId]?.streetMerged) }), barsMesh(pieces.filter((item) => item.material === BARS)), ...flagCloths(school.flags ?? []), ...sideGateFlags(venueId), ...facadeNames(venueId), ...bowNameMeshes(venueId), ...hexNames(school), ...corridorCloseUps(venueId, textures), ...(QUALITY.id === "low" ? [] : plantHedges(plants, hedgeRuns(venueId))));
  return group;
}
