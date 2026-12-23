import * as THREE from "three";
import { strainNow } from "../street/strain.js";

// 規則見 docs/技術規範.md 第 9 節第 195 條：靜態東西的影子存成一張底圖，平常每格只補畫會動的東西；
// 太陽的影子範圍跟著「重排點」（sunAim.js）走，換位置才重畫底圖。
const REDRAW_AFTER_FRAMES = 60;
const TARGET_LOOK = Object.freeze({ minFilter: THREE.NearestFilter, magFilter: THREE.NearestFilter });

const createTarget = ({ x, y }) => new THREE.WebGLRenderTarget(x, y, { ...TARGET_LOOK });

function rootOf(children) {
  const root = new THREE.Object3D();
  root.children = children;
  return root;
}

function ensureMap(shadow, maxSize) {
  if (shadow.map) return;
  shadow.mapSize.set(Math.min(shadow.mapSize.x, maxSize), Math.min(shadow.mapSize.y, maxSize));
  shadow.map = createTarget(shadow.mapSize);
  shadow.camera.updateProjectionMatrix();
}

const sameSpot = (place, { matrixWorld, target }) => matrixWorld.equals(place.light) && target.matrixWorld.equals(place.target);

const placeOf = ({ matrixWorld, target }) => Object.freeze({ light: matrixWorld.clone(), target: target.matrixWorld.clone() });

function copyTarget(renderer, from, to) {
  const gl = renderer.getContext();
  const framebufferOf = (target) => renderer.properties.get(target).__webglFramebuffer;
  renderer.state.bindFramebuffer(gl.READ_FRAMEBUFFER, framebufferOf(from));
  renderer.state.bindFramebuffer(gl.DRAW_FRAMEBUFFER, framebufferOf(to));
  gl.blitFramebuffer(0, 0, from.width, from.height, 0, 0, to.width, to.height, gl.COLOR_BUFFER_BIT | gl.DEPTH_BUFFER_BIT, gl.NEAREST);
}

export function createShadowCache(renderer, scene, stillParts) {
  const { shadowMap } = renderer;
  const drawPass = shadowMap.render;
  const still = new Set(stillParts);
  const stored = new WeakMap();
  let round = 0;
  let frame = 0;

  function drawStill(light, camera) {
    const { shadow } = light;
    const live = shadow.map;
    const base = stored.get(light)?.base ?? createTarget(shadow.mapSize);
    shadow.map = base;
    drawPass.call(shadowMap, [light], rootOf(scene.children.filter((part) => still.has(part))), camera);
    shadow.map = live;
    stored.set(light, Object.freeze({ base, round, frame, place: placeOf(light) }));
  }

  // three.js r180 的影子那一遍一定先呼叫 renderer.clear()，沒有別的接點可以保留底圖，所以這一次把清空換成複製底圖。
  function drawMoving(light, camera) {
    const { shadow } = light;
    const clear = renderer.clear;
    renderer.clear = () => copyTarget(renderer, stored.get(light).base, shadow.map);
    try {
      drawPass.call(shadowMap, [light], rootOf(scene.children.filter((part) => !still.has(part))), camera);
    } finally {
      renderer.clear = clear;
    }
  }

  const stale = (light) => {
    const kept = stored.get(light);
    return !kept || kept.round !== round || frame - kept.frame >= REDRAW_AFTER_FRAMES || !sameSpot(kept.place, light);
  };

  shadowMap.render = (lights, root, camera) => {
    if (lights.length === 0) return;
    frame += 1;
    lights.filter(({ shadow }) => shadow.autoUpdate || shadow.needsUpdate).forEach((light) => {
      ensureMap(light.shadow, renderer.capabilities.maxTextureSize);
      const wanted = light.shadow.needsUpdate;
      const outdated = stale(light);
      if (!outdated && !wanted && frame % strainNow().shadowEvery !== 0) return;
      if (outdated) drawStill(light, camera);
      light.shadow.needsUpdate = wanted;
      drawMoving(light, camera);
    });
  };

  return Object.freeze({
    redraw() {
      round += 1;
    },
  });
}
