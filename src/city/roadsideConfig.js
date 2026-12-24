import { slab } from "./minquanFrame.js";

const area = (x, z) => Object.freeze({ x: Object.freeze(x), z: Object.freeze(z) });

export const ROADSIDE = Object.freeze({
  sites: Object.freeze({
    qijiaochuan: Object.freeze({ area: area([-3892, -1740], [-2600, -1000]), scooterArea: area([-3892, -2452], [-2600, -1000]), classes: Object.freeze(["lane", "street"]), names: null, mirrors: 0.7, boxes: 0.35, scooters: 0.3 }),
    meilun: Object.freeze({ area: area([-200, 260], [-380, 130]), classes: Object.freeze(["lane", "street", "avenue"]), names: Object.freeze(["民權路", "民權五街", "民權八街"]), mirrors: 0.6, boxes: 0.45, scooters: 0.2, boxSkip: Object.freeze([Object.freeze([-72, -44, -82, -52])]), boxRings: Object.freeze([slab(-113, 418, -20, 20)]) }),
  }),
  touch: 1.2,
  mirror: Object.freeze({ across: 0.9, homeReach: 4, radius: 0.3 }),
  box: Object.freeze({ every: 46, out: 0.75, radius: 0.55 }),
  scooter: Object.freeze({ every: 4.2, out: 0.9, homeReach: 5.5, radius: 0.4, jitter: 0.35, colors: Object.freeze([0xd9d9d6, 0x2a2c30, 0x9c2f2a, 0x3a5e8c, 0xe8e6df, 0x6d7275]) }),
  salt: 4409,
  look: Object.freeze({
    pole: 0x8d9296,
    mirrorFrame: 0xe0682a,
    mirrorFace: 0xd7dde2,
    cabinet: 0x8f9a8c,
    cabinetDark: 0x6f786d,
    base: 0xa8a6a0,
    range: 140,
    mirrorRoughness: 0.35,
    mirrorMetal: 0.55,
    boxRoughness: 0.65,
    boxMetal: 0.15,
  }),
});
