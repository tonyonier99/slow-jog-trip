const canFreeze = (node) => node.isMesh || node.isGroup || node.isLOD;

export function freezeStill(parts, moving) {
  const skipped = new Set(moving);
  const freeze = (node) => {
    if (skipped.has(node)) return;
    if (canFreeze(node)) node.matrixAutoUpdate = false;
    node.children.forEach(freeze);
  };
  parts.forEach((part) => {
    part.updateMatrixWorld(true);
    freeze(part);
  });
}
