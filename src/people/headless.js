import * as THREE from "three";
import { FIRST_PERSON } from "../config.js";
import { extendShader, injectAfter } from "../shaderInject.js";

const { hiddenBones, hiddenShare, nearCut } = FIRST_PERSON;
const VERTEX_PARS = `uniform float hiddenBones[${hiddenBones.length}];\nvarying float vHiddenShare;`;
const VERTEX_SHARE = `vHiddenShare = 0.0;\nfor (int bone = 0; bone < ${hiddenBones.length}; bone++) vHiddenShare += dot(skinWeight, vec4(equal(skinIndex, vec4(hiddenBones[bone]))));`;
const FRAGMENT_PARS = "varying float vHiddenShare;";
const FRAGMENT_CUT = `if (vHiddenShare > ${hiddenShare.toFixed(3)} || dot(vViewPosition, vViewPosition) < ${(nearCut * nearCut).toFixed(5)}) discard;`;

function opened(material, bones) {
  return extendShader(material, "first-person-body", (shader) => {
    shader.uniforms.hiddenBones = { value: bones };
    shader.vertexShader = injectAfter(injectAfter(shader.vertexShader, "#include <common>", VERTEX_PARS), "#include <skinning_vertex>", VERTEX_SHARE);
    shader.fragmentShader = injectAfter(injectAfter(shader.fragmentShader, "#include <common>", FRAGMENT_PARS), "#include <clipping_planes_fragment>", FRAGMENT_CUT);
  });
}

function bonesToHide(model) {
  return hiddenBones.map((name) => {
    const bone = model.getObjectByName(THREE.PropertyBinding.sanitizeNodeName(name));
    if (!bone) throw new Error(`人物骨架裡找不到 ${name}`);
    return bone;
  });
}

export function createHeadSwitch(model) {
  const hide = bonesToHide(model);
  const skins = [];
  model.traverse((node) => {
    if (!node.isSkinnedMesh) return;
    skins.push({ mesh: node, whole: node.material, cut: opened(node.material, hide.map((bone) => node.skeleton.bones.indexOf(bone))) });
  });
  let hidden = false;
  const wear = (next) => {
    if (next === hidden) return;
    hidden = next;
    skins.forEach((skin) => {
      skin.mesh.material = next ? skin.cut : skin.whole;
    });
  };
  return {
    hide: wear,
    dispose() {
      wear(false);
      skins.forEach((skin) => skin.cut.dispose());
    },
  };
}
