import { QUALITY } from "../quality.js";

export const NEAR = Object.freeze({
  on: QUALITY.id === "high",
  url: "assets/near/grain.jpg",
  meters: 0.8,
  fade: Object.freeze([0.004, 0.022]),
  wall: Object.freeze({ tone: 0.2, depth: 0.3 }),
  paver: Object.freeze({ tone: 0.42, depth: 0.55, bevel: 0.007, groove: 0.85, tilt: 0.022, soot: 0.26, reach: 0.018, seam: 0.72, rough: Object.freeze([0.82, 0.97]) }),
  glaze: Object.freeze({ tone: 0.08, depth: 0.06, bevel: 0.0035, groove: 0.7, tilt: 0.03, rough: Object.freeze([0.3, 0.55]), jointRough: 0.95 }),
  glazedBelow: 0.4,
  age: Object.freeze({ broad: 0.16, streak: 0.55, run: Object.freeze([0.55, 0.85]), dirt: 0x8d877b }),
  rest: Object.freeze({ plain: 0.7, stucco: 0.42 }),
  venue: Object.freeze({
    grained: Object.freeze(["concrete", "terrace", "terraceShade", "roof", "lattice", "beige", "white", "wallWhite", "wallGrey", "slab", "column", "whitewash", "whiteBrick", "brick", "brickRed", "drumRed", "columnGrey", "roofWhite", "pinkColumn", "facadeTile", "facadeCream", "renyanGranite", "towerCream", "rock", "stone", "blueStep", "skinBrick", "skinPodium", "skinCream", "skinStained"]),
    glazed: Object.freeze(["window", "glassDoor", "windowBand", "glassDark", "glassBlue", "glassGrey"]),
  }),
  coarse: 0.35,
});
