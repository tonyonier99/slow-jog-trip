import * as THREE from "three";
import { QUALITY } from "../quality.js";
import { FACADE_NIGHT } from "../city/facadeNight.js";
import { injectAfter as after, injectInstead as instead } from "../shaderInject.js";
import { TOWN, TOWN_LAYERS } from "./vistaTownConfig.js";
import { createTownBuffers, pushApron, pushBays, pushFence, pushGround, pushLot, pushStreet, pushTree } from "./vistaTownParts.js";
import { townPlan } from "./vistaTownPlan.js";
import { glsl } from "./vistaGlsl.js";

// 規則見 docs/技術規範.md 第 9 節第 215 條「天際線」。
const f = glsl;
const v3 = (values) => `vec3(${values.map(f).join(", ")})`;
const LAYER_COUNT = Object.keys(TOWN_LAYERS).length;
const { fold, haze, night, leaves: crown, weeds } = TOWN;

const VERTEX_HEAD = "attribute vec4 aTile;\nattribute float aCard;\nvarying vec4 vTown;\nvarying vec3 vTownAt;";

// 樹片永遠面向鏡頭；fold.from 以外的東西往鏡頭方向收，畫面位置不變。
const VERTEX_PLACE = `
{
  vec3 townWorld = (modelMatrix * vec4(transformed, 1.0)).xyz;
  vec2 townLook = normalize(cameraPosition.xz - townWorld.xz + vec2(0.001));
  townWorld.xz += vec2(townLook.y, -townLook.x) * aCard;
  mvPosition = viewMatrix * vec4(townWorld, 1.0);
  float townFar = length(mvPosition.xyz);
  vTownAt = townWorld;
  vTown = aTile;
  float townFold = townFar < ${f(fold.from)} ? townFar : ${f(fold.from)} + ${f(fold.to - fold.from)} * (1.0 - exp(-(townFar - ${f(fold.from)}) / ${f(fold.reach)}));
  mvPosition.xyz *= townFold / max(townFar, 0.001);
  gl_Position = projectionMatrix * mvPosition;
}`;

const FRAGMENT_HEAD = `
precision highp sampler2DArray;
uniform sampler2DArray uTown;
uniform float uNight;
varying vec4 vTown;
varying vec3 vTownAt;
float townMask = 0.0;
float townTree = 0.0;
float leafOf(vec3 seen) { return clamp(seen.g * 6.0, 0.0, 1.0); }
float townHash(vec2 p) { return fract(sin(dot(p, vec2(127.1, 311.7))) * 43758.5453); }
float townNoise(vec2 p) {
  vec2 i = floor(p);
  vec2 t = fract(p);
  t = t * t * (3.0 - 2.0 * t);
  return mix(mix(townHash(i), townHash(i + vec2(1.0, 0.0)), t.x), mix(townHash(i + vec2(0.0, 1.0)), townHash(i + 1.0), t.x), t.y);
}`;

const FRAGMENT_COLOR = `
{
  float layer = floor(vTown.z + 0.5);
  vec4 seen = texture(uTown, vec3(vTown.xy, layer));
  if (abs(layer - ${f(TOWN_LAYERS.trees)}) < 0.5) {
    if (seen.a < 0.4) discard;
    townTree = 1.0;
    float leaf = dot(seen.rgb, vec3(0.33)) / ${f(crown.mean)};
    seen.rgb *= mix(1.0, leaf, ${f(crown.contrast)});
  } else townMask = seen.a;
  if (abs(layer - ${f(TOWN_LAYERS.weeds)}) < 0.5 && townNoise(vTown.xy * ${f(weeds.scale)}) * 0.5 + townNoise(vTown.xy * ${f(weeds.scale * 4.3)}) * 0.2 + townNoise(vTown.xy * ${f(weeds.scale * 26)}) * 0.15 + leafOf(seen.rgb) * 0.15 < abs(vTown.w)) {
    if (vTown.w > 0.0) discard;
    seen.rgb = texture(uTown, vec3(vTown.xy * ${f(TOWN.meters.weeds / TOWN.tile)}, ${f(TOWN_LAYERS.plain)})).rgb * ${v3(weeds.soil)};
  }
  if (layer > ${f(TOWN_LAYERS.tin)} + 0.5) {
    float broad = dot(texture(uTown, vec3(vTown.yx * ${f(TOWN.ground.stretch)}, layer)).rgb, vec3(0.33)) / dot(texture(uTown, vec3(0.5, 0.5, layer), 9.0).rgb, vec3(0.33));
    seen.rgb *= mix(1.0, broad, ${f(TOWN.ground.depth)});
  }
  diffuseColor.rgb = seen.rgb * vColor * ${f(TOWN.tint.scale)};
}`;

