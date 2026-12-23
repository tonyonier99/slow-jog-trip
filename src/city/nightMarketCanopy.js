import * as THREE from "three";
import { mergeGeometries } from "three/addons/utils/BufferGeometryUtils.js";
import { flatShape } from "./cityGeometry.js";
import { pushBox } from "./detailBuffers.js";
import { hash } from "./planMath.js";
import { postsAlong, shedEdges } from "./nightMarketPlan.js";

// 規則見 docs/技術規範.md 第 9 節第 60、201 條：政府資料裡貼著文華路的一層鐵架外框畫成騎樓外的鐵皮雨棚（推測）。
const tone = (hex) => new THREE.Color(hex);
const TUBE = Object.freeze({ half: 0.6, drop: 0.07, lift: 0.04, casing: 0xa9adaf, from: -1.2, to: -1.1, color: 0xf4f6ff, inside: 1.4 });

function pushEdgeKit(parts, edge, sheds, banner) {
  const along = [(edge.b[0] - edge.a[0]) / edge.length, (edge.b[1] - edge.a[1]) / edge.length];
  const frame = { origin: edge.a, along, out: edge.out };
  postsAlong(edge, sheds).forEach(({ s }) => pushBox(parts.body, frame, [s - sheds.post / 2, s + sheds.post / 2], [0, sheds.height], [-sheds.post / 2, sheds.post / 2], tone(sheds.under)));
  pushBox(parts.body, frame, [0, edge.length], [sheds.height - sheds.edgeLift, sheds.height + sheds.slab], [-0.05, 0.05], tone(sheds.color));
  const tubes = Math.floor(edge.length / banner.every);
  for (let index = 0; index < tubes; index += 1) {
    const s = (index + 0.5) * banner.every;
    pushBox(parts.glow, frame, [s - TUBE.half, s + TUBE.half], [sheds.height - TUBE.drop, sheds.height - TUBE.lift], [TUBE.from, TUBE.to], tone(TUBE.color));
    const hang = { origin: [frame.origin[0] + along[0] * (s + banner.every / 2) - frame.out[0] * TUBE.inside, frame.origin[1] + along[1] * (s + banner.every / 2) - frame.out[1] * TUBE.inside], along: frame.out, out: along };
    const seed = index * 31 + Math.round(edge.a[1] * 7);
    const wide = banner.width * (banner.scale[0] + (banner.scale[1] - banner.scale[0]) * hash(seed, 286));
    const y = [sheds.height - banner.drop - wide / banner.ratio, sheds.height - banner.drop];
    const paint = parts.signs.pick(hash(seed, 287) < banner.cloth ? "cloths" : "small", seed);
    pushBox(parts.body, hang, [-wide / 2, wide / 2], y, [-TUBE.lift + 0.005, TUBE.lift - 0.005], tone(TUBE.casing));
    parts.write({ frame: hang, s: [-wide / 2, wide / 2], y, t: TUBE.lift, ...paint });
    parts.write({ frame: { ...hang, along: [-hang.along[0], -hang.along[1]], out: [-hang.out[0], -hang.out[1]] }, s: [-wide / 2, wide / 2], y, t: TUBE.lift, ...paint });
  }
}

export function buildMarketCanopies(sheds, roads, look, parts) {
  const { rings, edges } = shedEdges(sheds, roads, look);
  if (rings.length === 0) return null;
  edges.forEach((edge) => pushEdgeKit(parts, edge, look.sheds, look.signs.banner));
  const roof = mergeGeometries(rings.map((ring) => flatShape(ring, look.sheds.height)));
  const mesh = new THREE.Mesh(roof, new THREE.MeshStandardMaterial({ color: look.sheds.color, roughness: 0.55, metalness: 0.35, side: THREE.DoubleSide }));
  mesh.receiveShadow = true;
  mesh.castShadow = true;
  return mesh;
}
