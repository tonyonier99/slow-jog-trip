import { MINWU_TEAL } from "./minwuStreetConfig.js";

const span = (from, to) => Object.freeze([from, to]);

export const TEAL_COLORS = Object.freeze({ tealMetal: 0x74e6f0, tealWall: 0xe9edf4, tealPost: 0x2f4652, tealSeam: 0x9aa3ac });

export const TEAL_HALL = Object.freeze({
  length: MINWU_TEAL.length,
  depth: MINWU_TEAL.depth,
  wall: Object.freeze({ top: 3.1, material: "fhWhite", seams: Object.freeze([1.9, 2.5]), seam: Object.freeze([0.03, 0.012]), sill: Object.freeze([0.12, 0.1]) }),
  glass: Object.freeze({ y: span(3.2, 5.5), inset: 0.18, core: 3.2, every: 1.58, lowEvery: 4.2, transom: 4.7, post: Object.freeze([0.07, 0.1]), pier: Object.freeze([0.11, 0.12]), pierEvery: 3, tones: Object.freeze(["glassHotelDark", "glassHotelBlue", "glassHotelDark", "glassHotel", "glassHotelDark"]) }),
  eave: Object.freeze({ y: span(5.5, 5.65), out: 0.32, material: "steel" }),
  band: Object.freeze({ y: span(5.65, 8), out: 0.22, thick: 0.18, material: "fhTeal", seamEvery: 3.5 }),
  ground: Object.freeze({ s: span(0.4, 8.6), y: span(0.9, 2.65), proud: 0.02, material: "glassHotelDark" }),
  roof: 6.9,
});
