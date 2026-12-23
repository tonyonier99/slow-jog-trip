import { FOOD } from "./signArtConfig.js";
import { SIGN_FONTS, SIGN_FONT_FOLDER, SIGN_FONT_WAIT_MS } from "./signFontConfig.js";

let loading = null;
let photos = null;

export const fontOf = (key) => {
  const { family, fallback, weight } = SIGN_FONTS[key];
  return Object.freeze({ weight, family: `"${family}", ${fallback}` });
};

async function loadFace([key, { family, weight, same }]) {
  const face = new FontFace(family, `url(${SIGN_FONT_FOLDER}/${same ?? key}.woff2)`, { weight: String(weight) });
  document.fonts.add(await face.load());
}

async function loadPhotos() {
  const image = new Image();
  image.src = `${SIGN_FONT_FOLDER}/${FOOD.file}`;
  await image.decode();
  photos = image;
}

const timeout = () => new Promise((resolve) => { setTimeout(resolve, SIGN_FONT_WAIT_MS); });

export function loadSignAssets() {
  if (typeof document === "undefined") return Promise.resolve();
  loading ??= Promise.race([Promise.allSettled([...Object.entries(SIGN_FONTS).map(loadFace), loadPhotos()]), timeout()]);
  return loading;
}

export function photoOf(name) {
  const index = FOOD.order.indexOf(name);
  if (!photos || index < 0) return null;
  return Object.freeze({ image: photos, x: index * FOOD.cell, y: 0, size: FOOD.cell });
}
