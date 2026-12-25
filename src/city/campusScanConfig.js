import { CITY } from "./cityConfig.js";
import { NEAR } from "./nearSurfaceConfig.js";
import { LIB_SOUTH } from "./librarySouthConfig.js";
import { SCI_COLORS } from "./sciAeroConfig.js";

const f = Object.freeze;

export const CAMPUS_LINES = Boolean(CITY.campusScan);
export const CAMPUS_SCANNED = CAMPUS_LINES && NEAR.on;

export const CAMPUS_SCAN = f({
  art: f({ color: "assets/surfaces/campus_512.jpg", mask: null, size: 512, layers: 8 }),
  faces: f({
    grain: f({ layer: 0, meters: 0.8, tone: NEAR.wall.tone, depth: NEAR.wall.depth }),
    wash: f({ layer: 1, meters: 0.95, tone: 0.62, depth: 0.75 }),
    paint: f({ layer: 2, meters: 1.7, tone: 0.8, depth: 0.5 }),
    form: f({ layer: 3, meters: 0.9, tone: 0.9, depth: 0.6 }),
    paver: f({ layer: 4, meters: 0.7, tone: 0.75, depth: 0.9 }),
    granite: f({ layer: 5, meters: 0.55, tone: 0.45, depth: 0.45 }),
  }),
  leak: 6,
  soil: 7,
  darkPane: f({ tones: SCI_COLORS.dark, see: 0.06, tone: f([1.9, 2.7]), mirror: 1, panel: f([2.4, 0.9]), bar: 0.012, barColor: 0x59615f }),
  openPane: f({ tones: f([LIB_SOUTH.colors.low]), see: 1, mirror: 0.1, lamp: f([2.1, 1.5, 0.6, 0.06, 1.3]) }),
  fade: f([0.012, 0.06]),
  wall: f({ broad: 0.7, fine: 0.35, streak: 0.5, reach: 1.5, run: 0.4, dirt: 0x77705f, foot: 0.55, footShare: 0.5, footColor: 0x8a8272 }),
  paver: f({ bevel: 0.008, groove: 1.1, tilt: 0.034, soot: 0.16, reach: 0.02, seam: 0.92, wobble: f([-0.0025, 0.003]), spread: f([0.84, 1.13]), soil: 0.85, moss: 0x4b4f39, mossFrom: f([0.51, 0.6]), mossShare: 0.6, stone: 0.28 }),
});
