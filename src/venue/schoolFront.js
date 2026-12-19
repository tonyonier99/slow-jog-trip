import * as THREE from "three";
import { mergeGeometries } from "three/addons/utils/BufferGeometryUtils.js";
import { chainLinkMaterial } from "./chainLink.js";
import { fencePieces, hutPieces, parkedPieces, pillarPieces, postPieces, signPieces } from "./schoolFence.js";
import { hallPieces } from "./schoolHalls.js";
import { flagCloths, flagStandPieces, lawnKerbPieces } from "./schoolYard.js";
import { facadeNames, facadePieces } from "./schoolFacade.js";
import { corridorCloseUps } from "./schoolCloseUp.js";
import { SCHOOL_BARS, SCHOOL_PAINT } from "./schoolFrontConfig.js";
import { BLOCK_COLORS, BLOCK_SKINS } from "./schoolBlocksConfig.js";
import { hedgeRuns, schoolOf } from "./schoolFrontPlan.js";
import { paintMesh } from "./schoolPaint.js";
import { buildSchoolStreet } from "./schoolStreet.js";
import { plantHedges } from "../city/plantPlanting.js";
import { QUALITY } from "../quality.js";

// 規則見 docs/技術規範.md 第 9 節第 41、54、86、88、94、99、103 條。
const BARS = "bars";

function paintMeshes(pieces, textures) {
  const skins = { ...SCHOOL_PAINT.skins, ...BLOCK_SKINS };
  const plain = pieces.filter((item) => !Object.hasOwn(skins, item.material));
  const base = { palette: { ...SCHOOL_PAINT.colors, ...BLOCK_COLORS }, texture: SCHOOL_PAINT.texture, meters: SCHOOL_PAINT.meters, roughness: SCHOOL_PAINT.roughness };
  const skinned = Object.entries(skins).map(([key, skin]) => [pieces.filter((item) => item.material === key), skin]).filter(([items]) => items.length > 0);
  return [paintMesh(plain, textures, base), ...skinned.map(([items, skin]) => paintMesh(items, textures, { ...base, ...skin }))];
}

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
  const pieces = [...school.halls.flatMap(hallPieces), ...school.huts.flatMap(hutPieces), ...school.pillars.flatMap(pillarPieces), ...(school.posts ?? []).flatMap(postPieces), ...school.fences.flatMap(fencePieces), ...school.parked.flatMap(parkedPieces), ...(school.signs ?? []).flatMap(signPieces), ...(school.flags ?? []).flatMap(flagStandPieces), ...(school.lawnKerbs ? lawnKerbPieces(venueId) : []), ...facadePieces(venueId)];
  group.add(...paintMeshes(pieces.filter((item) => item.material !== BARS), textures), ...buildSchoolStreet(venueId, textures), barsMesh(pieces.filter((item) => item.material === BARS)), ...flagCloths(school.flags ?? []), ...facadeNames(venueId), ...corridorCloseUps(venueId, textures), ...(QUALITY.id === "low" ? [] : plantHedges(plants, hedgeRuns(venueId))));
  return group;
}
