// 道具模型檔：同一個檔不管幾個地方要用都只下載一次；規則見 docs/技術規範.md 第 13 節第 6 條、第 9 節第 223 條。
import { GLTFLoader } from "three/addons/loaders/GLTFLoader.js";
import { smallerPath } from "../quality.js";

const loader = new GLTFLoader();
const asked = new Map();

export function loadProp(path) {
  if (!asked.has(path)) asked.set(path, loader.loadAsync(smallerPath(path, "props")));
  return asked.get(path);
}
