import { CITY } from "./cityConfig.js";

const ON = CITY.brightWalls === true;
const brightOf = (building) => building.named?.bright ?? building.district?.bright;
const liftLook = (building) => building.named?.lift ?? building.district?.lift ?? 1;

export const BRIGHT_KEY = ON ? "-bright" : "";
export const BRIGHT_VERTEX_HEAD = ON ? "attribute float aBright;\nvarying float vBright;" : "";
export const BRIGHT_VERTEX_BODY = ON ? "vBright = aBright;" : "";
export const BRIGHT_FRAGMENT_HEAD = ON ? "varying float vBright;" : "";
export const BRIGHT_KEEP = ON ? "kept = mix(kept, wallLuma, vBright);" : "";
export const brightBuffers = () => (ON ? { aBright: [] } : {});
export const brightSizes = (buffers) => (buffers.aBright ? { aBright: 1 } : {});
export const liftOf = (building) => (ON ? liftLook(building) : 1);
export const brightSeed = (seed, building) => (ON && brightOf(building) ? { ...seed, bright: brightOf(building) } : seed);
