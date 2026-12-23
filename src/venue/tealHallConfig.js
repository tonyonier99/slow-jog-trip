const span = (from, to) => Object.freeze([from, to]);

export const TEAL_COLORS = Object.freeze({ tealMetal: 0x55c3d6, tealWall: 0xe9edf4, tealRoofHouse: 0xc9cfd4, tealPost: 0x2f4652, tealSeam: 0x9aa3ac });

export const TEAL_HALL = Object.freeze({
  length: 35,
  depth: 8.2,
  wall: Object.freeze({ top: 3.5, material: "tealWall", seams: Object.freeze([2.15, 2.85]), seam: Object.freeze([0.03, 0.012]), sill: Object.freeze([0.12, 0.1]) }),
  glass: Object.freeze({ y: span(3.6, 5.45), inset: 0.18, core: 3.2, every: 1.75, lowEvery: 5.25, transom: 4.95, post: Object.freeze([0.07, 0.1]), pier: Object.freeze([0.2, 0.16]), pierEvery: 3, tones: Object.freeze(["glassHotelBlue", "glassHotelSky", "glassHotel", "glassHotelSky"]) }),
  eave: Object.freeze({ y: span(5.45, 5.6), out: 0.32, material: "steel" }),
  band: Object.freeze({ y: span(5.6, 7.7), out: 0.22, thick: 0.18, material: "tealMetal", seamEvery: 3.5 }),
  roof: 6.6,
  roofHouse: Object.freeze({ x: span(20, 31.3), z: span(3, 8), y: span(6.6, 11), material: "tealRoofHouse" }),
  boards: Object.freeze([Object.freeze({ x: 26.4, size: Object.freeze([1.05, 0.7]), low: 1.35 }), Object.freeze({ x: 27.4, size: Object.freeze([0.5, 0.34]), low: 0.95 })]),
  board: Object.freeze({ z: -1.62, thick: 0.03, material: "whitewash" }),
});
