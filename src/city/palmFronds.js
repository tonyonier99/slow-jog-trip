// 規則見 docs/技術規範.md 第 9 節第 59 條（棕櫚類的羽狀葉用葉片卡）。
import * as THREE from "three";
import { hash } from "./planMath.js";
import { injectAfter } from "../shaderInject.js";
import { LEAF_CARDS, LEAF_COVERAGE } from "./palmFrondConfig.js";

const TAU = 2 * Math.PI;
const GOLDEN = Math.PI * (3 - Math.sqrt(5));
const between = ([low, high], share) => low + (high - low) * share;
const add = (a, b, scale = 1) => [a[0] + b[0] * scale, a[1] + b[1] * scale, a[2] + b[2] * scale];

const textures = new Map();
function cardTexture(card) {
  if (!textures.has(card.texture)) {
    const texture = new THREE.TextureLoader().load(card.texture);
    texture.colorSpace = THREE.SRGBColorSpace;
    texture.anisotropy = card.anisotropy;
    textures.set(card.texture, texture);
  }
  return textures.get(card.texture);
}

function frondFrame(index, count, seed, crown) {
  const azimuth = index * GOLDEN + hash(seed, 4) * TAU;
  const share = index / Math.max(1, count - 1);
  const elevation = (between(crown.elevationDeg, share) * Math.PI) / 180;
  const out = [Math.cos(azimuth), 0, Math.sin(azimuth)];
  return { out, elevation, share, side: [-Math.sin(azimuth), 0, Math.cos(azimuth)] };
}

function rachisAt(top, frame, length, droop, share) {
  const along = [frame.out[0] * Math.cos(frame.elevation), Math.sin(frame.elevation), frame.out[2] * Math.cos(frame.elevation)];
  return add(add(top, along, length * share), [0, -1, 0], droop * length * share * share);
}

function oneFrond(sink, top, frame, { crown, card }, tint) {
  const length = between(crown.length, tint.roll);
  const half = length * card.halfWidth;
  const first = sink.position.length / 3;
  const segments = crown.segments;
  for (let step = 0; step <= segments; step += 1) {
    const share = step / segments;
    const spine = rachisAt(top, frame, length, crown.droop, share);
    const sideOf = (sign) => add(add(spine, frame.side, sign * half), [0, -1, 0], half * crown.hang);
    [sideOf(-1), spine, sideOf(1)].forEach((point, column) => {
      sink.position.push(...point);
      sink.uv.push(column === 1 ? card.rachisU : column / 2, share);
      sink.color.push(tint.color.r, tint.color.g, tint.color.b);
    });
  }
  for (let step = 0; step < segments; step += 1) {
    const [low, high] = [first + step * 3, first + (step + 1) * 3];
    [0, 1].forEach((column) => sink.index.push(low + column, low + column + 1, high + column + 1, low + column, high + column + 1, high + column));
  }
}

function frondTint(card, crown, frame, salt) {
  const color = new THREE.Color(card.young).lerp(new THREE.Color(card.old), frame.share * frame.share);
  return { color: color.multiplyScalar(card.gain * (1 - crown.jitter / 2 + crown.jitter * hash(salt, 7))), roll: hash(salt, 5) };
}

const UNFLIPPED_NORMAL = "normal = normalize(vNormal);";
const KEEP_COVERAGE = `
{
  vec2 texels = vMapUv * vec2(textureSize(map, 0));
  float lod = log2(max(max(length(dFdx(texels)), length(dFdy(texels))), 1.0));
  diffuseColor.a *= 1.0 + lod * ${LEAF_COVERAGE.toFixed(3)};
}`;

export function frondGeometry(crowns, card) {
  const sink = { position: [], uv: [], color: [], index: [] };
  crowns.forEach(({ top, seed, crown }) => {
    for (let index = 0; index < crown.fronds; index += 1) {
      const frame = frondFrame(index, crown.fronds, seed + index, crown);
      oneFrond(sink, top, frame, { crown, card }, frondTint(card, crown, frame, seed * 97 + index * 13));
    }
  });
  const geometry = new THREE.BufferGeometry();
  geometry.setAttribute("position", new THREE.Float32BufferAttribute(sink.position, 3));
  geometry.setAttribute("uv", new THREE.Float32BufferAttribute(sink.uv, 2));
  geometry.setAttribute("color", new THREE.Float32BufferAttribute(sink.color, 3));
  geometry.setIndex(sink.index);
  geometry.setAttribute("normal", new THREE.Float32BufferAttribute(sink.position.map((_, index) => (index % 3 === 1 ? 1 : 0)), 3));
  return geometry;
}

export function leafCardMaterial(card) {
  const material = new THREE.MeshStandardMaterial({ map: cardTexture(card), vertexColors: true, alphaTest: card.alphaTest, side: THREE.DoubleSide, roughness: card.roughness });
  material.onBeforeCompile = (shader) => {
    shader.fragmentShader = injectAfter(injectAfter(shader.fragmentShader, "#include <map_fragment>", KEEP_COVERAGE), "#include <normal_fragment_begin>", UNFLIPPED_NORMAL);
  };
  material.customProgramCacheKey = () => "leaf-card";
  return material;
}

export function leafCardMesh(crowns, kind) {
  const card = LEAF_CARDS[kind];
  const mesh = new THREE.Mesh(frondGeometry(crowns, card), leafCardMaterial(card));
  mesh.castShadow = true;
  mesh.receiveShadow = true;
  return mesh;
}
