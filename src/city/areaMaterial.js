import * as THREE from "three";
import { cloneWithHooks } from "../shaderInject.js";
import { AREAS } from "./cityConfig.js";
import { withGroundNoise } from "./groundNoise.js";
import { withGrassVariety } from "./grassVariety.js";

const PLAIN = "plain";
const PLAIN_ROUGHNESS = 0.95;
const LAYERED = Object.freeze({ polygonOffset: true, polygonOffsetFactor: -1, polygonOffsetUnits: -1 });

export const areaTexture = (kind) => AREAS[kind].texture ?? PLAIN;
export const areaTile = (kind) => AREAS[kind].tile ?? 1;
export const areaTint = (kind) => AREAS[kind].tint ?? AREAS[kind].color;

export function createAreaLook(textures) {
  const made = new Map();
  const base = (kind) => {
    const texture = areaTexture(kind);
    const key = `${texture}|${Boolean(AREAS[kind].variety)}`;
    if (!made.has(key)) {
      const maps = texture === PLAIN ? { roughness: PLAIN_ROUGHNESS } : textures.set(texture);
      const relief = new THREE.Vector2(1, 1).multiplyScalar(AREAS[kind].relief ?? 1);
      const noisy = withGroundNoise(new THREE.MeshStandardMaterial({ ...maps, vertexColors: true, normalScale: relief }));
      made.set(key, AREAS[kind].variety ? withGrassVariety(noisy) : noisy);
    }
    return made.get(key);
  };
  const toned = (kind, tint) => ({ vertexColors: false, color: new THREE.Color(tint ?? areaTint(kind)) });
  return Object.freeze({
    flats: (kind) => Object.assign(cloneWithHooks(base(kind)), LAYERED),
    strip: (kind, tint) => Object.assign(cloneWithHooks(base(kind)), LAYERED, toned(kind, tint)),
    slope: (kind, tint) => Object.assign(cloneWithHooks(base(kind)), { side: THREE.DoubleSide }, toned(kind, tint)),
  });
}
