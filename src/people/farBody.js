import * as THREE from "three";
import { PEOPLE, PEOPLE_FAR } from "../config.js";
import { QUALITY } from "../quality.js";
import { extendShader, injectAfter, injectInstead } from "../shaderInject.js";
import { PLANT_BAYER } from "../city/plantMaterials.js";
import { farGeometry } from "./farGeometry.js";
import { CITY } from "../city/cityConfig.js";
import { setSpan } from "../drawSpan.js";
import { strainNow } from "../street/strain.js";
import { STRAIN } from "../street/streetConfig.js";
import { attend, waits } from "./crowdStrain.js";
import { outfitOf } from "./outfit.js";
import { isRecolored, tintMath, tintUniforms, TINT_DECLARE } from "./tint.js";

const MAP_ANCHOR = "#include <map_fragment>";
const FADE = Object.freeze(QUALITY.far.allSimple ? PEOPLE_FAR.always : (CITY.peopleFarFade ?? PEOPLE_FAR.fade).map((metres) => metres * QUALITY.far.people));
const fadeUniform = { value: new THREE.Vector2(...FADE) };
const COARSE = CITY.peopleFarCoarse ?? null;
const FADE_VERTEX = "vFarFade = smoothstep(uFarFade.x, uFarFade.y, distance(modelMatrix[3].xyz, cameraPosition));";
const NEAR_KEEP = "if (vFarFade > plantBayer(gl_FragCoord.xy)) discard;";
const FAR_KEEP = "if (vFarFade <= plantBayer(gl_FragCoord.xy)) discard;";
const built = new WeakMap();
const nearCopies = new WeakMap();
const casting = new WeakMap();
const NO_FAR = Object.freeze({ near: Object.freeze([]), far: null });

export const farBodiesOn = () => QUALITY.far.allSimple || (CITY.peopleFarTiers ?? PEOPLE_FAR.tiers).includes(QUALITY.id);

function withFade(shader, keep) {
  Object.assign(shader.uniforms, { uFarFade: fadeUniform });
  const vertex = injectAfter(shader.vertexShader, "#include <common>", "varying float vFarFade;\nuniform vec2 uFarFade;");
  shader.vertexShader = injectAfter(vertex, "#include <begin_vertex>", FADE_VERTEX);
  const fragment = injectAfter(shader.fragmentShader, "#include <common>", `varying float vFarFade;\n${PLANT_BAYER}`);
  shader.fragmentShader = injectAfter(fragment, "#include <clipping_planes_fragment>", keep);
}

function nearCopy(material) {
  if (material.userData.tinted) return extendShader(material, "people-near", (shader) => withFade(shader, NEAR_KEEP));
  if (!nearCopies.has(material)) nearCopies.set(material, extendShader(material, "people-near", (shader) => withFade(shader, NEAR_KEEP)));
  return nearCopies.get(material);
}

const isSlot = (slot) => `(1.0 - step(0.5, abs(vFarPart - ${slot}.0)))`;
const pick = (count, sample) => Array.from({ length: count }, (_, slot) => `${sample(slot)} * (1.0 - step(0.5, abs(vFarPart - ${slot}.0)))`).join(" + ");

function farFragment(parts, masked) {
  const maps = parts.map((_, slot) => `uniform sampler2D farMap${slot};\nuniform vec3 farColor${slot};`).join("\n");
  const masks = masked.map((slot) => `uniform sampler2D farMask${slot};`).join("\n");
  const color = `vec4 farPicked = ${pick(parts.length, (slot) => `texture2D( farMap${slot}, vMapUv ) * vec4( farColor${slot}, 1.0 )`)};\ndiffuseColor *= farPicked;`;
  const worn = masked.length > 0 ? tintMath(`(${masked.map((slot) => `texture2D( farMask${slot}, vMapUv ).rgb * ${isSlot(slot)}`).join(" + ")})`, `(${masked.map(isSlot).join(" + ")})`) : "";
  return { head: `varying float vFarPart;\n${maps}\n${masks}\n${masked.length > 0 ? TINT_DECLARE : ""}`, body: `${color}\n${worn}` };
}

function farMaterial(shape, tint) {
  const masked = tint ? shape.masked : [];
  const material = new THREE.MeshStandardMaterial({ map: shape.parts[0].map, roughness: shape.roughness, metalness: shape.metalness, side: THREE.DoubleSide, shadowSide: THREE.BackSide, alphaTest: PEOPLE_FAR.alphaTest });
  material.envMapIntensity = PEOPLE.envMapIntensity;
  const uniforms = {
    ...Object.fromEntries(shape.parts.flatMap(({ map, color }, slot) => [[`farMap${slot}`, { value: map }], [`farColor${slot}`, { value: color }]])),
    ...Object.fromEntries(masked.map((slot) => [`farMask${slot}`, { value: shape.parts[slot].mask }])),
    ...(tint ? tintUniforms(tint.entry, tint.colors) : {}),
  };
  const code = farFragment(shape.parts, masked);
  material.onBeforeCompile = (shader) => {
    Object.assign(shader.uniforms, uniforms);
    const vertex = injectAfter(shader.vertexShader, "#include <common>", "attribute float farPart;\nvarying float vFarPart;");
    shader.vertexShader = injectAfter(vertex, "#include <begin_vertex>", "vFarPart = farPart;");
    shader.fragmentShader = injectInstead(injectAfter(shader.fragmentShader, "#include <common>", code.head), MAP_ANCHOR, code.body);
    withFade(shader, FAR_KEEP);
  };
  material.customProgramCacheKey = () => `people-far-${shape.parts.length}-${masked.join("")}`;
  material.userData = { ...material.userData, tinted: Boolean(tint) };
  return material;
}

