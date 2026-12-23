// 規則見 docs/技術規範.md 第 9 節第 217 條：一張圖集、一份網格畫完所有路邊野生植物（每株選一格）；落葉同一套，貼著地形鋪。
import * as THREE from "three";
import { extendShader, injectInstead } from "../shaderInject.js";
import { smallerPath } from "../quality.js";
import { placeInstances } from "./instances.js";
import { spreadOnGround } from "./groundLift.js";
import { fadeBand, leafMaterial, NEAR_ONLY, PLANT_BAYER, fadeVertex } from "./plantMaterials.js";
import { loadTexture } from "./textureLoad.js";
import { PLANT_LOD, PLANT_LOOK } from "./treeConfig.js";

const glsl = (value) => value.toFixed(4);

function atlasTexture(path, colour) {
  const { texture } = loadTexture(smallerPath(path, "models"), "山林路邊植物");
  texture.colorSpace = colour ? THREE.SRGBColorSpace : THREE.NoColorSpace;
  texture.anisotropy = PLANT_LOOK.anisotropy;
  return texture;
}

const atlasMaps = ({ atlas, relief }) => ({ leaves: atlasTexture(atlas, true), ...(relief ? { leavesNormal: atlasTexture(relief, false) } : {}) });

const cellUv = ([columns, rows], inset) => `#include <uv_vertex>
{
  float atlasCell = floor(instanceLayer + 0.5);
  vec2 atlasSpot = vec2(mod(atlasCell, ${glsl(columns)}), ${glsl(rows - 1)} - floor(atlasCell / ${glsl(columns)}));
  vec2 atlasUv = (clamp(uv, ${glsl(inset)}, ${glsl(1 - inset)}) + atlasSpot) / vec2(${glsl(columns)}, ${glsl(rows)});
  vMapUv = atlasUv;
  #ifdef USE_NORMALMAP
  vNormalMapUv = atlasUv;
  #endif
}`;

const withCells = (material, grid, inset, key) => extendShader(material, `atlas-cell-${key}`, (shader) => {
  shader.vertexShader = injectInstead(`attribute float instanceLayer;\n${shader.vertexShader}`, "#include <uv_vertex>", cellUv(grid, inset));
});

function gridRows(across, up, corner) {
  const cells = Array.from({ length: across * up }, (_, index) => [index % across, Math.floor(index / across)]);
  return cells.flatMap(([i, k]) => [[i, k], [i + 1, k], [i + 1, k + 1], [i, k], [i + 1, k + 1], [i, k + 1]].map(([a, b]) => corner(a / across, b / up)));
}

function geometryOf(rows) {
  const geometry = new THREE.BufferGeometry();
  const set = (name, size) => geometry.setAttribute(name, new THREE.Float32BufferAttribute(rows.flatMap((row) => row[name]), size));
  set("position", 3);
  set("normal", 3);
  set("color", 3);
  set("uv", 2);
  return geometry;
}

function plantCards({ cards, across, up, bend, rootShade, shadeTo, outward }) {
  const rows = Array.from({ length: cards }, (_, card) => {
    const turn = (card / cards) * Math.PI;
    const [c, s] = [Math.cos(turn), Math.sin(turn)];
    return gridRows(across, up, (u, v) => {
      const [along, off] = [u - 0.5, bend * (1 - (2 * u - 1) ** 2) * (0.4 + v)];
      const [x, z] = [along * c - off * s, along * s + off * c];
      const shade = rootShade + (1 - rootShade) * Math.min(1, v / shadeTo);
      const normal = new THREE.Vector3(x * outward * 2, 1, z * outward * 2).normalize();
      return { position: [x, v, z], normal: normal.toArray(), color: [shade, shade, shade], uv: [u, v] };
    });
  });
  return geometryOf(rows.flat());
}

export function buildThicket(spots, spec) {
  const band = fadeBand(spec.range, spec.fade);
  const material = withCells(leafMaterial({ textures: atlasMaps(spec) }, band), spec.grid, spec.card.inset, "thicket");
  return placeInstances([{ geometry: plantCards(spec.card), material, tinted: true, loaded: true, layered: true }], spots, { range: spec.range, sectors: spec.sectors });
}

function litterMaterial(spec) {
  const { leaves, leavesNormal } = atlasMaps(spec);
  const base = new THREE.MeshStandardMaterial({ map: leaves, normalMap: leavesNormal, alphaTest: PLANT_LOOK.leafAlphaTest, alphaToCoverage: PLANT_LOD.alphaToCoverage, roughness: PLANT_LOOK.leafRoughness, polygonOffset: true, polygonOffsetFactor: -2, polygonOffsetUnits: -2 });
  const faded = extendShader(base, "hill-litter", (shader) => {
    shader.vertexShader = injectInstead(`varying float vPlantFade;\n${shader.vertexShader}`, "#include <begin_vertex>", `#include <begin_vertex>\n${fadeVertex(fadeBand(spec.range, spec.fade))}`);
    shader.fragmentShader = injectInstead(injectInstead(shader.fragmentShader, "#include <common>", `#include <common>\nvarying float vPlantFade;\n${PLANT_BAYER}`), "#include <clipping_planes_fragment>", `#include <clipping_planes_fragment>\n${NEAR_ONLY}`);
  });
  const celled = withCells(faded, spec.grid, 0, "litter");
  spreadOnGround(celled);
  return celled;
}

export function buildLitter(spots, spec) {
  const flat = geometryOf(gridRows(spec.steps, spec.steps, (u, v) => ({ position: [u - 0.5, 0, 0.5 - v], normal: [0, 1, 0], color: [1, 1, 1], uv: [u, v] })));
  return placeInstances([{ geometry: flat, material: litterMaterial(spec), tinted: true, loaded: true, layered: true }], spots, { range: spec.range });
}
