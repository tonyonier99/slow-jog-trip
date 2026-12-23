// 見 docs/技術規範.md 第 9 節第 202 條「文華路照街景」。
const at = (x, z) => Object.freeze([x, z]);
const list = (...items) => Object.freeze(items);
const run = (wall, from, to, out = 1) => list(at(wall + out, from), at(wall + out, to));

export const WENHWA = Object.freeze({
  paintSkip: list(list(-299, -110, -274, 200), list(-303, -300, -288, -114), list(-300, 200, -255, 256)),
  stallAreas: list(list(-300, 238, -262, 312)),
  poleFree: list(list(-291, -100, -286, -52)),
  scooters: list(
    run(-298.4, -106, -92.2),
    run(-298, -90, -85.4),
    run(-297.8, -84.8, -72.8),
    run(-297.4, -72.2, -65.5),
    run(-297.2, -65.4, -55.7),
    run(-296.9, -55.6, -41.4),
    run(-296.6, -41.2, -30.2),
    run(-298.4, -30.1, -25.2),
    run(-298, -18.6, -13.7),
    run(-295.8, -13.4, 7.6),
    run(-287.6, -19.6, -16.4),
    run(-287.3, -11.2, -7.4),
  ),
  red: list(
    list(at(-274.6, 206), at(-277.35, 204), at(-279.55, 115)),
    list(at(-281.55, 104.5), at(-281.55, 40), at(-281.6, 24.5), at(-284.9, 19), at(-286.1, -8.7)),
    list(at(-288.05, -54), at(-290.15, -94), at(-290.9, -108)),
    list(at(-291, -118), at(-292.7, -161.2), at(-293.4, -213.5), at(-294.6, -279)),
    list(at(-295.8, -118), at(-297.5, -161.2), at(-298.2, -213.5), at(-299.4, -279)),
    list(at(-295.8, -30), at(-295.4, -7.4)),
  ),
  redWidth: 0.13,
});
