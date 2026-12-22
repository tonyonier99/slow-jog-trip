import * as THREE from "three";
import { PEOPLE_FAR } from "../config.js";

// 規則見 docs/技術規範.md 第 9 節第 70 條。
export function createPeopleSight(camera) {
  const frustum = new THREE.Frustum();
  const matrix = new THREE.Matrix4();
  const eye = new THREE.Vector3();
  const sphere = new THREE.Sphere();
  let shade = { x: 0, z: 0, radius: PEOPLE_FAR.bodyRadius };
  return {
    follow(sunOffset) {
      camera.updateMatrixWorld();
      matrix.multiplyMatrices(camera.projectionMatrix, camera.matrixWorldInverse);
      frustum.setFromProjectionMatrix(matrix);
      camera.getWorldPosition(eye);
      if (!sunOffset) {
        shade = null;
        return;
      }
      const [x, y, z] = sunOffset;
      const stretch = y > 0 ? PEOPLE_FAR.height / y : 0;
      const length = Math.hypot(x, z) * stretch;
      shade = { x: (-x * stretch) / 2, z: (-z * stretch) / 2, radius: length / 2 + PEOPLE_FAR.bodyRadius };
    },
    bodySeen(position) {
      sphere.center.set(position.x, position.y + PEOPLE_FAR.lift, position.z);
      sphere.radius = PEOPLE_FAR.seenRadius;
      return frustum.intersectsSphere(sphere);
    },
    distanceTo: (position) => eye.distanceTo(position),
    eyePoint: () => ({ x: eye.x, y: eye.y, z: eye.z }),
    shadowSeen(position) {
      if (!shade) return true;
      sphere.center.set(position.x + shade.x, position.y + PEOPLE_FAR.lift, position.z + shade.z);
      sphere.radius = shade.radius;
      return frustum.intersectsSphere(sphere);
    },
  };
}
