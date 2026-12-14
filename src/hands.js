import { FilesetResolver, HandLandmarker } from "@mediapipe/tasks-vision";
import { HANDS, POSE } from "./config.js";
import { handRegion } from "./handRegion.js";

export const HAND_SIDES = Object.freeze(Object.keys(HANDS.points));

async function loadSide(fileset) {
  const landmarker = await HandLandmarker.createFromOptions(fileset, {
    baseOptions: { modelAssetPath: HANDS.modelUrl, delegate: "GPU" },
    runningMode: "VIDEO",
    numHands: 1,
  });
  const canvas = document.createElement("canvas");
  canvas.width = HANDS.cropPixels;
  canvas.height = HANDS.cropPixels;
  return { landmarker, canvas, pen: canvas.getContext("2d") };
}

export async function loadHands() {
  const fileset = await FilesetResolver.forVisionTasks(POSE.wasmUrl);
  const loaded = await Promise.all(HAND_SIDES.map(() => loadSide(fileset)));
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
