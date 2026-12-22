// 規則見 docs/技術規範.md 第 9 節第 195 條「不動的東西」：建好之後不會動的節點，不必每格重算位置。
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
