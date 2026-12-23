import * as THREE from "three";
import { cloneWithHooks } from "../shaderInject.js";
import { AREAS } from "./cityConfig.js";
import { withGroundNoise } from "./groundNoise.js";
import { withGrassVariety } from "./grassVariety.js";
import { withMowStripes } from "./grassMow.js";
import { withHillFloor, withHillSlab } from "./hillFloor.js";

const PLAIN = "plain";
const PLAIN_ROUGHNESS = 0.95;
const LAYERED = Object.freeze({ polygonOffset: true, polygonOffsetFactor: -1, polygonOffsetUnits: -1 });

const mattened = (maps, matte) => (matte ? { map: maps.map, normalMap: maps.normalMap, roughness: PLAIN_ROUGHNESS } : maps);

export const areaTexture = (kind) => AREAS[kind].texture ?? PLAIN;
export const areaTile = (kind) => AREAS[kind].tile ?? 1;
export const areaTint = (kind) => AREAS[kind].tint ?? AREAS[kind].color;

export function createAreaLook(textures) {
  const made = new Map();
  const base = (kind) => {
    const texture = areaTexture(kind);
    const key = `${texture}|${Boolean(AREAS[kind].variety)}|${Boolean(AREAS[kind].matte)}|${Boolean(AREAS[kind].mow)}|${AREAS[kind].floor || AREAS[kind].slab ? kind : ""}`;
    if (!made.has(key)) {
      const maps = texture === PLAIN ? { roughness: PLAIN_ROUGHNESS } : mattened(textures.set(texture), AREAS[kind].matte);
      const relief = new THREE.Vector2(1, 1).multiplyScalar(AREAS[kind].relief ?? 1);
      const noisy = withGroundNoise(new THREE.MeshStandardMaterial({ ...maps, vertexColors: true, normalScale: relief }));
      const varied = AREAS[kind].variety ? withMowStripes(withGrassVariety(noisy), AREAS[kind].mow) : noisy;
      const floored = AREAS[kind].floor ? withHillFloor(varied, AREAS[kind].floor, textures) : varied;
      made.set(key, AREAS[kind].slab ? withHillSlab(floored, AREAS[kind].slab) : floored);
    }
    return made.get(key);
  };
  const toned = (kind, tint) => ({ vertexColors: false, color: new THREE.Color(tint ?? areaTint(kind)) });
  return Object.freeze({
    textures,
    flats: (kind) => Object.assign(cloneWithHooks(base(kind)), LAYERED),
    strip: (kind, tint) => Object.assign(cloneWithHooks(base(kind)), LAYERED, toned(kind, tint)),
    slope: (kind, tint) => Object.assign(cloneWithHooks(base(kind)), { side: THREE.DoubleSide }, toned(kind, tint)),
  });
}
