// 規則見 docs/技術規範.md 第 9 節第 59 條（凸面鏡、電箱）。
import * as THREE from "three";
import { part, placeInstances } from "./instances.js";
import { ROADSIDE } from "./roadsideConfig.js";

const LOOK = ROADSIDE.look;
const mat = (color, roughness, metalness = 0) => new THREE.MeshStandardMaterial({ color, roughness, metalness });

function mirrorParts() {
  const [pole, frame, face] = [LOOK.pole, LOOK.mirrorFrame, LOOK.mirrorFace].map((color) => mat(color, LOOK.mirrorRoughness, LOOK.mirrorMetal));
  return [
    part(new THREE.CylinderGeometry(0.038, 0.045, 2.75, 8), pole, [0, 1.375, 0]),
    part(new THREE.BoxGeometry(0.06, 0.06, 0.22), pole, [0, 2.62, 0.09]),
    part(new THREE.TorusGeometry(0.34, 0.045, 6, 20), frame, [0, 2.62, 0.22]),
    part(new THREE.SphereGeometry(0.33, 14, 6, 0, Math.PI * 2, 0, 0.45).rotateX(Math.PI / 2).translate(0, 0, -0.1), face, [0, 2.62, 0.22]),
    part(new THREE.BoxGeometry(0.4, 0.16, 0.06), frame, [0, 2.98, 0.2]),
  ];
}

function boxParts() {
  const [base, body, dark] = [LOOK.base, LOOK.cabinet, LOOK.cabinetDark].map((color) => mat(color, LOOK.boxRoughness, LOOK.boxMetal));
  return [
    part(new THREE.BoxGeometry(1.0, 0.16, 0.56), base, [0, 0.08, 0]),
    part(new THREE.BoxGeometry(0.9, 1.15, 0.46), body, [0, 0.735, 0]),
    part(new THREE.BoxGeometry(0.96, 0.05, 0.52), dark, [0, 1.335, 0]),
    part(new THREE.BoxGeometry(0.02, 0.95, 0.005), dark, [0, 0.72, 0.232]),
  ];
}

export function buildRoadside(roadside) {
  const group = new THREE.Group();
  if (!roadside) return group;
  const options = { castShadow: false, range: LOOK.range };
  if (roadside.mirrors.length > 0) group.add(placeInstances(mirrorParts(), roadside.mirrors, options));
  if (roadside.boxes.length > 0) group.add(placeInstances(boxParts(), roadside.boxes, options));
  return group;
}
