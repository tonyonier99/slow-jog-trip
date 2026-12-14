import * as THREE from "three";
import { GLTFExporter } from "three/addons/exporters/GLTFExporter.js";
import { buildStreet } from "./layout.js";
import { createMaterials } from "./materials.js";
import { createTextureBank } from "./textureBank.js";

const UPLOAD_URL = "/__bake/input.glb";
const result = document.getElementById("result");

function bakeScene(street) {
  const scene = new THREE.Scene();
  const material = new THREE.MeshBasicMaterial();
  street.updateMatrixWorld(true);
  street.traverse((node) => {
    if (!node.isMesh || !node.userData.atlas || node.material.userData.noBake) return;
    const geometry = node.geometry.clone().applyMatrix4(node.matrixWorld);
    geometry.setAttribute("uv", geometry.attributes.uv1);
    geometry.deleteAttribute("uv1");
    const mesh = new THREE.Mesh(geometry, material);
    mesh.name = node.name;
    scene.add(mesh);
  });
  return scene;
}

async function exportStreet() {
  const scene = bakeScene(buildStreet(createMaterials(createTextureBank(1))));
  const glb = await new GLTFExporter().parseAsync(scene, { binary: true });
  const response = await fetch(UPLOAD_URL, { method: "POST", body: glb });
  if (!response.ok) throw new Error(`伺服器沒有收下檔案（${response.status}）`);
  return `完成：${scene.children.length} 個網格，${(glb.byteLength / 1e6).toFixed(1)} MB`;
}

exportStreet().then(
  (message) => { result.textContent = message; },
  (error) => { result.textContent = `匯出失敗：${error.message}`; },
);
