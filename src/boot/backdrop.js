import { COVER } from "./bootConfig.js";

const byId = (id) => document.getElementById(id);
export const calm = () => window.matchMedia("(prefers-reduced-motion: reduce)").matches;
const shape = () => (window.matchMedia("(orientation: portrait)").matches ? "tall" : "wide");
export const stillOf = (name) => `${COVER.folder}${name}_${shape()}.webp`;
export const posterOf = (name) => `${COVER.folder}${name}_tall.webp`;

async function roll(video, name) {
  video.src = `${COVER.folder}${name}_${shape()}.mp4`;
  try {
    await video.play();
    if (video.dataset.name === name) byId("cover").dataset.look = "moving";
  } catch {
    if (video.dataset.name === name) byId("cover").dataset.look = "still";
  }
}

export function showBackdrop(name) {
  const [cover, image, video] = [byId("cover"), byId("cover-image"), byId("cover-video")];
  if (video.dataset.name === name) return image.decode().catch(() => null);
  video.dataset.name = name;
  cover.dataset.look = calm() ? "calm" : "still";
  cover.hidden = false;
  image.src = stillOf(name);
  if (!calm()) roll(video, name);
  return image.decode().catch(() => null);
}

export function clearBackdrop() {
  const video = byId("cover-video");
  video.pause();
  video.removeAttribute("src");
  video.load();
  delete video.dataset.name;
  byId("cover").hidden = true;
}
