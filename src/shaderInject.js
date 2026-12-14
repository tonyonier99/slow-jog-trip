function mustContain(source, anchor) {
  if (!source.includes(anchor)) throw new Error(`著色程式找不到接入點 ${anchor}（three.js 版本可能改了名稱）`);
}

export function injectAfter(source, anchor, addition) {
  mustContain(source, anchor);
  return source.replace(anchor, `${anchor}\n${addition}`);
}

export function injectBefore(source, anchor, addition) {
  mustContain(source, anchor);
  return source.replace(anchor, `${addition}\n${anchor}`);
}

export function injectInstead(source, anchor, replacement) {
  mustContain(source, anchor);
  return source.replace(anchor, replacement);
}

export function cloneWithHooks(material) {
  const copy = material.clone();
  if (Object.hasOwn(material, "onBeforeCompile")) copy.onBeforeCompile = material.onBeforeCompile;
  if (Object.hasOwn(material, "customProgramCacheKey")) copy.customProgramCacheKey = material.customProgramCacheKey;
  return copy;
}

export function extendShader(material, key, patch) {
  const copy = cloneWithHooks(material);
  const earlier = copy.onBeforeCompile;
  const earlierKey = copy.customProgramCacheKey();
  copy.onBeforeCompile = (shader, renderer) => {
    earlier.call(copy, shader, renderer);
    patch(shader);
  };
  copy.customProgramCacheKey = () => `${earlierKey}|${key}`;
  return copy;
}
