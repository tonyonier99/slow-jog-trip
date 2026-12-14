import { FilesetResolver, PoseLandmarker } from "@mediapipe/tasks-vision";
import { measureBody } from "./bodyMeasure.js";
import { POSE } from "./config.js";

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
  const fileset = await FilesetResolver.forVisionTasks(POSE.wasmUrl);
  return PoseLandmarker.createFromOptions(fileset, {
    baseOptions: { modelAssetPath: POSE.modelUrl, delegate: "GPU" },
    runningMode: "VIDEO",
    numPoses: 1,
  });
}

export function readBody(landmarker, video, timeMs) {
  const result = landmarker.detectForVideo(video, timeMs);
  const points = result.landmarks[0];
  const world = result.worldLandmarks[0];
  if (!points || !world) return null;
  return { points, world, body: measureBody(points, world) };
}
