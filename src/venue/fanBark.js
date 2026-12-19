import * as THREE from "three";
import { QUALITY } from "../quality.js";
import { CITY } from "../city/cityConfig.js";
import { FAN_BARK, FAN_PALM } from "./palmConfig.js";
import { trunkShape } from "./venuePalms.js";

// 規則見 docs/技術規範.md 第 9 節第 94 條：扇葉棕櫚樹幹用樹皮貼圖（bark_014，ambientCG CC0）；FAN_BARK 沒列這個場地就不畫（樹幹照舊畫在 venuePalms.js）。
const TAU = 2 * Math.PI;

function ringPoints(centre, radius, sides) {
  return Array.from({ length: sides + 1 }, (_, side) => {
    const angle = (side / sides) * TAU;
    return [centre[0] + Math.cos(angle) * radius, centre[1], centre[2] + Math.sin(angle) * radius, Math.cos(angle), Math.sin(angle)];
  });
}

function trunkInto(sink, base, seed, { sides, meters, rings }) {
  const { axis, radii } = trunkShape(base, seed, rings);
  const first = sink.position.length / 3;
  axis.forEach((centre, ring) => {
    ringPoints(centre, radii[ring], sides).forEach(([x, y, z, nx, nz], side) => {
      sink.position.push(x, y, z);
      sink.normal.push(nx, 0, nz);
      sink.uv.push(((side / sides) * TAU * radii[0]) / meters, y / meters);
    });
  });
  const row = sides + 1;
  for (let ring = 0; ring < axis.length - 1; ring += 1) {
    for (let side = 0; side < sides; side += 1) {
      const [a, b] = [first + ring * row + side, first + (ring + 1) * row + side];
      sink.index.push(a, b, b + 1, a, b + 1, a + 1);
    }
  }
}

export function buildFanBark(spots, textures) {
  const group = new THREE.Group();
  const bark = FAN_BARK[CITY.venue];
  if (!bark || spots.length === 0) return group;
  const sides = QUALITY.id === "low" ? bark.lowSides : FAN_PALM.trunk.sides;
  const sink = { position: [], normal: [], uv: [], index: [] };
  spots.forEach((base, index) => trunkInto(sink, base, index + 1, { sides, meters: bark.meters, rings: bark.rings }));
  const geometry = new THREE.BufferGeometry();
  ["position", "normal"].forEach((name) => geometry.setAttribute(name, new THREE.Float32BufferAttribute(sink[name], 3)));
  geometry.setAttribute("uv", new THREE.Float32BufferAttribute(sink.uv, 2));
  geometry.setIndex(sink.index);
  const material = new THREE.MeshStandardMaterial({ ...textures.set(bark.texture), color: new THREE.Color(FAN_PALM.trunk.color).multiplyScalar(bark.gain), roughness: bark.roughness });
  const mesh = new THREE.Mesh(geometry, material);
  mesh.castShadow = true;
  mesh.receiveShadow = true;
  return group.add(mesh);
}
