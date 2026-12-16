import * as THREE from "three";
import { MOTION, SCENE } from "./config.js";
import { buildStreet } from "./street/layout.js";
import { createMaterials } from "./street/materials.js";
import { createTextureBank } from "./street/textureBank.js";
import { createLampLights } from "./street/lampLights.js";
import { createComposer } from "./street/post.js";
import { loadPlantModels } from "./street/propLibrary.js";
import { SKY } from "./street/streetConfig.js";
import { applyTime } from "./street/timeOfDay.js";

function createRenderer(container) {
  const renderer = new THREE.WebGLRenderer({ antialias: false });
  renderer.setPixelRatio(Math.min(window.devicePixelRatio, SCENE.maxPixelRatio));
  renderer.setSize(window.innerWidth, window.innerHeight);
  renderer.shadowMap.enabled = SKY.shadows;
  renderer.shadowMap.type = THREE.PCFSoftShadowMap;
  renderer.toneMapping = THREE.ACESFilmicToneMapping;
  container.appendChild(renderer.domElement);
  return renderer;
}

function createSun() {
  const sun = new THREE.DirectionalLight();
  sun.castShadow = SKY.shadows;
  sun.shadow.mapSize.set(SKY.shadowMapSize, SKY.shadowMapSize);
  sun.shadow.bias = SKY.shadowBias;
  sun.shadow.normalBias = 0.03;
  const view = sun.shadow.camera;
  view.left = -SKY.shadowRange;
  view.right = SKY.shadowRange;
  view.top = SKY.shadowRange;
  view.bottom = -SKY.shadowRange;
  view.far = SKY.shadowFar;
  return sun;
}

export async function createStreet(container) {
  const scene = new THREE.Scene();
  const camera = new THREE.PerspectiveCamera(SCENE.fovDegrees, window.innerWidth / window.innerHeight, SCENE.near, SCENE.far);
  camera.rotation.order = "YXZ";
  const renderer = createRenderer(container);

  scene.fog = new THREE.Fog(0x000000, SKY.fogNear, SKY.fogFar);

  const sun = createSun();
  scene.add(sun, sun.target);
  const materials = { ...createMaterials(createTextureBank(renderer.capabilities.getMaxAnisotropy())), plantModels: await loadPlantModels() };
  scene.add(buildStreet(materials));

  const lamps = createLampLights();
  scene.add(lamps.group);
  const composer = createComposer(renderer, scene, camera);
  let sunOffset = await applyTime({ scene, renderer, sun, lamps, composer }, SKY.defaultTime);

  window.addEventListener("resize", () => {
    camera.aspect = window.innerWidth / window.innerHeight;
    camera.updateProjectionMatrix();
    renderer.setSize(window.innerWidth, window.innerHeight);
    composer.setSize(window.innerWidth, window.innerHeight);
  });

  return {
    render(player) {
      camera.position.set(player.x, MOTION.eyeHeight, player.z);
      camera.rotation.y = player.yaw;
      sun.target.position.set(player.x, 0, player.z);
      sun.position.set(player.x + sunOffset[0], sunOffset[1], player.z + sunOffset[2]);
      lamps.follow(player.z);
      composer.render();
    },
    async setTime(timeId) {
      const offset = await applyTime({ scene, renderer, sun, lamps, composer }, timeId);
      if (offset) sunOffset = offset;
    },
  };
}
