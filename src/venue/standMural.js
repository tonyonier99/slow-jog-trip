import * as THREE from "three";
import { MURAL } from "./venueKitConfig.js";

// 出處：使用者 2026-12-14 同意這一項用程式畫（「1你用程式畫」），其餘圖像仍照 docs/技術規範.md 第 9 節走素材或生圖。
const TURN = Math.PI * 2;
const STEP_PIXELS = 2;
const css = (hex) => `#${hex.toString(16).padStart(6, "0")}`;

function heightAt(x, [width, height], { level, swing, phase }) {
  return height * (1 - level - swing * Math.sin(TURN * (x / width + phase)));
}

function trace(context, size, wave, keep) {
  let drawing = false;
  context.beginPath();
  for (let x = -STEP_PIXELS; x <= size[0] + STEP_PIXELS; x += STEP_PIXELS) {
    const wanted = keep(x);
    if (wanted && drawing) context.lineTo(x, heightAt(x, size, wave));
    if (wanted && !drawing) context.moveTo(x, heightAt(x, size, wave));
    drawing = wanted;
  }
}

function paint(context, size) {
  const [width, height] = size;
  const { ground, fill, line, stroke, waves } = MURAL;
  const everywhere = () => true;
  context.fillStyle = css(ground);
  context.fillRect(0, 0, width, height);
  trace(context, size, waves.fill, everywhere);
  context.lineTo(width + STEP_PIXELS, height);
  context.lineTo(-STEP_PIXELS, height);
  context.closePath();
  context.fillStyle = css(fill);
  context.fill();
  context.lineCap = "round";
  context.lineJoin = "round";
  trace(context, size, waves.line, everywhere);
  context.strokeStyle = css(line);
  context.lineWidth = height * waves.line.width;
  context.stroke();
  trace(context, size, waves.stroke, (x) => Math.sin(TURN * (x / width + waves.stroke.phase)) < waves.stroke.below);
  context.strokeStyle = css(stroke);
  context.lineWidth = height * waves.stroke.width;
  context.stroke();
}

export function muralMaterial() {
  const canvas = document.createElement("canvas");
  [canvas.width, canvas.height] = MURAL.pixels;
  paint(canvas.getContext("2d"), MURAL.pixels);
  const map = new THREE.CanvasTexture(canvas);
  map.colorSpace = THREE.SRGBColorSpace;
  map.wrapS = THREE.RepeatWrapping;
  map.anisotropy = MURAL.anisotropy;
  map.repeat.set(1 / MURAL.period, 1 / MURAL.height);
  return new THREE.MeshStandardMaterial({ map, roughness: 0.9 });
}
