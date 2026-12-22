import * as THREE from "three";
import { SCREEN_CULL } from "./venueConfig.js";

// 規則見 docs/技術規範.md 第 9 節第 77 條（場地裡固定不動的網格整個躲在體育館後面就不畫）。
const box = new THREE.Box3();

function outlineOf(mesh) {
  box.setFromObject(mesh);
  const grow = SCREEN_CULL.margin;
  const corners = [
    [box.min.x - grow, box.min.z - grow],
    [box.max.x + grow, box.min.z - grow],
    [box.max.x + grow, box.max.z + grow],
    [box.min.x - grow, box.max.z + grow],
  ];
  return Object.freeze({ mesh, corners, top: box.max.y });
}

const castsOwnShadow = (mesh) => mesh.material.colorWrite === false;

function hiddenFrom(eye, outline, screens) {
  return outline.corners.every(([x, z]) => {
    const at = screens.entry(eye, { x, z });
    return at !== null && eye.y + (outline.top - eye.y) * at < SCREEN_CULL.height;
  });
}

export function screenCull(groups, screens) {
  if (!screens.any) return Object.freeze({ update: () => {} });
  groups.forEach((group) => group.updateMatrixWorld(true));
  const outlines = groups.flatMap((group) => group.children.filter((node) => node.isMesh && !node.isInstancedMesh && !castsOwnShadow(node)).map(outlineOf));
  let last = null;
  return Object.freeze({
    update(eye) {
      if (last && last.x === eye.x && last.y === eye.y && last.z === eye.z) return;
      last = eye;
      outlines.forEach((outline) => {
        outline.mesh.visible = !hiddenFrom(eye, outline, screens);
      });
    },
  });
}
