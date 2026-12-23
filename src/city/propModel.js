import { GLTFLoader } from "three/addons/loaders/GLTFLoader.js";
import { smallerPath } from "../quality.js";

const loader = new GLTFLoader();
const asked = new Map();

export function loadProp(path) {
  if (!asked.has(path)) asked.set(path, loader.loadAsync(smallerPath(path, "props")));
  return asked.get(path);
}
