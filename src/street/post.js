import * as THREE from "three";
import { GTAOPass } from "three/addons/postprocessing/GTAOPass.js";
import { FullScreenQuad } from "three/addons/postprocessing/Pass.js";
import { UnrealBloomPass } from "three/addons/postprocessing/UnrealBloomPass.js";
import { CopyShader } from "three/addons/shaders/CopyShader.js";
import { createFinishMaterial, setFinishLook } from "./finishShader.js";
import { createSceneTarget } from "./scenePass.js";
import { POST, STREET } from "./streetConfig.js";

const UNSIZED = 1;

function createOcclusion(scene, camera, depthTexture) {
  const pass = new GTAOPass(scene, camera, UNSIZED, UNSIZED);
  pass.output = GTAOPass.OUTPUT.Off;
  pass.setGBuffer(depthTexture);
  pass.updateGtaoMaterial({ radius: POST.occlusionRadius, scale: POST.occlusionScale, thickness: POST.occlusionThickness, samples: POST.occlusionSamples });
  pass.updatePdMaterial({ samples: POST.denoiseSamples });
  return {
    texture: pass.pdRenderTarget.texture,
    setSize: (width, height) => pass.setSize(width, height),
    render: (renderer) => pass.render(renderer),
  };
}

function createBloom() {
  const pass = new UnrealBloomPass(new THREE.Vector2(UNSIZED, UNSIZED), POST.bloomStrength, POST.bloomRadius, POST.bloomThreshold);
  const input = new THREE.WebGLRenderTarget(UNSIZED, UNSIZED, { type: THREE.HalfFloatType, depthBuffer: false });
  const { vertexShader, fragmentShader } = CopyShader;
  const uniforms = THREE.UniformsUtils.clone(CopyShader.uniforms);
  const shrink = new FullScreenQuad(new THREE.ShaderMaterial({ uniforms, vertexShader, fragmentShader, blending: THREE.NoBlending, depthTest: false, depthWrite: false }));
  return {
    texture: pass.renderTargetsHorizontal[0].texture,
    setSize(width, height) {
      pass.setSize(width, height);
      input.setSize(width, height);
    },
    render(renderer, source) {
      uniforms.tDiffuse.value = source;
      renderer.setRenderTarget(input);
      shrink.render(renderer);
      pass.render(renderer, null, input);
    },
  };
}

const shared = (length, share) => Math.max(UNSIZED, Math.round(length * share));

const waited = (ms) => new Promise((resolve) => setTimeout(resolve, ms));

export function createComposer(renderer, scene, camera, { occlusion = POST.occlusion && !STREET.bakedOcclusion } = {}) {
  const size = renderer.getSize(new THREE.Vector2());
  const sceneTarget = createSceneTarget(size.x, size.y);
  const ambient = occlusion && POST.occlusion ? createOcclusion(scene, camera, sceneTarget.depthTexture) : null;
  const bloom = POST.bloom ? createBloom() : null;
  const finish = new FullScreenQuad(createFinishMaterial({ scene: sceneTarget.texture, occlusion: ambient?.texture ?? null, bloom: bloom?.texture ?? null }));
  let view = { width: size.x, height: size.y, ratio: renderer.getPixelRatio() };

  function fit() {
    const width = shared(view.width, view.ratio);
    const height = shared(view.height, view.ratio);
    sceneTarget.setSize(width, height);
    ambient?.setSize(shared(width, POST.occlusionResolution), shared(height, POST.occlusionResolution));
    bloom?.setSize(shared(width, POST.bloomResolution), shared(height, POST.bloomResolution));
  }

  fit();
  return {
    // three.js r180 的著色程式會照當下的畫布分版本，所以要先指到畫場景用的那張再編譯，畫的時候才用得到。
    // compileAsync 只要有一個材質沒回報就永遠不結束，所以等待有上限（第 9 節第 195 條）。
    compile(group = scene) {
      renderer.setRenderTarget(sceneTarget);
      const ready = renderer.compileAsync(group, camera, scene);
      renderer.setRenderTarget(null);
      return Promise.race([ready, waited(POST.compileWaitMs)]);
    },
    render() {
      renderer.setRenderTarget(sceneTarget);
      renderer.render(scene, camera);
      ambient?.render(renderer);
      bloom?.render(renderer, sceneTarget.texture);
      renderer.setRenderTarget(null);
      finish.render(renderer);
    },
    setSize(width, height) {
      view = { ...view, width, height };
      fit();
    },
    setPixelRatio(ratio) {
      view = { ...view, ratio };
      fit();
    },
    setLook: (look) => setFinishLook(finish.material, look),
  };
}