// 樹冠當成一顆朝鏡頭鼓起來的球來受光，葉叢深淺再拉開一點。
const FRAGMENT_CROWN = `
if (townTree > 0.5) {
  vec2 ball = (fract(vTown.xy * 2.0) - vec2(0.5, 0.6)) * vec2(1.7, 1.9);
  vec2 step2 = vec2(${f(crown.bump)}, 0.0);
  float layer = floor(vTown.z + 0.5);
  vec2 rise = vec2(texture(uTown, vec3(vTown.xy + step2, layer)).g - texture(uTown, vec3(vTown.xy - step2, layer)).g, texture(uTown, vec3(vTown.xy + step2.yx, layer)).g - texture(uTown, vec3(vTown.xy - step2.yx, layer)).g);
  ball = ball * ${f(crown.round)} - rise * ${f(crown.rough)};
  normal = normalize(vec3(ball.x * vTown.w, ball.y + ${f(crown.lift)}, ${f(crown.face)}));
}`;

// 粗糙的牆面、地面、樹葉不反天空的白光。
const FRAGMENT_MATTE = `
material.specularColor *= 0.15;
material.specularF90 *= 0.15;`;

const FRAGMENT_GLOW = `
{
  vec2 cell = floor(vTown.xy * 4.0) + vec2(vTown.w * 7.0, vTown.z * 3.0);
  float lit = step(1.0 - ${f(night.share)}, townHash(cell));
  vec3 lamp = mix(${v3(night.warm)}, ${v3(night.cool)}, step(1.0 - ${f(night.coolShare)}, townHash(cell + 9.0)));
  totalEmissiveRadiance += townMask * lit * lamp * (0.35 + 0.65 * townHash(cell + 4.0)) * ${f(night.glow)} * uNight;
}`;

const FRAGMENT_HAZE = `
{
  float townFar = distance(vTownAt, cameraPosition);
  float air = ${f(haze.most)} * (1.0 - exp(-max(townFar - ${f(haze.from)}, 0.0) / ${f(haze.reach)}));
  air += ${f(haze.low)} * (1.0 - smoothstep(0.0, ${f(haze.lowRise)}, vTownAt.y)) * smoothstep(60.0, 300.0, townFar);
  gl_FragColor.rgb = mix(gl_FragColor.rgb, fogColor, clamp(air, 0.0, 1.0) * mix(1.0, ${f(night.hazeDim)}, uNight * step(0.02, townMask)));
}`;

function townMaterial(art) {
  const material = new THREE.MeshStandardMaterial({ vertexColors: true, roughness: 1 });
  material.onBeforeCompile = (shader) => {
    Object.assign(shader.uniforms, { uTown: { value: art }, uNight: FACADE_NIGHT });
    shader.vertexShader = after(after(shader.vertexShader, "#include <common>", VERTEX_HEAD), "#include <project_vertex>", VERTEX_PLACE);
    const lit = after(instead(after(shader.fragmentShader, "#include <common>", FRAGMENT_HEAD), "#include <color_fragment>", FRAGMENT_COLOR), "#include <emissivemap_fragment>", FRAGMENT_GLOW);
    const round = after(after(lit, "#include <normal_fragment_maps>", FRAGMENT_CROWN), "#include <lights_physical_fragment>", FRAGMENT_MATTE);
    shader.fragmentShader = instead(round, "#include <fog_fragment>", FRAGMENT_HAZE);
  };
  material.customProgramCacheKey = () => "venue-vista-town";
  return material;
}

const sectorOf = ({ x, z }) => Math.floor(((Math.atan2(x, -z) / (Math.PI * 2) + 1 + 0.5 / TOWN.sectors) % 1) * TOWN.sectors);
const middleOf = ([a, , c]) => ({ x: (a[0] + c[0]) / 2, z: (a[1] + c[1]) / 2 });
const centreOf = ({ rect: [x0, z0, x1, z1] }) => ({ x: (x0 + x1) / 2, z: (z0 + z1) / 2 });

function sectorMesh(plan, sector, material, { lite, reach }) {
  const here = (item) => sectorOf(item) === sector;
  const buffers = createTownBuffers(reach);
  plan.grounds.filter((ground) => here(centreOf(ground))).forEach((ground) => pushGround(buffers, ground));
  plan.aprons.filter(({ corners }) => here(middleOf(corners))).forEach((apron) => pushApron(buffers, apron));
  plan.streets.filter((street) => here(centreOf(street))).forEach((street) => pushStreet(buffers, street, lite));
  plan.lots.filter(here).forEach((lot) => pushLot(buffers, lot, lite));
  plan.fences.filter((fence) => here(centreOf(fence))).forEach((fence) => pushFence(buffers, fence));
  plan.bays.filter((bays) => here(centreOf(bays))).forEach((bays) => pushBays(buffers, bays));
  plan.trees.filter((tree) => !tree.near && here(tree)).forEach((tree) => pushTree(buffers, tree));
  if (buffers.isEmpty()) return null;
  const mesh = new THREE.Mesh(buffers.geometry(), material);
  mesh.name = `vista-town-${sector}`;
  return mesh;
}

export function buildTown(venueId, plan, textures, walkable) {
  const lite = QUALITY.id === "low";
  const town = townPlan(venueId, plan, { lite, walkable });
  if (!town) return [];
  const { size, color, mask } = TOWN.art[QUALITY.id];
  const material = townMaterial(textures.stack({ color, mask, size, layers: LAYER_COUNT }));
  return Array.from({ length: TOWN.sectors }, (_, sector) => sectorMesh(town, sector, material, { lite, reach: plan.size / 2 + TOWN.edge })).filter(Boolean);
}
