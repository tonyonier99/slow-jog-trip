import * as THREE from "three";
import { mergeVertices } from "three/addons/utils/BufferGeometryUtils.js";
import { QUALITY } from "../quality.js";
import { ACTIVE_CITY } from "./cityConfig.js";
import { BARK_BY_CITY, PLANT_LOOK } from "./treeConfig.js";
import { tubeBark } from "./barkMesh.js";

// 規則見 docs/技術規範.md 第 9 節第 99 條：BARK_BY_CITY 沒列這個城市就什麼都不做，樹幹照舊。
export const CITY_BARK = BARK_BY_CITY[ACTIVE_CITY] ?? null;

const f = (value) => value.toFixed(3);

export function loadCityBark() {
  if (!CITY_BARK) return Promise.resolve(null);
  const url = `assets/textures/${QUALITY.textures.folder}/${CITY_BARK.texture}_diff.jpg`;
  return new THREE.TextureLoader().loadAsync(url).then((texture) => {
    texture.colorSpace = THREE.SRGBColorSpace;
    texture.wrapS = texture.wrapT = THREE.RepeatWrapping;
    texture.anisotropy = PLANT_LOOK.anisotropy;
    return texture;
  }, () => { throw new Error(`樹皮貼圖載入失敗：${url}`); });
}

export function smoothBark(geometry) {
  const bare = new THREE.BufferGeometry();
  bare.setAttribute("position", geometry.getAttribute("position"));
  if (geometry.index) bare.setIndex(geometry.index);
  return tubeBark(mergeVertices(bare), CITY_BARK.tubes);
}

export const BARK_VERTEX_HEAD = "varying vec3 vBarkPos;\nvarying vec3 vBarkNormal;";
export const BARK_VERTEX_BODY = "vBarkPos = position;\nvBarkNormal = normal;";
export const BARK_FRAGMENT_HEAD = BARK_VERTEX_HEAD;

export function barkMapFragment({ meters, sharp, gain }) {
  return `
{
  vec3 barkWeight = pow(abs(normalize(vBarkNormal)), vec3(${f(sharp)}));
  barkWeight /= max(barkWeight.x + barkWeight.y + barkWeight.z, 1e-4);
  vec3 barkAt = vBarkPos / ${f(meters)};
  vec4 barkColor = texture2D(map, barkAt.zy) * barkWeight.x + texture2D(map, barkAt.xz) * barkWeight.y + texture2D(map, barkAt.xy) * barkWeight.z;
  diffuseColor *= vec4(barkColor.rgb * ${f(gain)}, 1.0);
}`;
}
