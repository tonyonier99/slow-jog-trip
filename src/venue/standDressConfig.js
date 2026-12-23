export const DRESS = Object.freeze({
  doorway: Object.freeze({ width: 1.5, height: 2.1, jamb: 0.16, proud: 0.12, leafBack: 0.12, leaf: 0.04 }),
  pipe: Object.freeze({ size: 0.12, standoff: 0.08, shoe: 0.35 }),
  county: Object.freeze({
    rail: Object.freeze({ height: 1, bar: 0.05, postEvery: 1.6, rails: Object.freeze([0.5]), color: 0xe9e8e3 }),
    walkway: Object.freeze({ level: 3.2, depth: 1.4, slab: 0.3, skin: 0.06, proud: 0.03 }),
    openings: Object.freeze({ count: 4, size: Object.freeze([2.9, 1.75]), lift: 1.0 }),
    upper: Object.freeze({ flag: Object.freeze({ x: 0, lift: 5.35, proud: 0.03 }), windows: Object.freeze({ xs: Object.freeze([4.1, -4.1]), size: Object.freeze([2.9, 1.25]), lift: 6, proud: 0.05 }) }),
    endBlock: Object.freeze({ side: -1 }),
    joints: Object.freeze({ every: 7.2, width: 0.06, proud: 0.015 }),
    porch: Object.freeze({ rise: 0.18, tread: 0.28, width: 1.6, gap: 0.3, rail: 1, bar: 0.06, posts: 4 }),
    sideStairs: Object.freeze({ sides: Object.freeze([-1]), width: 1.5, wall: 0.2, posts: 5 }),
  }),
});

export const DRESS_LOOK = Object.freeze({
  recess: 0x34332f,
  pipe: 0x9b9d98,
  lampHousing: 0x2e3134,
});

export const GRIME = Object.freeze({
  color: 0x2f2a22,
  column: 0.35,
  proud: 0.008,
  streak: Object.freeze({ alpha: Object.freeze([0.25, 0.75]), reach: Object.freeze([0.35, 1]), midShare: 0.55 }),
  splash: Object.freeze({ height: 0.55, alpha: Object.freeze([0.3, 0.6]), mid: Object.freeze([0.2, 0.6]) }),
  drip: 1.4,
  salt: 61,
});

export const LANDMARK_DRESS = Object.freeze({
  gym: Object.freeze({ mullionEvery: 1.8, mullion: Object.freeze([0.14, 0.1]), transoms: Object.freeze([2.7, 5.2]), bandEvery: 1.6, band: Object.freeze([0.16, 0.12]), doors: Object.freeze({ count: 3, width: 3.6, height: 2.6 }) }),
  tower: Object.freeze({ tanks: Object.freeze([Object.freeze([-0.3, 0.25]), Object.freeze([0.3, 0.25])]), tank: Object.freeze([4.2, 2.6, 2.8]), plinth: 0.4, penthouse: Object.freeze([7, 3.4, 0.45]), penthouseAt: Object.freeze([0.3, -0.2]), color: 0xb8b6ae }),
});
