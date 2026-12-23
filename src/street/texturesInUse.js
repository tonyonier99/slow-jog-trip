const valuesOf = (uniforms) => Object.values(uniforms ?? {}).map((uniform) => uniform?.value);

function valuesIn(material, renderer) {
  return [...Object.values(material), ...valuesOf(material.uniforms), ...valuesOf(renderer.properties.get(material).uniforms)].flat();
}

export function texturesInUse(scene, renderer) {
  const materials = new Set();
  scene.traverse(({ material, customDepthMaterial }) => [material, customDepthMaterial].flat().filter(Boolean).forEach((item) => materials.add(item)));
  return [...materials].flatMap((material) => valuesIn(material, renderer)).filter((value) => value?.isTexture);
}
