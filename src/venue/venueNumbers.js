import * as THREE from "three";
import { numberSpots } from "./trackMarks.js";
import { TRACK } from "./venueConfig.js";

const QUAD = Object.freeze([0, 1, 2, 0, 2, 3]);

function digitsMap(count) {
  const { pixels, font, ink } = TRACK.numbers;
  const canvas = document.createElement("canvas");
  [canvas.width, canvas.height] = [pixels * count, pixels];
  const context = canvas.getContext("2d");
  context.font = font;
  context.fillStyle = ink;
  context.textAlign = "center";
  context.textBaseline = "middle";
  Array.from({ length: count }, (_, index) => context.fillText(String(index + 1), pixels * (index + 0.5), pixels / 2));
  const map = new THREE.CanvasTexture(canvas);
  map.colorSpace = THREE.SRGBColorSpace;
  map.anisotropy = TRACK.numbers.anisotropy;
  return map;
}

function corners({ x, z, heading: [fx, fz] }) {
  const { size, wide } = TRACK.numbers;
  const [rx, rz] = [-fz, fx];
  const at = (ahead, right) => [x + fx * ahead * (size / 2) + rx * right * (wide / 2), TRACK.numbers.lift, z + fz * ahead * (size / 2) + rz * right * (wide / 2)];
  return [at(-1, -1), at(-1, 1), at(1, 1), at(1, -1)];
}

export function laneNumbers(track, chute) {
  const spots = numberSpots(track, chute);
  const cell = 1 / track.lanes;
  const geometry = new THREE.BufferGeometry();
  geometry.setAttribute("position", new THREE.Float32BufferAttribute(spots.flatMap((spot) => corners(spot).flat()), 3));
  geometry.setAttribute("uv", new THREE.Float32BufferAttribute(spots.flatMap(({ lane }) => [(lane - 1) * cell, 0, lane * cell, 0, lane * cell, 1, (lane - 1) * cell, 1]), 2));
  geometry.setIndex(spots.flatMap((_, index) => QUAD.map((corner) => index * 4 + corner)));
  geometry.computeVertexNormals();
  const material = new THREE.MeshStandardMaterial({ map: digitsMap(track.lanes), transparent: true, depthWrite: false, roughness: 0.8, side: THREE.DoubleSide, polygonOffset: true, polygonOffsetFactor: -3, polygonOffsetUnits: -3 });
  const mesh = new THREE.Mesh(geometry, material);
  mesh.receiveShadow = true;
  return mesh;
}
