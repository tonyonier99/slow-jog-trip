import * as THREE from "three";

export function loadTexture(url, name) {
  let settle = null;
  const ready = new Promise((resolve, reject) => { settle = { resolve, reject }; });
  const texture = new THREE.TextureLoader().load(url, () => settle.resolve(), undefined, () => settle.reject(new Error(`${name}貼圖載入失敗：${url}`)));
  return { texture, ready };
}
