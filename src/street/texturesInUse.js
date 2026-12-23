// 場景裡的材質真的用到哪些貼圖（含著色程式自己加的）：規則見 docs/技術規範.md 第 9 節第 223 條。
const valuesOf = (uniforms) => Object.values(uniforms ?? {}).map((uniform) => uniform?.value);

function valuesIn(material, renderer) {
  return [...Object.values(material), ...valuesOf(material.uniforms), ...valuesOf(renderer.properties.get(material).uniforms)].flat();
}

export function texturesInUse(scene, renderer) {
  const materials = new Set();
  scene.traverse(({ material, customDepthMaterial }) => [material, customDepthMaterial].flat().filter(Boolean).forEach((item) => materials.add(item)));
  return [...materials].flatMap((material) => valuesIn(material, renderer)).filter((value) => value?.isTexture);
}
