import { QUALITY } from "./quality.js";

function dropArray() {
  this.array = null;
}

export function uploadOnce(geometry) {
  if (!QUALITY.lean) return geometry;
  if (geometry.boundingSphere === null) geometry.computeBoundingSphere();
  Object.values(geometry.attributes).forEach((attribute) => attribute.onUpload(dropArray));
  return geometry;
}

export function dropPixels(texture) {
  texture.image.data = null;
  texture.onUpdate = null;
}
