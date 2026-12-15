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

// 直播鏡頭的 currentTime 每一格都在走，不能拿來判斷有沒有新畫面；沒有 requestVideoFrameCallback 的瀏覽器只好每一格都當成新畫面。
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
