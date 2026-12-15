import { bodyFrom, createHandLandmarkers, createPoseLandmarker, readHand } from "./landmarkers.js";

let pose = null;
let hands = null;

function makeCanvas(pixels) {
  return new OffscreenCanvas(pixels, pixels);
}

const glCanvas = () => new OffscreenCanvas(1, 1);

// MediaPipe 模組版載入檔只在第一次 import 時設定 ModuleFactory，用過就清掉；第二個模型再 import 拿到的是快取，會丟「ModuleFactory not set.」
async function keepFactory(loaderUrl) {
  const { default: factory } = await import(loaderUrl);
  Object.defineProperty(self, "ModuleFactory", { get: () => factory, set: () => {}, configurable: true });
}

async function loadHandsLater(vision, fileset, modelUrl, delegate) {
  try {
    hands = await createHandLandmarkers(vision, fileset, modelUrl, makeCanvas, delegate, glCanvas);
    self.postMessage({ type: "hands", ok: true });
  } catch (error) {
    self.postMessage({ type: "hands", ok: false, message: error.message });
  }
}

async function init({ bundleUrl, wasmUrl, poseModelUrl, handModelUrl, delegate }) {
  try {
    const vision = await import(bundleUrl);
    const fileset = await vision.FilesetResolver.forVisionTasks(wasmUrl, true);
    await keepFactory(fileset.wasmLoaderPath);
    pose = await createPoseLandmarker(vision, fileset, poseModelUrl, delegate, glCanvas);
    self.postMessage({ type: "ready" });
    if (handModelUrl) loadHandsLater(vision, fileset, handModelUrl, delegate);
  } catch (error) {
    self.postMessage({ type: "failed", message: error.message });
  }
}

function handFor(job, bitmap, timeMs) {
  if (!job || !hands) return null;
  return { side: job.side, world: readHand(hands, bitmap, job.points, job.side, timeMs) };
}

function detect({ bitmap, timeMs, job }) {
  try {
    const body = bodyFrom(pose.detectForVideo(bitmap, timeMs));
    const hand = handFor(job, bitmap, timeMs);
    self.postMessage({ type: "result", timeMs, body, hand });
  } catch (error) {
    self.postMessage({ type: "failed", message: error.message });
  } finally {
    bitmap.close();
  }
}

self.addEventListener("message", ({ data }) => {
  if (data.type === "init") init(data);
  else if (data.type === "frame") detect(data);
});
