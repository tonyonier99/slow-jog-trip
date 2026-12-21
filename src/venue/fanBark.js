import * as THREE from "three";
import { QUALITY } from "../quality.js";
import { CITY } from "../city/cityConfig.js";
import { FAN_BARK, FAN_PALM, PALM_LOD } from "./palmConfig.js";
import { hash } from "../city/planMath.js";
import { setSpan } from "../drawSpan.js";
import { fanZoneOf, trunkShape } from "./venuePalms.js";

// 規則見 docs/技術規範.md 第 9 節第 94 條：扇葉棕櫚樹幹用樹皮貼圖（bark_014，ambientCG CC0）；FAN_BARK 沒列這個場地就不畫（樹幹照舊畫在 venuePalms.js）。
const TAU = 2 * Math.PI;

function ringPoints(centre, radius, sides) {
  return Array.from({ length: sides + 1 }, (_, side) => {
    const angle = (side / sides) * TAU;
    return [centre[0] + Math.cos(angle) * radius, centre[1], centre[2] + Math.sin(angle) * radius, Math.cos(angle), Math.sin(angle)];
  });
}

// 規則見 docs/技術規範.md 第 9 節第 173 條（框到的樹幹整體壓暗、每圈深淺不一、近地面髒）。
const PLAIN = Object.freeze([1, 1, 1]);

function toneOf(zone, seed, ring, share) {
  if (!zone?.bark) return PLAIN;
  const { tint, mottle, footShade: [reach, shade] } = zone.bark;
  const dirt = share < reach ? 1 - shade * (1 - share / reach) : 1;
  const level = (1 - mottle * hash(seed * 97 + ring, 5)) * dirt;
  return tint.map((channel) => channel * level);
}

function trunkInto(sink, base, seed, { sides, meters, rings }) {
  const { axis, radii } = trunkShape(base, seed, rings);
  const zone = fanZoneOf(base);
  const first = sink.position.length / 3;
  axis.forEach((centre, ring) => {
    const tone = toneOf(zone, seed, ring, ring / (axis.length - 1));
    ringPoints(centre, radii[ring], sides).forEach(([x, y, z, nx, nz], side) => {
      sink.position.push(x, y, z);
      sink.normal.push(nx, 0, nz);
      sink.color.push(...tone);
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

function barkGeometry(spots, bark, sides) {
  const sink = { position: [], normal: [], color: [], uv: [], index: [] };
  const spans = spots.map((base, index) => {
    const start = sink.index.length;
    trunkInto(sink, base, index + 1, { sides, meters: bark.meters, rings: fanZoneOf(base)?.bark?.rings ?? bark.rings });
    return { root: [base[0], base[1]], start, end: sink.index.length };
  });
  const zoned = spots.some((base) => fanZoneOf(base)?.bark);
  const geometry = new THREE.BufferGeometry();
  ["position", "normal", ...(zoned ? ["color"] : [])].forEach((name) => geometry.setAttribute(name, new THREE.Float32BufferAttribute(sink[name], 3)));
  geometry.setAttribute("uv", new THREE.Float32BufferAttribute(sink.uv, 2));
  geometry.setIndex(new THREE.Uint32BufferAttribute(sink.index, 1));
  return { geometry, spans, zoned };
}

// 見 docs/技術規範.md 第 9 節第 176 條：FAN_BARK.lod 設了，精緻版樹幹跟樹冠同一套距離（CITY.palmFarRange 外不畫、CITY.palmShadowReach 外不投影）；沒設照舊全畫。
function barkFollower(mesh, spans) {
  const farRange = CITY.palmFarRange ?? Infinity;
  const shadowReach = CITY.palmShadowReach ?? PALM_LOD.shadowReach;
  const index = mesh.geometry.index;
  const full = Uint32Array.from(index.array);
  let state = { used: 0, shadowed: 0 };
  let from = null;
  mesh.onBeforeRender = () => setSpan(mesh.geometry, 0, state.used);
  mesh.onBeforeShadow = (renderer, object, camera, shadowCamera) => setSpan(mesh.geometry, 0, shadowCamera.isOrthographicCamera ? state.shadowed : state.used);
  return (player) => {
    if (from && Math.hypot(player.x - from.x, player.z - from.z) < PALM_LOD.refreshStep) return;
    from = { x: player.x, z: player.z };
    const near = spans.map((span) => ({ span, distance: Math.hypot(span.root[0] - player.x, span.root[1] - player.z) })).filter(({ distance }) => distance < farRange).sort((a, b) => a.distance - b.distance);
    state = near.reduce((total, { span, distance }) => {
      index.array.set(full.subarray(span.start, span.end), total.used);
      const used = total.used + span.end - span.start;
      return { used, shadowed: distance < shadowReach ? used : total.shadowed };
    }, { used: 0, shadowed: 0 });
    index.needsUpdate = true;
  };
}

export function createFanBark(spots, textures) {
  const group = new THREE.Group();
  const bark = FAN_BARK[CITY.venue];
  if (!bark || spots.length === 0) return { group, follow: () => {} };
  const sides = QUALITY.id === "low" ? bark.lowSides : FAN_PALM.trunk.sides;
  const { geometry, spans, zoned } = barkGeometry(spots, bark, sides);
  const material = new THREE.MeshStandardMaterial({ ...textures.set(bark.texture), color: new THREE.Color(FAN_PALM.trunk.color).multiplyScalar(bark.gain), roughness: bark.roughness, vertexColors: zoned });
  const mesh = new THREE.Mesh(geometry, material);
  mesh.castShadow = true;
  mesh.receiveShadow = true;
  group.add(mesh);
  if (!bark.lod || QUALITY.id === "low") return { group, follow: () => {} };
  return { group, follow: barkFollower(mesh, spans) };
}
