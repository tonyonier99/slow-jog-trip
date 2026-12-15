import * as vision from "@mediapipe/tasks-vision";
import { HANDS, POSE } from "./config.js";
import { createHandLandmarkers, HAND_SIDES, readHand } from "./landmarkers.js";

export { HAND_SIDES, readHand };

function makeCanvas(pixels) {
  const canvas = document.createElement("canvas");
  canvas.width = pixels;
  canvas.height = pixels;
  return canvas;
}

export async function loadHands() {
  const fileset = await vision.FilesetResolver.forVisionTasks(POSE.wasmUrl);
  return createHandLandmarkers(vision, fileset, HANDS.modelUrl, makeCanvas);
}
