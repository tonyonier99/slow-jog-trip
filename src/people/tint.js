import * as THREE from "three";
import { PEOPLE } from "../config.js";
import { injectInstead } from "../shaderInject.js";
import { masksOf } from "./cast.js";
import { DOLL } from "./dollConfig.js";
import { outfitOf } from "./outfit.js";
import { pairedMap, pairSample, pairUniforms, readBoth } from "./tintPair.js";

const { parts, maxShade, darkest } = PEOPLE.tint;
const LUMA = Object.freeze([0.2126, 0.7152, 0.0722]);
const MAP_ANCHOR = "#include <map_fragment>";
const loader = new THREE.TextureLoader();

export const tintMath = (wornColor, inside = "1.0") => `
{
  vec3 covered = ${wornColor};
  diffuseColor.rgb *= mix( vec3( 1.0 ), tintSkin, ${inside} * ( 1.0 - max( covered.r, max( covered.g, covered.b ) ) ) );
  vec3 worn = covered * tintOn;
  float light = dot( diffuseColor.rgb, vec3( ${LUMA.join(", ")} ) );
  vec3 shade = min( vec3( light ) / tintFrom, vec3( ${maxShade.toFixed(2)} ) );
  diffuseColor.rgb = mix( diffuseColor.rgb, min( tintTo[ 0 ] * shade.r, vec3( 1.0 ) ), worn.r );
  diffuseColor.rgb = mix( diffuseColor.rgb, min( tintTo[ 1 ] * shade.g, vec3( 1.0 ) ), worn.g );
  diffuseColor.rgb = mix( diffuseColor.rgb, min( tintTo[ 2 ] * shade.b, vec3( 1.0 ) ), worn.b );
}
`;

export const TINT_DECLARE = `
uniform vec3 tintTo[${parts.length}];
uniform vec3 tintFrom;
uniform vec3 tintOn;
uniform vec3 tintSkin;
`;

const APPLY = `${MAP_ANCHOR}\n${tintMath("texture2D( tintMask, vMapUv ).rgb")}`;

function lightOf(hex) {
  const color = new THREE.Color(hex);
  return Math.max(darkest, color.r * LUMA[0] + color.g * LUMA[1] + color.b * LUMA[2]);
}

const masks = new Map();

function sharedMask(file) {
  if (!masks.has(file)) {
    masks.set(file, loadMask(file).catch((error) => {
      masks.delete(file);
      throw error;
    }));
  }
  return masks.get(file);
}

async function loadMask(file) {
  const mask = await loader.loadAsync(PEOPLE.folder + file).catch(() => {
    throw new Error(`換色遮罩載入失敗：${file}`);
  });
  mask.flipY = false;
  mask.colorSpace = THREE.NoColorSpace;
  return mask;
}

export async function loadMasks(entry) {
  const pairs = await Promise.all(Object.entries(masksOf(entry)).map(async ([name, file]) => [name, await sharedMask(file)]));
  return Object.freeze(Object.fromEntries(pairs));
}

export const wearable = (entry) => parts.filter((part) => Object.keys(masksOf(entry)).length > 0 && entry.tint?.[part]);

export const isRecolored = (entry, colors) => Boolean(entry.skinShift) || wearable(entry).some((part) => colors?.[part]);

export function tintUniforms(entry, colors) {
  const changed = parts.map((part) => (entry.tint?.[part] && colors?.[part] ? 1 : 0));
  return {
    tintTo: { value: parts.map((part) => new THREE.Color(colors?.[part] ?? entry.tint?.[part] ?? 0xffffff)) },
    tintFrom: { value: new THREE.Vector3(...parts.map((part) => lightOf(entry.tint?.[part] ?? 0xffffff))) },
    tintOn: { value: new THREE.Vector3(...changed) },
    tintSkin: { value: new THREE.Vector3(...(entry.skinShift ?? [1, 1, 1])) },
  };
}

function tinted(source, mask, entry, colors) {
  const material = source.clone();
  const uniforms = { ...tintUniforms(entry, colors), tintMask: { value: mask } };
  material.onBeforeCompile = (shader) => {
    Object.assign(shader.uniforms, uniforms);
    shader.fragmentShader = `uniform sampler2D tintMask;\n${TINT_DECLARE}` + injectInstead(shader.fragmentShader, MAP_ANCHOR, APPLY);
  };
  material.customProgramCacheKey = () => "people-tint";
  material.userData = { ...material.userData, tinted: true };
  return material;
}

function tintedPair(source, masks, low, entry, colors) {
  const material = source.clone();
  const uniforms = { ...tintUniforms(entry, colors), tintMask: { value: masks[source.name] }, ...pairUniforms(low, masks[DOLL.low]) };
  material.onBeforeCompile = (shader) => {
    Object.assign(shader.uniforms, uniforms);
    readBoth(shader);
    shader.fragmentShader = `uniform sampler2D tintMask;\n${TINT_DECLARE}` + injectInstead(shader.fragmentShader, MAP_ANCHOR, `${pairedMap()}\n${tintMath(`${pairSample("tintMask", "lowMask", "vMapUv")}.rgb`)}`);
  };
  material.customProgramCacheKey = () => "people-tint-pair";
  material.userData = { ...material.userData, tinted: true };
  return material;
}

export function dresserFor(character, colors) {
  if (!isRecolored(character.entry, colors)) return null;
  const { entry, masks } = character;
  return ({ geometry, material }) => {
    const low = outfitOf(geometry)?.find(({ name }) => name === DOLL.low);
    if (low) return tintedPair(material, masks, low, entry, colors);
    return masks[material.name] ? tinted(material, masks[material.name], entry, colors) : material;
  };
}

export function randomWear(entry, random) {
  const { colors, recolored } = PEOPLE.tint;
  return Object.fromEntries(
    wearable(entry)
      .filter(() => random() < recolored)
      .map((part) => [part, colors[part][Math.floor(random() * colors[part].length)]]),
  );
}
