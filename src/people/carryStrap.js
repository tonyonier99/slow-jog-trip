import * as THREE from "three";
import { CARRY } from "./carryConfig.js";

const PROFILE = Object.freeze([[-1, 0], [-0.9, 1], [0.9, 1], [1, 0]]);
const vector = (list) => new THREE.Vector3(...list);

function rowsOf({ at, out, wide }) {
  const points = at.map(vector);
  return points.map((point, index) => {
    const along = points[Math.min(points.length - 1, index + 1)].clone().sub(points[Math.max(0, index - 1)]).normalize();
    const away = vector(out[index]).projectOnPlane(along).normalize();
    const across = away.clone().cross(along);
    return PROFILE.map(([side, lift]) => ({
      place: point.clone().addScaledVector(across, side * wide[index]).addScaledVector(away, lift * CARRY.strapThick),
      normal: away.clone().multiplyScalar(lift + 0.2).addScaledVector(across, side * (1.1 - lift)).normalize(),
    }));
  });
}

function strapIndex(rows) {
  const width = PROFILE.length;
  return Array.from({ length: rows - 1 }, (_, row) => Array.from({ length: width - 1 }, (_, column) => {
    const from = row * width + column;
    return [from, from + width, from + 1, from + 1, from + width, from + width + 1];
  })).flat(2);
}

function strapPart(strap, tone) {
  const corners = rowsOf(strap).flat();
  const paint = new THREE.Color(tone).multiplyScalar(CARRY.strapShade).toArray();
  const each = (list) => list.flatMap((value) => PROFILE.map(() => value)).flat();
  return {
    position: Float32Array.from(corners.flatMap(({ place }) => place.toArray())),
    normal: Float32Array.from(corners.flatMap(({ normal }) => normal.toArray())),
    uv: Float32Array.from(corners.flatMap(() => CARRY.strapUv)),
    color: Float32Array.from(corners.flatMap(() => paint)),
    skinIndex: Uint16Array.from(each(strap.joints)),
    skinWeight: Float32Array.from(each(strap.weights)),
    index: strapIndex(strap.at.length),
  };
}

export const strapParts = (straps, tone) => straps.map((strap) => strapPart(strap, tone));
