import * as THREE from "three";
import { TREE_LOOK } from "./cityConfig.js";
import { createFoliageMaterial, leafBlob } from "./foliage.js";
import { part } from "./instances.js";
import { hash } from "./planMath.js";
import { injectAfter, injectInstead } from "../shaderInject.js";
import { loadTexture } from "./textureLoad.js";
import { TREE_BARK, TREE_CARDS, TREE_LITTER, TREE_SHAPE as SHAPE } from "./treeConfig.js";
import { LEAF_GLOW, LEAF_LIGHT_HEAD, LEAF_TINT, LEAF_WORLD } from "./leafLight.js";

const { cards: CARDS } = TREE_LOOK;
const UP = new THREE.Vector3(0, 1, 0);
const SIDE = new THREE.Vector3(1, 0, 0);
const GOLDEN_TURN = Math.PI * (3 - Math.sqrt(5));
const CARD_CORNERS = Object.freeze([[-0.5, -0.5, 0, 0], [0.5, -0.5, 1, 0], [0.5, 0.5, 1, 1], [-0.5, 0.5, 0, 1]]);
const glsl = (value) => value.toFixed(4);
const between = ([low, high], share) => low + (high - low) * share;

const CARD_SHADE = `
#include <map_fragment>
diffuseColor.rgb = vec3( clamp( dot( diffuseColor.rgb, vec3( ${SHAPE.luma.map(glsl).join(", ")} ) ) / ${glsl(CARDS.meanLight)}, ${glsl(CARDS.detail[0])}, ${glsl(CARDS.detail[1])} ) );
diffuseColor.rgb *= mix( ${glsl(CARDS.underside)}, 1.0, smoothstep( ${SHAPE.undersideFade.map(glsl).join(", ")}, vCardUp ) );
diffuseColor.a *= 1.0 + ${glsl(CARDS.farBoost)} * smoothstep( ${glsl(CARDS.farFrom)}, ${glsl(CARDS.farTo)}, length( vViewPosition ) );
`;

function cardMaterial(map) {
  map.colorSpace = THREE.SRGBColorSpace;
  const material = new THREE.MeshStandardMaterial({ map, alphaTest: CARDS.alphaTest, alphaToCoverage: true, side: THREE.DoubleSide, roughness: SHAPE.cardRoughness });
  material.onBeforeCompile = (shader) => {
    const vertex = injectAfter(injectAfter(shader.vertexShader, "#include <common>", "varying float vCardUp;\nvarying vec3 vLeafWorld;"), "#include <begin_vertex>", LEAF_WORLD);
    shader.vertexShader = injectAfter(vertex, "#include <beginnormal_vertex>", "vCardUp = objectNormal.y;");
    const declared = injectAfter(shader.fragmentShader, "#include <common>", "varying float vCardUp;");
    const shaded = injectInstead(injectAfter(declared, "#include <common>", LEAF_LIGHT_HEAD), "#include <map_fragment>", `${CARD_SHADE}\n${LEAF_TINT}`);
    const lit = injectAfter(shaded, "#include <lights_fragment_end>", LEAF_GLOW);
    shader.fragmentShader = injectAfter(lit, "#include <normal_fragment_begin>", "normal = normalize( vNormal );");
  };
  material.customProgramCacheKey = () => "city-leaf-cards";
  return material;
}

function tiled(texture, colorSpace) {
  texture.colorSpace = colorSpace;
  texture.wrapS = texture.wrapT = THREE.RepeatWrapping;
  texture.repeat.set(...TREE_LOOK.barkRepeat);
  return texture;
}

function barkMaterial(map, normalMap) {
  const scale = new THREE.Vector2(TREE_BARK.normalScale, TREE_BARK.normalScale);
  return new THREE.MeshStandardMaterial({ map: tiled(map, THREE.SRGBColorSpace), normalMap: tiled(normalMap, THREE.NoColorSpace), normalScale: scale, color: TREE_LOOK.bark, roughness: SHAPE.barkRoughness });
}

