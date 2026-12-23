import { SCIENCE_LILY } from "./meilunStreetside.js";

const list = (...items) => Object.freeze(items);
const step = (along, wide) => Object.freeze({ along, wide });

export const LILY = Object.freeze({
  salt: 83,
  density: 3.4,
  rows: 3,
  range: 42,
  lift: 0.16,
  scale: list(1.05, 1.5),
  roughness: 0.95,
  tints: list(0xffffff, 0xe6f2c4, 0xfff3b0, 0xd2e6b0, 0xf4e6a0),
  gaps: list(),
  plant: Object.freeze({
    blades: 11,
    length: list(0.75, 1.15),
    width: 0.1,
    arch: list(0.35, 0.95),
    profile: list(step(0, 0.7), step(0.45, 1), step(0.8, 0.75), step(1, 0)),
    shades: list(list(0.01, 0.018, 0.004), list(0.028, 0.05, 0.005), list(0.055, 0.082, 0.008), list(0.135, 0.128, 0.013)),
  }),
  extra: list(list(list(112.65, -275.28), list(126.22, -291.97), list(127.0, -291.34), list(113.43, -274.65)), list(list(90.69, -291.86), list(110.57, -316.31), list(111.65, -315.42), list(91.78, -290.98)), list(list(70.6, -212.1), list(77.8, -220.9), list(79.0, -219.9), list(71.8, -211.1)), list(list(-33.0, -88.14), list(-21.9, -102.83), list(-20.07, -101.44), list(-31.16, -86.76))),
  blooming: Object.freeze({
    rings: list(SCIENCE_LILY),
    tints: list(0xffffff, 0xe2f0d0, 0xf2f6d8),
    shades: list(list(0.003, 0.007, 0.001), list(0.01, 0.028, 0.002), list(0.022, 0.056, 0.004), list(0.05, 0.095, 0.008)),
    density: 4.4,
    bloom: Object.freeze({ every: 6, stalk: 0.82, thick: 0.012, petals: 30, length: 0.085, width: 0.016, green: list(0.02, 0.05, 0.006), white: list(0.62, 0.65, 0.56) }),
  }),
});
