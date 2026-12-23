import * as THREE from "three";
import { metricPlane } from "./chainLink.js";
import { piece } from "../city/landmarkParts.js";
import { EAST_BANNER } from "./eastRingConfig.js";

const css = (hex, alpha = 1) => `rgba(${(hex >> 16) & 255}, ${(hex >> 8) & 255}, ${hex & 255}, ${alpha})`;

function paintSky(context, [width, height]) {
  const { stops, clouds } = EAST_BANNER.art;
  const sky = context.createLinearGradient(0, 0, 0, height);
  stops.forEach(([share, color]) => sky.addColorStop(share, css(color)));
  context.fillStyle = sky;
  context.fillRect(0, 0, width, height);
  clouds.forEach(([x, y, reach, alpha, color]) => {
    const [cx, cy, radius] = [x * width, y * height, reach * width];
    const puff = context.createRadialGradient(cx, cy, 0, cx, cy, radius);
    puff.addColorStop(0, css(color, alpha));
    puff.addColorStop(1, css(color, 0));
    context.fillStyle = puff;
    context.fillRect(0, 0, width, height);
  });
}

function writeColumn(context, [width, height], { text, x, top, size, font, step }) {
  context.font = `${font} ${Math.round(size * width)}px ${EAST_BANNER.art.family}`;
  [...text].forEach((letter, index) => context.fillText(letter, x * width, top * height + (index + 0.5) * step * width));
}

function bannerMap() {
  const { pixels, ink, lines, seal } = EAST_BANNER.art;
  const canvas = document.createElement("canvas");
  [canvas.width, canvas.height] = pixels;
  const context = canvas.getContext("2d");
  paintSky(context, pixels);
  context.textAlign = "center";
  context.textBaseline = "middle";
  context.fillStyle = css(ink);
  lines.forEach((line) => writeColumn(context, pixels, line));
  context.fillStyle = css(seal.color);
  context.fillRect(seal.x * pixels[0], seal.y * pixels[1], seal.size * pixels[0], seal.size * pixels[0]);
  const map = new THREE.CanvasTexture(canvas);
  map.colorSpace = THREE.SRGBColorSpace;
  map.anisotropy = EAST_BANNER.art.anisotropy;
  return map;
}

export const eastBannerMaterial = () => new THREE.MeshStandardMaterial({ map: bannerMap(), color: new THREE.Color(EAST_BANNER.gain, EAST_BANNER.gain, EAST_BANNER.gain), roughness: EAST_BANNER.roughness, envMapIntensity: EAST_BANNER.sky });

export function bannerPieces() {
  const { from, to, y: [low, high] } = EAST_BANNER;
  const width = Math.hypot(to[0] - from[0], to[1] - from[1]);
  const yaw = Math.atan2(-(to[1] - from[1]), to[0] - from[0]);
  const sheet = metricPlane(width, high - low);
  const uv = sheet.getAttribute("uv");
  const flat = Array.from({ length: uv.count }, (_, index) => [uv.getX(index) / width, uv.getY(index) / (high - low)]).flat();
  sheet.setAttribute("uv", new THREE.Float32BufferAttribute(flat, 2));
  const [x, z] = [(from[0] + to[0]) / 2, (from[1] + to[1]) / 2];
  return [piece("eastBanner", sheet.rotateY(yaw).translate(x, (low + high) / 2, z))];
}
