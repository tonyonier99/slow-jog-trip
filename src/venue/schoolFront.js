import * as THREE from "three";
import { mergeGeometries } from "three/addons/utils/BufferGeometryUtils.js";
import { chainLinkMaterial } from "./chainLink.js";
import { fencePieces, hutPieces, parkedPieces, pillarPieces } from "./schoolFence.js";
import { hallPieces } from "./schoolHalls.js";
import { SCHOOL_BARS, SCHOOL_PAINT } from "./schoolFrontConfig.js";
import { hedgeRuns, schoolOf } from "./schoolFrontPlan.js";
import { plantHedges } from "../city/plantPlanting.js";
import { QUALITY } from "../quality.js";

// 規則見 docs/技術規範.md 第 9 節第 41、54 條。
const BARS = "bars";

function painted({ material, geometry }) {
  const hex = SCHOOL_PAINT.colors[material];
  if (hex === undefined) throw new Error(`花蓮高中的零件用了沒有定義的顏色「${material}」`);
  const color = new THREE.Color(hex);
  const count = geometry.getAttribute("position").count;
  const colors = new Float32Array(count * 3).map((_, index) => [color.r, color.g, color.b][index % 3]);
  const copy = geometry.clone();
  copy.setAttribute("color", new THREE.BufferAttribute(colors, 3));
  return copy;
}

function paintMesh(pieces, textures) {
  const geometry = mergeGeometries(pieces.map(painted));
  const uv = geometry.getAttribute("uv");
  for (let index = 0; index < uv.count; index += 1) uv.setXY(index, uv.getX(index) / SCHOOL_PAINT.meters, uv.getY(index) / SCHOOL_PAINT.meters);
  const material = new THREE.MeshStandardMaterial({ ...textures.set(SCHOOL_PAINT.texture), color: 0xffffff, vertexColors: true, roughness: SCHOOL_PAINT.roughness });
  const mesh = new THREE.Mesh(geometry, material);
  mesh.castShadow = true;
  mesh.receiveShadow = true;
  return mesh;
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
  const pieces = [...school.halls.flatMap(hallPieces), ...school.huts.flatMap(hutPieces), ...school.pillars.flatMap(pillarPieces), ...school.fences.flatMap(fencePieces), ...school.parked.flatMap(parkedPieces)];
  group.add(paintMesh(pieces.filter((item) => item.material !== BARS), textures), barsMesh(pieces.filter((item) => item.material === BARS)), ...(QUALITY.id === "low" ? [] : plantHedges(plants, hedgeRuns(venueId))));
  return group;
}
