import * as vision from "@mediapipe/tasks-vision";
import { measureBody } from "./bodyMeasure.js";
import { POSE } from "./config.js";
import { bodyFrom, createPoseLandmarker } from "./landmarkers.js";

export async function startCamera(video) {
  const stream = await navigator.mediaDevices.getUserMedia({
    video: { width: POSE.cameraWidth, height: POSE.cameraHeight, facingMode: "user" },
    audio: false,
  });
  video.srcObject = stream;
  await video.play();
}

export function watchFrames(video) {
  if (!video.requestVideoFrameCallback) return () => true;
  let fresh = false;
  const onFrame = () => {
    fresh = true;
    video.requestVideoFrameCallback(onFrame);
  };
  video.requestVideoFrameCallback(onFrame);
  return () => {
    const arrived = fresh;
    fresh = false;
    return arrived;
  };
}

export async function loadLandmarker() {
  const fileset = await vision.FilesetResolver.forVisionTasks(POSE.wasmUrl);
  return createPoseLandmarker(vision, fileset, POSE.modelUrl);
}

export function seenFrom(found) {
  return found ? { points: found.points, world: found.world, body: measureBody(found.points, found.world) } : null;
}

export function readBody(landmarker, video, timeMs) {
  return seenFrom(bodyFrom(landmarker.detectForVideo(video, timeMs)));
}
