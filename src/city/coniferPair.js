const LINE_X = -264.4;
const pine = (z, high, reach, { tone = "green", bole = 3.1 } = {}) => Object.freeze({ at: Object.freeze([LINE_X, z]), high, reach, tone, bole });
export const PINES = Object.freeze([
  pine(127.8, 19, 2.7), pine(135.2, 15.4, 1.8), pine(152.7, 15.6, 3.7, { bole: 4.4 }), pine(156.9, 12.8, 2.5, { tone: "rust" }), pine(159.7, 14.4, 2.6),
  pine(122.6, 21.2, 2.9), pine(131.6, 17.8, 2.2), pine(141.4, 15.6, 3.3, { bole: 4.6 }), pine(146.6, 14.2, 3, { bole: 4.8 }), pine(164.1, 16.2, 2),
]);

const placeholder = ({ at }) => Object.freeze({ free: true, boxed: true, ghost: true, at, kit: "juniper", scale: 1 });
export const pineStandIns = (from, to) => PINES.slice(from, to).flatMap((spot) => [placeholder(spot), placeholder(spot)]);
