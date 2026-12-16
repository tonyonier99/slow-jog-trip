import * as THREE from "three";
import { extendShader, injectAfter } from "../shaderInject.js";
import { WATERSIDE } from "./watersideConfig.js";

const FULL_TURN = Math.PI * 2;
const INK = Object.freeze({ pit: "#fff", land: "#000", decked: "#f0f" });
const CHANNEL = Object.freeze({ ground: "r", road: "g" });
const CHANNELS_KEPT = 2;
const CHANNELS_READ = 4;
const NO_SHIFT = Object.freeze([0, 0]);

function strokeAll(context, pieces, width, cap) {
  context.lineWidth = width;
  context.lineCap = cap;
  context.beginPath();
  pieces.forEach(([a, b]) => {
    context.moveTo(a[0], a[1]);
    context.lineTo(b[0], b[1]);
  });
  context.stroke();
}

function fillRings(context, rings) {
  rings.forEach((ring) => {
    context.beginPath();
    ring.forEach(([x, z], index) => (index === 0 ? context.moveTo(x, z) : context.lineTo(x, z)));
    context.closePath();
    context.fill();
  });
}

function drawPits(context, { water, seams }) {
  context.fillStyle = INK.pit;
  context.strokeStyle = INK.pit;
  fillRings(context, water.pools.filter((pool) => !pool.sea).map(({ ring }) => ring));
  strokeAll(context, water.streams.filter((stream) => !stream.wash).map(({ a, b }) => [a, b]), water.half * 2, "butt");
  strokeAll(context, seams.map(({ a, b }) => [a, b]), WATERSIDE.seamWidth, "butt");
  seams.filter((seam) => seam.joint).forEach(({ joint }) => {
    context.beginPath();
    context.arc(joint[0], joint[1], water.half, 0, FULL_TURN);
    context.fill();
  });
}

function drawLand(context, { fills, spans }) {
  context.fillStyle = INK.land;
  fillRings(context, fills);
  context.globalCompositeOperation = "multiply";
  context.strokeStyle = INK.decked;
  spans.forEach((span) => strokeAll(context, span.beams.map(({ a, b }) => [a, b]), span.half * 2, "round"));
  context.globalCompositeOperation = "source-over";
}

function maskTexture(context, size) {
  const pixels = context.getImageData(0, 0, size, size).data;
  const data = new Uint8Array(size * size * CHANNELS_KEPT);
  for (let pixel = 0; pixel < size * size; pixel += 1) {
    data[pixel * CHANNELS_KEPT] = pixels[pixel * CHANNELS_READ];
    data[pixel * CHANNELS_KEPT + 1] = pixels[pixel * CHANNELS_READ + 1];
  }
  const texture = new THREE.DataTexture(data, size, size, THREE.RGFormat);
  texture.minFilter = THREE.LinearFilter;
  texture.magFilter = THREE.LinearFilter;
  texture.colorSpace = THREE.NoColorSpace;
  texture.needsUpdate = true;
  return texture;
}

export function createPitMask(waterside, side, centre = NO_SHIFT) {
  if (waterside.banks.length === 0) return { texture: null, side, centre };
  const size = WATERSIDE.maskSize;
  const canvas = document.createElement("canvas");
  [canvas.width, canvas.height] = [size, size];
  const context = canvas.getContext("2d", { willReadFrequently: true });
  context.fillStyle = INK.land;
  context.fillRect(0, 0, size, size);
  context.setTransform(size / side, 0, 0, size / side, size / 2 - (centre[0] * size) / side, size / 2 - (centre[1] * size) / side);
  drawPits(context, waterside);
  drawLand(context, waterside);
  return { texture: maskTexture(context, size), side, centre };
}

const shifted = (centre) => centre[0] !== 0 || centre[1] !== 0;
const WORLD_XZ = "(modelMatrix * vec4(transformed, 1.0)).xz";
const FRAMED_SPOT = `(${WORLD_XZ} - uPitFrame.xy) / uPitFrame.z + 0.5`;
const pitSpot = (pits) => (shifted(pits.centre) ? FRAMED_SPOT : `${WORLD_XZ} / ${pits.side.toFixed(1)} + 0.5`);
const pitHead = (pits) => (shifted(pits.centre) ? "varying vec2 vPit;\nuniform vec3 uPitFrame;" : "varying vec2 vPit;");

export function cutPits(material, pits, layer) {
  if (!pits.texture) return material;
  const cut = `if (texture2D(uPitMask, vPit).${CHANNEL[layer]} > ${WATERSIDE.maskCut.toFixed(2)}) discard;`;
  return extendShader(material, shifted(pits.centre) ? `pit-${layer}@framed` : `pit-${layer}`, (shader) => {
    shader.uniforms.uPitMask = { value: pits.texture };
    shader.uniforms.uPitFrame = { value: new THREE.Vector3(pits.centre[0], pits.centre[1], pits.side) };
    shader.vertexShader = injectAfter(injectAfter(shader.vertexShader, "#include <common>", pitHead(pits)), "#include <begin_vertex>", `vPit = ${pitSpot(pits)};`);
    shader.fragmentShader = injectAfter(injectAfter(shader.fragmentShader, "#include <common>", "varying vec2 vPit;\nuniform sampler2D uPitMask;"), "#include <clipping_planes_fragment>", cut);
  });
}

export function cutMeshes(root, pits, layer) {
  const cuts = new Map();
  root.traverse((node) => {
    if (!node.isMesh) return;
    if (!cuts.has(node.material)) cuts.set(node.material, cutPits(node.material, pits, layer));
    node.material = cuts.get(node.material);
  });
  return root;
}
