import * as THREE from "three";
import { cathedral, church } from "./landmarkCathedral.js";
import { gate } from "./landmarkGate.js";
import { hall } from "./landmarkHall.js";
import { createLandmarkMaterials } from "./landmarkMaterials.js";
import { pagoda } from "./landmarkPagoda.js";
import { walkable } from "./landmarkDecks.js";
import { palace } from "./landmarkPalace.js";
import { assemble } from "./landmarkParts.js";
import { temple } from "./landmarkTemple.js";

const MODELS = Object.freeze({ gate, pagoda, hall, temple, cathedral, church, palace });

export function landmarkPieces(found) {
  return found.map(({ spec, box: fit }) => ({ fit, level: walkable(spec), pieces: MODELS[spec.kind](fit, spec) }));
}

export function buildLandmarks(found, textures) {
  const built = landmarkPieces(found);
  const materials = createLandmarkMaterials(textures, built.flatMap((item) => item.pieces));
  const group = new THREE.Group();
  built.forEach(({ fit, pieces, level }) => {
    const model = assemble(pieces, materials);
    // 整棟（含不落地的屋頂）用同一個底高：見 docs/技術規範.md 第 9 節第 174 條「第四輪」。
    if (level) model.children.forEach((mesh) => Object.assign(mesh.userData, { level }));
    model.position.set(fit.center[0], 0, fit.center[1]);
    model.rotation.y = fit.yaw;
    group.add(model);
  });
  return group;
}
