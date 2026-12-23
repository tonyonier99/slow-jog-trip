import { smallerPath } from "../quality.js";

const FOLDER = "assets/palms/";
const sized = (name) => smallerPath(`${FOLDER}${name}`, "models");

export const PALM_TEXTURES = Object.freeze({ leaves: sized("leaves.webp"), leavesNormal: smallerPath(`${FOLDER}leaves_nor.webp`, "atlas"), bark: sized("bark.webp"), barkNormal: smallerPath(`${FOLDER}bark_nor.webp`, "atlas"), anisotropy: 8 });

export const PALM_ATLAS = Object.freeze({
  fan: Object.freeze({ green: Object.freeze([0.25, 0.7291667]), dry: Object.freeze([0.25, 0.2291667]), scale: 0.5 / 2.16, spreadDeg: 306 }),
  frond: Object.freeze({ green: 0.5, dry: 0.71875, half: 0.21875, used: 0.95 }),
  stem: Object.freeze({ u: Object.freeze([0.945, 0.992]), green: Object.freeze([0.52, 0.98]), dry: Object.freeze([0.02, 0.48]) }),
});

export const PALM_BARKS = Object.freeze({
  fan: Object.freeze({ u: Object.freeze([0.004, 0.496]), meters: 3.72 }),
  coconut: Object.freeze({ u: Object.freeze([0.504, 0.996]), meters: 2.6 }),
  roughness: 0.95,
  relief: 1.6,
});

export const LOW_SHADE = Object.freeze({ leaves: 0.62, trunks: 0.72 });