const LITTER_SHADE = `
vec4 sampledDiffuseColor = texture2D( map, vLitterTile );
{
  float litterLuma = dot(sampledDiffuseColor.rgb, vec3(0.2126, 0.7152, 0.0722));
  diffuseColor.rgb *= mix(vec3(litterLuma), sampledDiffuseColor.rgb, ${glsl(TREE_LITTER.saturation)}) / ${glsl(TREE_LITTER.meanLuma)};
  float litterLeaf = smoothstep(${glsl(TREE_LITTER.leaf[0])}, ${glsl(TREE_LITTER.leaf[1])}, litterLuma);
  diffuseColor.a *= litterLeaf * (1.0 - smoothstep(${glsl(TREE_LITTER.soft)}, 1.0, length(vLitterRim)));
}`;

const LITTER_VARYINGS = "varying vec2 vLitterRim;\nvarying vec2 vLitterTile;";
const LITTER_VERTEX = `
vLitterRim = uv;
#ifdef USE_INSTANCING
vLitterTile = (modelMatrix * instanceMatrix * vec4(position, 1.0)).xz / ${glsl(TREE_LITTER.tile)};
#else
vLitterTile = (modelMatrix * vec4(position, 1.0)).xz / ${glsl(TREE_LITTER.tile)};
#endif`;

function litterMaterial(map) {
  map.colorSpace = THREE.SRGBColorSpace;
  map.wrapS = map.wrapT = THREE.RepeatWrapping;
  const material = new THREE.MeshStandardMaterial({ map, color: TREE_LITTER.tint, roughness: TREE_LITTER.roughness, transparent: true, depthWrite: false, polygonOffset: true, polygonOffsetFactor: -2, polygonOffsetUnits: -2 });
  material.onBeforeCompile = (shader) => {
    shader.vertexShader = injectAfter(injectAfter(shader.vertexShader, "#include <common>", LITTER_VARYINGS), "#include <begin_vertex>", LITTER_VERTEX);
    shader.fragmentShader = injectInstead(injectAfter(shader.fragmentShader, "#include <common>", LITTER_VARYINGS), "#include <map_fragment>", LITTER_SHADE);
  };
  material.customProgramCacheKey = () => "city-tree-litter";
  return material;
}

let shared = null;
let litterLook = null;

function sharedLook() {
  if (shared) return shared;
  const leaves = loadTexture(CARDS.texture, "樹葉卡");
  const bark = loadTexture(TREE_BARK.map, "樹皮");
  const barkNormal = loadTexture(TREE_BARK.normal, "樹皮凹凸");
  shared = { cards: cardMaterial(leaves.texture), bark: barkMaterial(bark.texture, barkNormal.texture), ready: Promise.all([leaves.ready, bark.ready, barkNormal.ready]).then(() => undefined) };
  return shared;
}

function sharedLitter() {
  if (litterLook) return litterLook;
  const litter = loadTexture(TREE_LITTER.texture, "落葉");
  litterLook = { material: litterMaterial(litter.texture), ready: litter.ready };
  return litterLook;
}

export const treeTexturesReady = () => Promise.all([shared?.ready, litterLook?.ready]).then(() => undefined);

export const litterParts = (crown) => (TREE_LITTER.enabled ? [part(litterDisc({ crown }), sharedLitter().material, [0, 0, 0])] : []);

const crownsOf = (kit) => kit.lumps.map(([size, x, y, z]) => ({ center: new THREE.Vector3(kit.crown * x, kit.trunk + kit.crown * y, kit.crown * z), radius: kit.crown * size }));

function buried(point, crowns, own, squash) {
  return crowns.some((other) => {
    if (other === own) return false;
    const offset = point.clone().sub(other.center);
    return Math.hypot(offset.x, offset.y / squash, offset.z) < other.radius * CARDS.buried;
  });
}

