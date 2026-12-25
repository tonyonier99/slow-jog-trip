import * as THREE from "three";
import { mergeVertices } from "three/addons/utils/BufferGeometryUtils.js";
import { QUALITY } from "../quality.js";
import { ACTIVE_CITY } from "./cityConfig.js";
import { BARK_BY_CITY, PLANT_LOOK, SOLID_BARK } from "./treeConfig.js";
import { tubeBark } from "./barkMesh.js";

export const CITY_BARK = BARK_BY_CITY[ACTIVE_CITY] ?? null;

export const BARK_LOOK = CITY_BARK ?? SOLID_BARK;

const kitBark = (id) => CITY_BARK?.byKit?.[id] ?? {};

export const barkLookOf = ({ manifest }) => ({ ...BARK_LOOK, ...(kitBark(manifest.id).look ?? {}), ...(manifest.barkLook ?? {}) });
export const barkKeyOf = ({ manifest }) => (manifest.barkLook || kitBark(manifest.id).look ? `-${manifest.id}` : "");

export const barkSlimOf = (id) => kitBark(id).slim ?? 0;

const f = (value) => value.toFixed(3);

function barkImage(kind, colorSpace) {
  const url = `assets/textures/${QUALITY.textures.folder}/${BARK_LOOK.texture}_${kind}.webp`;
  return new THREE.TextureLoader().loadAsync(url).then((texture) => {
    texture.colorSpace = colorSpace;
    texture.wrapS = texture.wrapT = THREE.RepeatWrapping;
    texture.anisotropy = PLANT_LOOK.anisotropy;
    return texture;
  }, () => { throw new Error(`樹皮貼圖載入失敗：${url}`); });
}

export async function loadBarkTextures(wanted) {
  if (!wanted) return {};
  const [cityBark, cityBarkNormal] = await Promise.all([barkImage("diff", THREE.SRGBColorSpace), barkImage("nor", THREE.NoColorSpace)]);
  return { cityBark, cityBarkNormal };
}

export function smoothBark(geometry, id) {
  const bare = new THREE.BufferGeometry();
  bare.setAttribute("position", geometry.getAttribute("position"));
  if (geometry.index) bare.setIndex(geometry.index);
  return tubeBark(mergeVertices(bare), { ...CITY_BARK.tubes, ...(kitBark(id).tubes ?? {}) });
}

export const BARK_VERTEX_HEAD = "varying vec3 vBarkPos;\nvarying vec3 vBarkNormal;";
export const BARK_VERTEX_BODY = "vBarkPos = position;\nvBarkNormal = normal;";
export const BARK_FRAGMENT_HEAD = `${BARK_VERTEX_HEAD}
uniform sampler2D uBarkNormal;
vec3 barkRelief(vec3 normal, vec2 uv, vec3 eye) {
  vec3 dx = dFdx(eye);
  vec3 dy = dFdy(eye);
  vec2 ux = dFdx(uv);
  vec2 uy = dFdy(uv);
  vec3 across = cross(dy, normal);
  vec3 along = cross(normal, dx);
  vec3 tangent = across * ux.x + along * uy.x;
  vec3 up = across * ux.y + along * uy.y;
  float size = max(dot(tangent, tangent), dot(up, up));
  vec2 slope = texture2D(uBarkNormal, uv).xy * 2.0 - 1.0;
  return size == 0.0 ? vec3(0.0) : (tangent * slope.x + up * slope.y) * inversesqrt(size);
}`;

export function barkMapFragment({ meters, sharp, gain, gray, foot }) {
  return `
{
  vec3 barkWeight = pow(abs(normalize(vBarkNormal)), vec3(${f(sharp)}));
  barkWeight /= max(barkWeight.x + barkWeight.y + barkWeight.z, 1e-4);
  vec3 barkAt = vBarkPos / ${f(meters)};
  vec4 barkColor = texture2D(map, barkAt.zy) * barkWeight.x + texture2D(map, barkAt.xz) * barkWeight.y + texture2D(map, barkAt.xy) * barkWeight.z;
  barkColor.rgb = mix(barkColor.rgb, vec3(dot(barkColor.rgb, vec3(0.2126, 0.7152, 0.0722))), ${f(gray)});
  float barkFoot = mix(${f(foot.shade)}, 1.0, smoothstep(${f(foot.from)}, ${f(foot.to)}, vBarkPos.y));
  diffuseColor *= vec4(barkColor.rgb * ${f(gain)} * barkFoot, 1.0);
}`;
}

export const barkNormalFragment = ({ meters, sharp, relief }) => `
{
  vec3 barkWeight = pow(abs(normalize(vBarkNormal)), vec3(${f(sharp)}));
  barkWeight /= max(barkWeight.x + barkWeight.y + barkWeight.z, 1e-4);
  vec3 barkAt = vBarkPos / ${f(meters)};
  vec3 barkSlope = barkRelief(normal, barkAt.zy, -vViewPosition) * barkWeight.x + barkRelief(normal, barkAt.xz, -vViewPosition) * barkWeight.y + barkRelief(normal, barkAt.xy, -vViewPosition) * barkWeight.z;
  normal = normalize(normal + barkSlope * ${f(relief)});
}`;
