import * as THREE from "three";
import { mergeGeometries } from "three/addons/utils/BufferGeometryUtils.js";
import { extendShader, injectAfter } from "../shaderInject.js";
import { PLANT_BAYER } from "../city/plantMaterials.js";
import { frondGeometry, leafCardMaterial } from "../city/palmFronds.js";
import { LEAF_CARDS } from "../city/palmFrondConfig.js";
import { coconutMaterial, coconutPieces } from "./coconutPalms.js";
import { fanPalmMaterial, fanPalmPieces } from "./venuePalms.js";
import { PALM_LOD } from "./palmConfig.js";
import { setSpan } from "../drawSpan.js";
import { CITY } from "../city/cityConfig.js";

// 規則見 docs/技術規範.md 第 9 節第 70 條。
const LEVELS = Object.freeze(["near", "far"]);
// 規則見 docs/技術規範.md 第 9 節第 103 條（CITY.palmShadowReach 沒設就照 PALM_LOD.shadowReach）。
const SHADOW_REACH = CITY.palmShadowReach ?? PALM_LOD.shadowReach;
// 規則見 docs/技術規範.md 第 9 節第 117 條（CITY.palmFarRange 沒設就照舊）。
const FAR_RANGE = CITY.palmFarRange ?? Infinity;
const FADE = `vPalmFade = smoothstep(${(PALM_LOD.near - PALM_LOD.band).toFixed(1)}, ${PALM_LOD.near.toFixed(1)}, distance(aPalmRoot, cameraPosition.xz));`;
const KEEP = Object.freeze({ near: "if (vPalmFade > plantBayer(gl_FragCoord.xy)) discard;", far: "if (vPalmFade <= plantBayer(gl_FragCoord.xy)) discard;" });

function faded(material, level) {
  return extendShader(material, `palm-${level}`, (shader) => {
    const vertex = injectAfter(shader.vertexShader, "#include <common>", "attribute vec2 aPalmRoot;\nvarying float vPalmFade;");
    shader.vertexShader = injectAfter(vertex, "#include <begin_vertex>", FADE);
    const fragment = injectAfter(shader.fragmentShader, "#include <common>", `varying float vPalmFade;\n${PLANT_BAYER}`);
    shader.fragmentShader = injectAfter(fragment, "#include <clipping_planes_fragment>", KEEP[level]);
  });
}

function rooted(geometry, root) {
  const count = geometry.getAttribute("position").count;
  const indexed = geometry.index ? geometry : geometry.setIndex(Array.from({ length: count }, (_, corner) => corner));
  return indexed.setAttribute("aPalmRoot", new THREE.Float32BufferAttribute(Array.from({ length: count }, () => root).flat(), 2));
}

function trunkGeometry({ position, color }) {
  const geometry = new THREE.BufferGeometry();
  geometry.setAttribute("position", new THREE.Float32BufferAttribute(position, 3));
  geometry.setAttribute("color", new THREE.Float32BufferAttribute(color, 3));
  geometry.computeVertexNormals();
  return geometry;
}

function lodMesh(pieces, material) {
  const geometry = mergeGeometries(pieces.map(({ geometry, root }) => rooted(geometry, root)));
  const spans = pieces.reduce((list, { geometry }) => [...list, { start: (list.at(-1)?.end ?? 0), end: (list.at(-1)?.end ?? 0) + geometry.index.count }], []);
  const full = Uint32Array.from(geometry.index.array);
  geometry.setIndex(new THREE.BufferAttribute(new Uint32Array(full.length), 1));
  const mesh = new THREE.Mesh(geometry, material);
  mesh.castShadow = true;
  mesh.receiveShadow = true;
  return { mesh, spans, full };
}

function chosenPalms(roots, player, level) {
  const order = roots.map(([x, z], palm) => ({ distance: Math.hypot(x - player.x, z - player.z), palm })).sort((a, b) => a.distance - b.distance);
  const reach = PALM_LOD.near + PALM_LOD.margin;
  const inner = PALM_LOD.near - PALM_LOD.band - PALM_LOD.margin;
  return order.filter(({ distance }) => (level === "near" ? distance < reach : distance > inner && distance < FAR_RANGE));
}

function refill(slot, player) {
  const index = slot.mesh.geometry.index;
  const counts = chosenPalms(slot.roots, player, slot.level).reduce(
    (total, { palm, distance }) => {
      const { start, end } = slot.spans[palm];
      index.array.set(slot.full.subarray(start, end), total.used);
      const used = total.used + end - start;
      return { used, shadowed: distance < SHADOW_REACH ? used : total.shadowed };
    },
    { used: 0, shadowed: 0 },
  );
  index.needsUpdate = true;
  return counts;
}

function drawn(slot) {
  const { mesh } = slot;
  const state = { used: 0, shadowed: 0 };
  mesh.onBeforeRender = () => setSpan(mesh.geometry, 0, state.used);
  mesh.onBeforeShadow = (renderer, object, camera, shadowCamera) => setSpan(mesh.geometry, 0, shadowCamera.isOrthographicCamera ? state.shadowed : state.used);
  return { ...slot, state };
}

function levelMeshes(fans, coconuts, level) {
  const fanPieces = fanPalmPieces(fans, level);
  const coconutParts = coconutPieces(coconuts, level);
  const trunks = [...fanPieces, ...coconutParts].map((piece) => ({ root: piece.root, geometry: trunkGeometry(piece) }));
  const trunkMaterial = fans.length > 0 ? fanPalmMaterial() : coconutMaterial();
  const cards = coconutParts.map((piece) => ({ root: piece.root, geometry: frondGeometry([piece.crown], LEAF_CARDS.frond) }));
  const slots = [lodMesh(trunks, faded(trunkMaterial, level)), ...(cards.length > 0 ? [lodMesh(cards, faded(leafCardMaterial(LEAF_CARDS.frond), level))] : [])];
  return slots.map((slot) => drawn({ ...slot, roots: slot === slots[0] ? trunks.map((piece) => piece.root) : cards.map((piece) => piece.root), level }));
}

export function createPalmGrove(fans, coconuts) {
  const group = new THREE.Group();
  if (fans.length + coconuts.length === 0) return { group, follow: () => {} };
  const slots = LEVELS.flatMap((level) => levelMeshes(fans, coconuts, level));
  group.add(...slots.map((slot) => slot.mesh));
  let from = null;
  return {
    group,
    follow(player) {
      if (from && Math.hypot(player.x - from.x, player.z - from.z) < PALM_LOD.refreshStep) return;
      from = { x: player.x, z: player.z };
      slots.forEach((slot) => Object.assign(slot.state, refill(slot, player)));
    },
  };
}
