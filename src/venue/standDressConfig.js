export const DRESS = Object.freeze({
  doorway: Object.freeze({ width: 1.5, height: 2.1, jamb: 0.16, proud: 0.12, leafBack: 0.12, leaf: 0.04 }),
  pipe: Object.freeze({ size: 0.12, standoff: 0.08, shoe: 0.35 }),
  campus: Object.freeze({
    pierEvery: 6.4,
    pier: Object.freeze([0.5, 0.45]),
    coping: Object.freeze([0.25, 0.55]),
    recess: 0.1,
    grille: Object.freeze({ every: 0.3, bar: 0.08, depth: 0.12, back: 0.18 }),
    centreLeaves: "glassDoor",
    seats: Object.freeze({ color: 0xaab5a6, pan: Object.freeze([0.36, 0.06]), back: Object.freeze([0.34, 0.06]), lift: 0.04, pedestal: 0.2, aisleGap: 0.7, endGap: 0.4 }),
    vomitory: Object.freeze({ width: 2.6, rows: Object.freeze([4, 8]), wall: 0.2, parapet: 0.9, roof: 0.2 }),
    fascia: Object.freeze({ height: 0.45, thick: 0.3, drop: 0.1 }),
    frontStairs: Object.freeze({ width: 1.2, rise: 0.2, tread: 0.3, inset: 0.5, gap: 0.55, rail: 1, bar: 0.06, posts: 4 }),
    backWall: Object.freeze({ windows: Object.freeze([-8.4, 8.4]), window: Object.freeze([1.2, 0.9]), lift: 10.2, doors: Object.freeze([-12.4, 12.4]) }),
  }),
  county: Object.freeze({
    rail: Object.freeze({ height: 1.05, bar: 0.07, postEvery: 1.6, rails: Object.freeze([0.12, 0.55]), color: 0x8b4f33 }),
    walkway: Object.freeze({ level: 3.2, depth: 1.4, slab: 0.3, skin: 0.06, proud: 0.03 }),
    openings: Object.freeze({ count: 4, size: Object.freeze([1.9, 1.7]), lift: 0.9 }),
    // 規則見 docs/技術規範.md 第 9 節第 115 條。
    parapet: Object.freeze({ height: 0.6, thick: 0.25, color: 0x8b4f33 }),
    upper: Object.freeze({ flag: Object.freeze({ x: 1.4, lift: 7.3, proud: 0.03 }), windows: Object.freeze({ xs: Object.freeze([4.1, -1.4]), size: Object.freeze([1.9, 1.4]), lift: 7.6, proud: 0.05 }) }),
    roofLamps: Object.freeze({ count: 0, inset: 1.6, post: Object.freeze([0.14, 0.7]), head: Object.freeze([0.55, 0.42, 0.32]), tipDeg: 28, glass: 0.04 }),
    endBlock: Object.freeze({ side: -1, door: Object.freeze([1, 2.2]), inset: 3 }),
    joints: Object.freeze({ every: 7.2, width: 0.06, proud: 0.015 }),
    porch: Object.freeze({ rise: 0.18, tread: 0.28, width: 1.6, gap: 0.3, blueTop: 0.9, rail: 1, bar: 0.06, posts: 4 }),
    sideStairs: Object.freeze({ width: 1.5, wall: 0.2, posts: 5 }),
  }),
});

export const DRESS_LOOK = Object.freeze({
  recess: 0x34332f,
  pipe: 0x9b9d98,
  doorBrown: 0x6b4a33,
  lampHousing: 0x2e3134,
});

export const GRIME = Object.freeze({
  color: 0x2f2a22,
  column: 0.35,
  proud: 0.008,
  streak: Object.freeze({ alpha: Object.freeze([0.25, 0.75]), reach: Object.freeze([0.35, 1]), midShare: 0.55 }),
  splash: Object.freeze({ height: 0.55, alpha: Object.freeze([0.3, 0.6]), mid: Object.freeze([0.2, 0.6]) }),
  drip: 1.4,
  // 見 docs/技術規範.md 第 9 節第 152 條「看台污漬片」：翼部背牆外面離座位最後一排的距離（牆厚）。
  wingBack: 0.3,
  salt: 61,
});

export const LANDMARK_DRESS = Object.freeze({
  gym: Object.freeze({ mullionEvery: 1.8, mullion: Object.freeze([0.14, 0.1]), transoms: Object.freeze([2.7, 5.2]), bandEvery: 1.6, band: Object.freeze([0.16, 0.12]), doors: Object.freeze({ count: 3, width: 3.6, height: 2.6 }) }),
  tower: Object.freeze({ tanks: Object.freeze([Object.freeze([-0.3, 0.25]), Object.freeze([0.3, 0.25])]), tank: Object.freeze([4.2, 2.6, 2.8]), plinth: 0.4, penthouse: Object.freeze([7, 3.4, 0.45]), penthouseAt: Object.freeze([0.3, -0.2]), color: 0xb8b6ae }),
});
