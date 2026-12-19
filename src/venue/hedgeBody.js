import * as THREE from "three";
import { mergeGeometries } from "three/addons/utils/BufferGeometryUtils.js";
import { injectAfter } from "../shaderInject.js";
import { NOISE_GLSL, glsl } from "./groundFrame.js";
import { HEDGE } from "./perimeterConfig.js";
import { HEDGE_LOOK } from "./groundLookConfig.js";
import { sprigTexture } from "../city/foliage.js";
import { TREE_LOOK } from "../city/cityConfig.js";
import { PLANT_SIZES } from "../city/treeConfig.js";
import { CITY } from "../city/cityConfig.js";
import { QUALITY } from "../quality.js";

const { lump, leaves } = HEDGE_LOOK;
// 見 docs/技術規範.md 第 9 節第 104 條「流暢摩斯門減量」：城市設了 hedgeLite 時，流暢版綠籬切得比較粗；沒設照舊。
const SHAPE = QUALITY.id === "low" && CITY.hedgeLite ? CITY.hedgeLite : HEDGE_LOOK;

const VERTEX_BODY = `
{
  vec3 hedgeWorld = (modelMatrix * vec4(position, 1.0)).xyz;
  vec3 hedgeShift = vec3(venueNoise(hedgeWorld.xz / ${glsl(lump.meters)} + hedgeWorld.y), venueNoise(hedgeWorld.zx / ${glsl(lump.meters)} + 7.0), venueNoise(hedgeWorld.xz / ${glsl(lump.meters)} - hedgeWorld.y + 3.0)) - 0.5;
  hedgeShift += (vec3(venueNoise(hedgeWorld.xz / ${glsl(lump.fineMeters)}), venueNoise(hedgeWorld.zx / ${glsl(lump.fineMeters)} + 5.0), venueNoise(hedgeWorld.xz / ${glsl(lump.fineMeters)} + 9.0)) - 0.5) * ${glsl(lump.fine / lump.amount)};
  transformed += hedgeShift * ${glsl(lump.amount * 2)} * vec3(1.0, smoothstep(0.0, ${glsl(HEDGE.height * 0.5)}, position.y), 1.0);
  vHedgeLeaf = hedgeWorld;
}`;

const FRAGMENT_SHADE = `
{
  vec2 hedgeFace = vHedgeLeaf.xz + vec2(vHedgeLeaf.y * 1.37, -vHedgeLeaf.y * 0.71);
  float hedgeRoll = venueNoise(hedgeFace / ${glsl(leaves.meters)}) * 0.55 + venueNoise(hedgeFace / ${glsl(leaves.clusterMeters)}) * 0.45;
  diffuseColor.rgb *= mix(${glsl(1 - leaves.shade)}, ${glsl(1 + leaves.shade)}, hedgeRoll);
  diffuseColor.rgb *= mix(${glsl(leaves.tints[0])}, ${glsl(leaves.tints[1])}, venueNoise(vHedgeLeaf.xz * 1.7));
  diffuseColor.rgb *= mix(${glsl(leaves.low)}, 1.0, smoothstep(0.0, ${glsl(HEDGE.height)}, vHedgeLeaf.y));
  vec3 hedgeAxis = abs(normalize(cross(dFdx(vHedgeLeaf), dFdy(vHedgeLeaf))));
  vec2 hedgeFlat = hedgeAxis.y > 0.6 ? vHedgeLeaf.xz : vHedgeLeaf.xy + vHedgeLeaf.zy;
  vec4 hedgeSprig = texture2D(uLeafSprigs, hedgeFlat / ${glsl(leaves.sprigMeters)});
  float hedgeDetail = clamp(dot(hedgeSprig.rgb, vec3(0.2126, 0.7152, 0.0722)) / ${glsl(TREE_LOOK.cards.meanLight)}, ${glsl(leaves.sprigRange[0])}, ${glsl(leaves.sprigRange[1])});
  diffuseColor.rgb *= mix(${glsl(leaves.gap)}, hedgeDetail, smoothstep(0.1, 0.5, hedgeSprig.a));
}`;

function hedgeMaterial() {
  const material = new THREE.MeshStandardMaterial({ color: new THREE.Color(HEDGE_LOOK.color).multiplyScalar(PLANT_SIZES.hedgeCoreShade), roughness: HEDGE_LOOK.roughness });
  const leafSprigs = { value: sprigTexture() };
  material.onBeforeCompile = (shader) => {
    shader.uniforms.uLeafSprigs = leafSprigs;
    const vertex = injectAfter(shader.vertexShader, "#include <common>", `varying vec3 vHedgeLeaf;\n${NOISE_GLSL}`);
    shader.vertexShader = injectAfter(vertex, "#include <begin_vertex>", VERTEX_BODY);
    shader.fragmentShader = injectAfter(injectAfter(shader.fragmentShader, "#include <common>", `varying vec3 vHedgeLeaf;\nuniform sampler2D uLeafSprigs;\n${NOISE_GLSL}`), "#include <color_fragment>", FRAGMENT_SHADE);
  };
  material.customProgramCacheKey = () => "venue-hedge-body";
  return material;
}

function segmentBox(from, to) {
  const { width, height, core } = HEDGE;
  const tall = height - core.drop;
  const length = Math.hypot(to[0] - from[0], to[1] - from[1]) + core.inset * 2;
  const along = Math.max(1, Math.ceil(length / SHAPE.segment));
  const yaw = Math.atan2(-(to[1] - from[1]), to[0] - from[0]);
  return new THREE.BoxGeometry(length, tall, width - core.inset * 2, along, SHAPE.rows, SHAPE.across)
    .translate(0, tall / 2, 0)
    .rotateY(yaw)
    .translate((from[0] + to[0]) / 2, 0, (from[1] + to[1]) / 2);
}

export function hedgeBodies(runs) {
  const boxes = runs.flatMap((run) => run.slice(1).map((to, index) => segmentBox(run[index], to)));
  if (boxes.length === 0) return null;
  const mesh = new THREE.Mesh(mergeGeometries(boxes), hedgeMaterial());
  mesh.castShadow = true;
  mesh.receiveShadow = true;
  return mesh;
}
