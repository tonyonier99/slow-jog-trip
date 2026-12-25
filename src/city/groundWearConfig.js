import { ACTIVE_CITY, CITY } from "./cityConfig.js";
import { ROAD_SCAN } from "./roadScanConfig.js";

const ASPHALT_TINTS = Object.freeze({ meilun: 0xbcc6cc, fengchia: 0xaaa9a6 });
const PAINT_TONES = Object.freeze({ fengchia: 0.6 });
const PATCH_SHARES = Object.freeze({ meilun: 0.1 });

export const GROUND_WEAR = Object.freeze({
  asphaltTint: ASPHALT_TINTS[ACTIVE_CITY] ?? 0xd2d2d2,
  asphalt: Object.freeze({
    patchCell: 7.5,
    patchShare: PATCH_SHARES[ACTIVE_CITY] ?? 0.3,
    patchSize: Object.freeze([0.3, 0.85]),
    patchTone: 0.68,
    seamWidth: 0.05,
    seamDepth: 0.4,
    oilScale: 0.7,
    oilDepth: 0.4,
    oilRough: 0.55,
    crackScale: 0.35,
    crackWidth: 0.018,
    crackDepth: 0.6,
    crackFade: Object.freeze([12, 35]),
    ageScale: 0.025,
    age: Object.freeze([0.86, 1.12]),
    ...(CITY.asphaltWear ?? {}),
  }),
  slab: Object.freeze({
    size: Object.freeze([4, 4]),
    joint: 0.012,
    jointDepth: 0.45,
    jointFade: Object.freeze([10, 45]),
    tone: Object.freeze([0.88, 1.08]),
    keepColour: 0.45,
    stainScale: 0.4,
    stainDepth: 0.25,
  }),
  tracks: Object.freeze({
    twoWay: 4.8,
    gauge: 1.55,
    width: 0.42,
    darken: 0.16,
    polish: 0.72,
    wander: 0.12,
    wanderScale: 0.05,
    patchy: Object.freeze([0.25, 0.75]),
    patchyScale: 0.08,
    fade: Object.freeze([25, 70]),
    edge: 0.5,
    grit: 0x8b8474,
    gritShare: 0.55,
    gritScale: 1.7,
    ...(CITY.roadScan ? ROAD_SCAN.tracks : {}),
  }),
  paint: Object.freeze({ tone: PAINT_TONES[ACTIVE_CITY] ?? 1, scale: 1.6, wornFrom: 0.42, wornTo: 0.75, worn: 0.62, dirt: 0.12, ...(CITY.paintWear ?? {}) }),
  curb: Object.freeze({ tone: 1.35, foot: 0.06, footShade: 0.6 }),
});
