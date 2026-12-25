// 圖集取自 Poly Haven periwinkle_plant、flower_gazania（CC0）。
import { ROSE_CURVE } from "../city/lawnParkConfig.js";
import { CIVIL_WALK } from "./civilHallConfig.js";

const ring = (...points) => Object.freeze(points.map((point) => Object.freeze(point)));

export const FLOWER_LOOK = Object.freeze({
  atlas: "assets/models/flower_bed/flowers.webp",
  grid: Object.freeze([4, 2]),
  flowers: Object.freeze([0, 0, 1, 1, 2, 3]),
  leaves: Object.freeze([4, 5, 6, 7]),
  leafSize: Object.freeze([0.12, 0.2]),
  flowerKind: Object.freeze({ size: Object.freeze([0.06, 0.1]), density: 18 }),
  leafHeight: Object.freeze([0.04, 0.34]),
  flowerHeight: Object.freeze([0.26, 0.4]),
  leafTilt: Object.freeze([0.2, 0.9]),
  flowerTilt: Object.freeze([1.1, 1.45]),
  leafDensity: 36,
  alphaTest: 0.45,
  roughness: 0.8,
  salt: 31,
});

const bed = (points, extra = {}) => Object.freeze({ ring: points, lift: 0, cluster: "main", ...extra });

const ROSES = Object.freeze({
  line: ROSE_CURVE,
  bushes: Object.freeze({
    rows: Object.freeze([0.55, 1.45, 2.4, 3.3]), least: 21.1, every: 0.72, jitter: 0.24, high: Object.freeze([0.95, 1.5]), bare: 0.34, reach: 0.34,
    leaves: 30, leafSize: Object.freeze([0.13, 0.24]), leafTint: Object.freeze([0.95, 1.05, 0.8]), blooms: 3, bloomSize: Object.freeze([0.08, 0.13]),
    stems: 4, stem: 0.016, stemTint: Object.freeze([0.55, 0.5, 0.38]), weeds: 5, salt: 57,
  }),
});

const GOLDEN = Object.freeze({ density: 8, size: Object.freeze([0.07, 0.12]), heights: Object.freeze([0.6, 1.2]), cells: Object.freeze([2, 3]), tint: Object.freeze([1, 0.72, 0.5]) });
const GOLDEN_LEAF = Object.freeze({ density: 70, heights: Object.freeze([0.35, 1.2]) });
const MAGENTA = Object.freeze({ density: 60, size: Object.freeze([0.14, 0.24]), heights: Object.freeze([0.3, 0.9]), cells: Object.freeze([0, 1]) });
const yardBed = (points, lift, flowers, leaf = Object.freeze({ density: 20 })) => bed(points, { lift, cluster: "renyan", view: 120, leaf, flowers });

const BUSH_FLOWERS = Object.freeze({ leaf: Object.freeze({ density: 3 }), flowers: Object.freeze({ density: 60, size: Object.freeze([0.08, 0.14]), heights: Object.freeze([0.75, 1.5]), cells: Object.freeze([2, 3]), tint: Object.freeze([0.95, 1.55, 0.9]) }) });
const SMALL_BUSH = Object.freeze({ ...BUSH_FLOWERS, flowers: Object.freeze({ ...BUSH_FLOWERS.flowers, heights: Object.freeze([0.45, 0.85]) }) });

const IXORA = Object.freeze({
  atlas: "assets/flowers/ixora/flowers.webp", grid: Object.freeze([1, 1]), cluster: "civilWalk", view: 70,
  leaf: Object.freeze({ density: 0 }),
  flowers: Object.freeze({ density: 34, size: Object.freeze([0.09, 0.15]), heights: Object.freeze([0.5, 0.64]), tilts: Object.freeze([0.3, 0.85]), cells: Object.freeze([0]), tint: Object.freeze([1.05, 0.42, 0.4]) }),
});
const box = ([x0, x1], [z0, z1]) => ring([x0, z0], [x1, z0], [x1, z1], [x0, z1]);

export const FLOWER_BEDS = Object.freeze({
  fengchia: Object.freeze([
    ...CIVIL_WALK.flowers.map(({ x, z }) => bed(box(x, z), IXORA)),
    bed(ring([52.4, 231.2], [57.6, 230.6], [57.8, 234.2], [53.2, 234.4]), BUSH_FLOWERS),
    bed(ring(...ROSE_CURVE, [20.9, 263.8]), ROSES),
    bed(ring([33, 255.2], [47.5, 254.6], [47.5, 256.8], [33, 257.4])),
    bed(ring([-270.3, 251.8], [-269.6, 251.8], [-269.5, 257.6], [-270.2, 257.6]), { lift: 0.5, cluster: "westGate", view: 115, flowers: Object.freeze({ size: Object.freeze([0.11, 0.16]), density: 50 }) }),
    yardBed(ring([-40, 199.8], [-23.4, 199.8], [-23.4, 202.2], [-40, 202.2]), 2.05, GOLDEN, GOLDEN_LEAF),
    yardBed(ring([-46.8, 186.2], [-41.2, 186.2], [-41.2, 188.2], [-46.8, 188.2]), 1.4, MAGENTA),
    yardBed(ring([-35.8, 186.2], [-30.2, 186.2], [-30.2, 188.2], [-35.8, 188.2]), 1.4, MAGENTA),
    bed(ring([43.8, 231.1], [46, 231.3], [46, 232], [43.8, 231.9]), SMALL_BUSH),
  ]),
});
