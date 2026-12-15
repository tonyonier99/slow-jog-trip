import { HANDS } from "./config.js";
import { handRegion } from "./handRegion.js";

export const HAND_SIDES = Object.freeze(Object.keys(HANDS.points));

// 在背景程式裡要自己給繪圖畫布：MediaPipe 把 iPhone 版 Chrome（識別字串有 Safari、沒有 Version/）當成舊 Safari，會改用 document.createElement 而失敗（技術規範 §13 第 1b 條）
const withCanvas = (glCanvas) => (glCanvas ? { canvas: glCanvas() } : {});

export function createPoseLandmarker({ PoseLandmarker }, fileset, modelUrl, delegate = "GPU", glCanvas = null) {
  return PoseLandmarker.createFromOptions(fileset, {
    ...withCanvas(glCanvas),
    baseOptions: { modelAssetPath: modelUrl, delegate },
    runningMode: "VIDEO",
    numPoses: 1,
  });
}

export function bodyFrom(result) {
  const points = result.landmarks[0];
  const world = result.worldLandmarks[0];
  return points && world ? { points, world } : null;
}

async function loadSide({ HandLandmarker }, fileset, modelUrl, makeCanvas, delegate, glCanvas) {
  const landmarker = await HandLandmarker.createFromOptions(fileset, {
    ...withCanvas(glCanvas),
    baseOptions: { modelAssetPath: modelUrl, delegate },
    runningMode: "VIDEO",
    numHands: 1,
  });
  const canvas = makeCanvas(HANDS.cropPixels);
  return { landmarker, canvas, pen: canvas.getContext("2d") };
}

export async function createHandLandmarkers(vision, fileset, modelUrl, makeCanvas, delegate = "GPU", glCanvas = null) {
  const loaded = await Promise.all(HAND_SIDES.map(() => loadSide(vision, fileset, modelUrl, makeCanvas, delegate, glCanvas)));
  return Object.fromEntries(HAND_SIDES.map((side, index) => [side, loaded[index]]));
}

const sizeOf = (source) => [source.videoWidth ?? source.width, source.videoHeight ?? source.height];

function crop({ canvas, pen }, source, region, [width, height]) {
  const scale = canvas.width / region.size;
  const from = { x: Math.max(0, region.x), y: Math.max(0, region.y) };
  const to = { x: Math.min(width, region.x + region.size), y: Math.min(height, region.y + region.size) };
  pen.fillRect(0, 0, canvas.width, canvas.height);
  if (to.x <= from.x || to.y <= from.y) return;
  pen.drawImage(source, from.x, from.y, to.x - from.x, to.y - from.y, (from.x - region.x) * scale, (from.y - region.y) * scale, (to.x - from.x) * scale, (to.y - from.y) * scale);
}

export function readHand(hands, source, points, side, timeMs) {
  const size = sizeOf(source);
  const region = handRegion(points, side, size);
  if (!region) return null;
  crop(hands[side], source, region, size);
  return hands[side].landmarker.detectForVideo(hands[side].canvas, timeMs).worldLandmarks[0] ?? null;
}
