import { RECORDING } from "./config.js";

const round = (value) => Math.round(value * RECORDING.pointPrecision) / RECORDING.pointPrecision;

function grayFrame(context, video) {
  context.drawImage(video, 0, 0, RECORDING.width, RECORDING.height);
  const { data } = context.getImageData(0, 0, RECORDING.width, RECORDING.height);
  let binary = "";
  for (let i = 0; i < data.length; i += 4) {
    binary += String.fromCharCode(Math.round((data[i] + data[i + 1] + data[i + 2]) / 3));
  }
  return btoa(binary);
}

function download(frames) {
  const payload = { width: RECORDING.width, height: RECORDING.height, frames };
  const url = URL.createObjectURL(new Blob([JSON.stringify(payload)], { type: "application/json" }));
  const link = document.createElement("a");
  link.href = url;
  link.download = RECORDING.fileName;
  link.click();
  URL.revokeObjectURL(url);
}

export function createRecorder(video) {
  const canvas = document.createElement("canvas");
  canvas.width = RECORDING.width;
  canvas.height = RECORDING.height;
  const context = canvas.getContext("2d", { willReadFrequently: true });
  let startMs = null;
  let frames = [];

  return {
    isRecording: () => startMs !== null,
    secondsLeft: (nowMs) => Math.ceil((RECORDING.durationMs - (nowMs - startMs)) / 1000),
    start(nowMs) {
      startMs = nowMs;
      frames = [];
    },
    capture(nowMs, seen) {
      if (startMs === null) return;
      const points = seen ? seen.points.map((p) => [round(p.x), round(p.y), round(p.z), round(p.visibility)]) : null;
      const world = seen ? seen.world.map((p) => [round(p.x), round(p.y), round(p.z)]) : null;
      frames = [...frames, { t: Math.round(nowMs - startMs), gray: grayFrame(context, video), points, world }];
      if (nowMs - startMs < RECORDING.durationMs) return;
      download(frames);
      startMs = null;
      frames = [];
    },
  };
}
