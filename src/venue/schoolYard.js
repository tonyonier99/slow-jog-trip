import * as THREE from "three";
import { beam, box, plate, post, posed } from "../city/landmarkParts.js";
import { FLAG_STAND, LAWN_KERB } from "./schoolFrontConfig.js";
import { EDGE } from "./edgeConfig.js";
import { FLAG } from "./venueKitConfig.js";

// 規則見 docs/技術規範.md 第 9 節第 94、99 條（校內升旗台）。
function stepPieces([width, height, depth]) {
  const { count, tread } = FLAG_STAND.steps;
  const rise = height / count;
  return Array.from({ length: count - 1 }, (_, index) => {
    const out = (count - 1 - index) * tread;
    return box("concrete", [width, rise * (index + 1), out], [0, 0, depth / 2 + out / 2]);
  });
}

function polePieces(top) {
  const { poles, pole, collar, finial, halyard } = FLAG_STAND;
  return poles.flatMap(({ x, tall }) => [
    post("white", pole.base, tall, [x, top, 0], pole.sides, pole.top),
    post("concrete", collar.radius, collar.height, [x, top, 0], collar.sides),
    post("bannerGold", finial.radius, finial.height, [x, top + tall, 0], finial.sides, finial.top),
    box("white", [halyard.width, tall - halyard.cleat, halyard.width], [x + halyard.out, top + halyard.cleat, 0]),
  ]);
}

export function flagStandPieces({ at, yaw }) {
  const { podium, slab } = FLAG_STAND;
  const [width, height, depth] = podium;
  const local = [
    box("wallGrey", podium, [0, 0, 0]),
    box("tile", [width + slab.out * 2, slab.thick, depth + slab.out * 2], [0, height, 0]),
    ...stepPieces(podium),
    ...polePieces(height + slab.thick),
  ];
  return local.map((item) => posed(item, { yaw, at: [at[0], 0, at[1]] }));
}

function clothPieces({ at, yaw }) {
  const { podium, slab, poles, cloth } = FLAG_STAND;
  const base = podium[1] + slab.thick;
  return poles.filter((item) => item.flag).map(({ x, tall }) => posed(plate("flag", cloth.size, [x + cloth.size[0] / 2 + cloth.gap, base + tall - cloth.drop - cloth.size[1] / 2, 0]), { yaw, at: [at[0], 0, at[1]] }));
}

export function flagCloths(stands) {
  const pieces = stands.flatMap(clothPieces);
  if (pieces.length === 0) return [];
  const map = new THREE.TextureLoader().load(FLAG.url);
  map.colorSpace = THREE.SRGBColorSpace;
  const material = new THREE.MeshStandardMaterial({ map, roughness: 0.85, side: THREE.DoubleSide });
  return pieces.map(({ geometry }) => new THREE.Mesh(geometry, material));
}

export function flagStops({ at, yaw }) {
  const { podium, stops } = FLAG_STAND;
  const along = [Math.cos(yaw), -Math.sin(yaw)];
  const half = podium[0] / 2 - stops.radius;
  return stops.shares.map((share) => ({ x: at[0] + along[0] * half * share, z: at[1] + along[1] * half * share, radius: stops.radius }));
}

const ringEdges = (ring) => ring.slice(0, -1).map((point, index) => [point, ring[index + 1]]);

export function lawnKerbPieces(venueId) {
  const { width, height } = LAWN_KERB;
  const lawns = (EDGE[venueId]?.areas ?? []).filter((area) => area.kind === "lawn");
  return lawns.flatMap(({ ring }) => ringEdges(ring).map(([a, b]) => beam("concrete", [a[0], height / 2, a[1]], [b[0], height / 2, b[1]], [width, height])));
}