function skinnedParts(scene) {
  const meshes = [];
  scene.traverse((node) => {
    if (node.isSkinnedMesh) meshes.push(node);
  });
  return meshes;
}

const partsOf = (masks) => ({ geometry, material }) => (outfitOf(geometry) ?? [{ name: material.name, geometry, map: material.map }])
  .map((piece) => ({ geometry: piece.geometry, map: piece.map, color: material.color.clone(), mask: masks[piece.name] ?? null }));

function shapeOf(character) {
  if (built.has(character)) return built.get(character);
  const meshes = skinnedParts(character.scene);
  const parts = meshes.flatMap(partsOf(character.masks));
  const base = {
    geometry: farGeometry(parts, PEOPLE_FAR),
    coarse: COARSE ? farGeometry(parts, { ...PEOPLE_FAR, cell: COARSE.cell, uvCell: COARSE.uvCell }) : null,
    parts,
    masked: parts.flatMap((item, slot) => (item.mask ? [slot] : [])),
    roughness: meshes[0].material.roughness,
    metalness: meshes[0].material.metalness,
    sphere: meshes.reduce((widest, mesh) => (mesh.boundingSphere.radius > widest.radius ? mesh.boundingSphere : widest), meshes[0].boundingSphere),
  };
  const shape = { ...base, plain: farMaterial(base, null) };
  built.set(character, shape);
  return shape;
}

function restWhenHidden(model) {
  model.updateMatrixWorld = (force) => {
    if (model.visible) THREE.Object3D.prototype.updateMatrixWorld.call(model, force);
  };
}

export function farBodyFor(model, character, colors) {
  restWhenHidden(model);
  if (!farBodiesOn()) return NO_FAR;
  const near = skinnedParts(model);
  near.forEach((mesh) => {
    mesh.material = nearCopy(mesh.material);
  });
  const shape = shapeOf(character);
  const material = isRecolored(character.entry, colors) ? farMaterial(shape, { entry: character.entry, colors }) : shape.plain;
  const far = new THREE.SkinnedMesh(shape.geometry, material);
  far.bind(near[0].skeleton, near[0].bindMatrix);
  far.boundingSphere = shape.sphere.clone();
  far.visible = false;
  far.onBeforeRender = () => setSpan(far.geometry, 0, far.userData.shadowOnly ? 0 : Infinity);
  far.onBeforeShadow = () => setSpan(far.geometry, 0, Infinity);
  near[0].parent.add(far);
  return Object.freeze({ near: Object.freeze(near), far, fine: shape.geometry, coarse: shape.coarse });
}

function fadeNow() {
  const [from, to] = QUALITY.far.allSimple ? FADE : FADE.map((metres) => metres * strainNow().farDetail);
  if (fadeUniform.value.x !== from) fadeUniform.value.set(from, to);
  return [from, to];
}

function showFar(body, distance, shadowed) {
  const [from, to] = fadeNow();
  const nearShown = distance < to + PEOPLE_FAR.margin;
  const farShown = distance > from - PEOPLE_FAR.margin;
  body.near.forEach((mesh) => {
    mesh.visible = nearShown;
    mesh.castShadow = false;
  });
  body.far.visible = farShown || shadowed;
  body.far.userData.shadowOnly = !farShown;
  body.far.castShadow = shadowed;
  if (body.coarse) body.far.geometry = distance > COARSE.beyond ? body.coarse : body.fine;
}

function castAs(model, shadowed) {
  if (casting.get(model) === shadowed) return;
  casting.set(model, shadowed);
  model.traverse((node) => {
    if (node.isMesh) node.castShadow = shadowed;
  });
}

export function placeBody(body, model, sight, shadowWanted) {
  const distance = sight.distanceTo(model.position);
  const { shadowReach } = strainNow();
  const near = shadowReach === 1 || distance <= STRAIN.shadowWithin * shadowReach;
  const shadowed = QUALITY.shadows && shadowWanted && near && sight.shadowSeen(model.position);
  if (body.far) showFar(body, distance, shadowed);
  else castAs(model, shadowed);
  const onScreen = shadowed || sight.bodySeen(model.position);
  model.visible = attend(model, distance, onScreen) && onScreen;
  return model.visible;
}

export function catchUp(mixer, owed, seen) {
  if (!seen || waits(mixer.getRoot(), owed)) return owed;
  mixer.update(owed);
  return 0;
}