function cardAt(crown, index, count, seed, squash) {
  const height = 1 - (2 * (index + 0.5)) / count;
  const ring = Math.sqrt(1 - height * height);
  const out = new THREE.Vector3(Math.cos(index * GOLDEN_TURN) * ring, height, Math.sin(index * GOLDEN_TURN) * ring);
  const reach = crown.radius * between(TREE_CARDS.lift ?? CARDS.lift, hash(seed, 1));
  const at = crown.center.clone().add(new THREE.Vector3(out.x * reach, out.y * reach * squash, out.z * reach));
  const lean = new THREE.Vector3(hash(seed, 2) - 0.5, hash(seed, 3) - 0.5, hash(seed, 4) - 0.5).multiplyScalar(CARDS.tilt * 2);
  const facing = out.clone().add(lean).normalize();
  const across = new THREE.Vector3().crossVectors(facing, Math.abs(facing.y) > 0.9 ? SIDE : UP).normalize().applyAxisAngle(facing, hash(seed, 5) * Math.PI * 2);
  const along = new THREE.Vector3().crossVectors(facing, across);
  return { out, at, across, along, size: between(CARDS.size, hash(seed, 6)) * TREE_CARDS.scale };
}

function leafCards(kit) {
  const crowns = crownsOf(kit);
  const positions = [];
  const normals = [];
  const uvs = [];
  const indices = [];
  crowns.forEach((crown, crownIndex) => {
    const count = Math.round(4 * Math.PI * crown.radius ** 2 * CARDS.perSquareMeter * TREE_CARDS.density);
    for (let index = 0; index < count; index += 1) {
      const card = cardAt(crown, index, count, crownIndex * SHAPE.cardSeed + index, kit.squash);
      if (card.out.y < CARDS.floor || buried(card.at, crowns, crown, kit.squash)) continue;
      const first = positions.length / 3;
      const normal = card.out.clone().addScaledVector(UP, CARDS.upBias).normalize();
      CARD_CORNERS.forEach(([u, v, s, t]) => {
        const corner = card.at.clone().addScaledVector(card.across, u * card.size).addScaledVector(card.along, v * card.size);
        positions.push(corner.x, corner.y, corner.z);
        normals.push(normal.x, normal.y, normal.z);
        uvs.push(s, t);
      });
      indices.push(first, first + 1, first + 2, first, first + 2, first + 3);
    }
  });
  const geometry = new THREE.BufferGeometry();
  geometry.setAttribute("position", new THREE.Float32BufferAttribute(positions, 3));
  geometry.setAttribute("normal", new THREE.Float32BufferAttribute(normals, 3));
  geometry.setAttribute("uv", new THREE.Float32BufferAttribute(uvs, 2));
  geometry.setIndex(indices);
  return geometry;
}

function woodParts(kit, bark) {
  const { trunk, crown } = kit;
  const [limbTop, limbBase] = kit.limb;
  const { limbLength, limbSides, limbReach, limbRise, trunkOverrun, trunkSides } = SHAPE;
  const branch = ([x, z]) => part(new THREE.CylinderGeometry(limbTop, limbBase, crown * limbLength, limbSides).rotateZ(-x).rotateX(z), bark, [crown * x * limbReach, trunk + crown * limbRise, crown * z * limbReach]);
  const height = trunk * trunkOverrun;
  return [part(new THREE.CylinderGeometry(kit.trunkTop, kit.trunkBase, height, trunkSides), bark, [0, height / 2, 0]), ...kit.branches.map(branch)];
}

function litterDisc(kit) {
  const reach = TREE_LITTER.reach * Math.max(1, kit.crown / TREE_LITTER.reach);
  const geometry = new THREE.CircleGeometry(reach, TREE_LITTER.segments).rotateX(-Math.PI / 2).translate(0, TREE_LITTER.lift, 0);
  const position = geometry.getAttribute("position");
  const uv = Array.from({ length: position.count }, (_, index) => [position.getX(index) / reach, position.getZ(index) / reach]).flat();
  geometry.setAttribute("uv", new THREE.Float32BufferAttribute(uv, 2));
  return geometry;
}

export function treeParts(kit) {
  const look = sharedLook();
  const core = createFoliageMaterial();
  core.color.setScalar(TREE_LOOK.coreShade);
  const { trunk, crown } = kit;
  const lump = ([size, x, y, z]) => part(leafBlob(crown * size * TREE_LOOK.core, kit.squash), core, [crown * x, trunk + crown * y, crown * z], true);
  return {
    far: [...woodParts(kit, look.bark), ...kit.lumps.map(lump)],
    near: [part(leafCards(kit), look.cards, [0, 0, 0], true)],
    ground: litterParts(kit.crown),
  };
}
