const span = (from, to) => Object.freeze([from, to]);

export const WALKWAY = Object.freeze({
  depth: 2.8,
  column: Object.freeze({ every: 7.4, size: 0.4, inset: 0.5, height: 3.35, material: "walkGrey" }),
  beam: Object.freeze({ y: span(3.35, 4.1), web: 0.16, flange: span(0.36, 0.08), material: "walkRust" }),
  deck: Object.freeze({ thick: 0.12, material: "walkGrey" }),
  cross: Object.freeze({ every: 3.7, size: span(0.2, 0.4) }),
  rail: Object.freeze({ top: 5.6, post: 0.09, every: 1.23, bars: Object.freeze([4.5, 4.95, 5.55]), size: span(0.05, 0.12), postMaterial: "walkRust", material: "walkWood" }),
  screen: Object.freeze({ out: 1.55, y: span(0.8, 3.05), post: 0.07, every: 3.7, material: "steel", bars: "barsDark" }),
  vines: Object.freeze({ style: "walkVine", view: 150, box: Object.freeze({ width: 0.7, height: 1.15, lift: 4.35 }), low: Object.freeze({ material: "vine", size: span(0.3, 1.5), y: 4.85 }) }),
  stop: 0.3,
});

export const PLAZA_LAMP = Object.freeze({ height: 3.4, radius: 0.05, foot: Object.freeze([0.16, 0.5]), head: Object.freeze([0.3, 0.42]), material: "lampBlack", stop: 0.2 });
