import { OVERLAY, POSE } from "./config.js";

const SHOULDERS = [POSE.landmark.leftShoulder, POSE.landmark.rightShoulder];

export function drawLandmarks(canvas, points) {
  const context = canvas.getContext("2d");
  const { width, height } = canvas;
  context.clearRect(0, 0, width, height);
  if (!points) return;

  points.forEach((point, index) => {
    if (point.visibility < POSE.minVisibility) return;
    const isShoulder = SHOULDERS.includes(index);
    context.fillStyle = isShoulder ? OVERLAY.shoulderColor : OVERLAY.pointColor;
    context.beginPath();
    context.arc(point.x * width, point.y * height, isShoulder ? OVERLAY.shoulderRadius : OVERLAY.pointRadius, 0, Math.PI * 2);
    context.fill();
  });
}
