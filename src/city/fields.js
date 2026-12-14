import * as THREE from "three";
import { injectAfter, injectInstead } from "../shaderInject.js";
import { FIELDS } from "./cityConfig.js";

const glsl = (value) => value.toFixed(3);

const ROWS = `#include <color_fragment>
  float fieldRow = 0.5 + 0.5 * sin(dot(vField, vec2(${glsl(FIELDS.rowDirection[0])}, ${glsl(FIELDS.rowDirection[1])})) * ${glsl((Math.PI * 2) / FIELDS.rowSpacing)});
  float fieldNear = 1.0 - smoothstep(${glsl(FIELDS.rowFadeNear)}, ${glsl(FIELDS.rowFadeFar)}, distance(vField, cameraPosition.xz));
  diffuseColor.rgb *= mix(1.0, mix(${glsl(1 - FIELDS.rowDepth)}, 1.08, fieldRow), fieldNear);
  diffuseColor.rgb *= 1.0 + 0.07 * sin(vField.x * 0.05) * sin(vField.y * 0.043);`;

export function createFieldMaterial() {
  const material = new THREE.MeshStandardMaterial({ vertexColors: true, roughness: 1, polygonOffset: true, polygonOffsetFactor: -1, polygonOffsetUnits: -1 });
  material.onBeforeCompile = (shader) => {
    shader.vertexShader = injectAfter(injectAfter(shader.vertexShader, "#include <common>", "varying vec2 vField;"), "#include <begin_vertex>", "vField = (modelMatrix * vec4(position, 1.0)).xz;");
    shader.fragmentShader = injectInstead(injectAfter(shader.fragmentShader, "#include <common>", "varying vec2 vField;"), "#include <color_fragment>", ROWS);
  };
  material.customProgramCacheKey = () => "city-fields";
  return material;
}
