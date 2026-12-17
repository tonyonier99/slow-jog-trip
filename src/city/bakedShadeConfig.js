// 規則見 docs/技術規範.md 第 9 節第 64 條。

const FOLDER = "assets/city/qijiaochuan/shade";

export const BAKED_SHADE = Object.freeze({
  files: Object.freeze({ high: `${FOLDER}/shade.jpg`, low: `${FOLDER}/shade_low.jpg`, cells: `${FOLDER}/shade.json` }),
  receivers: Object.freeze(["ground", "riverbank", "promenade", "terraces", "roads", "treeGround"]),
  height: Object.freeze({ low: -4, span: 6 }),
  push: 0.25,
  rise: 0.85,
  flat: Object.freeze({ up: Object.freeze([0.5, 0.8]), band: Object.freeze([0.18, 0.32]), below: -0.3 }),
  fade: Object.freeze([90, 150]),
  strength: Object.freeze({ sky: 1.2, contact: 1.8 }),
  direct: Object.freeze({
    high: Object.freeze({ contact: 1, sky: 0.15 }),
    low: Object.freeze({ contact: 1, sky: 0.55 }),
  }),
  bake: Object.freeze({
    segments: Object.freeze([3, 4, 5, 6, 7, 8, 9, 10, 11]),
    chainage: Object.freeze([2400, 5860]),
    corridor: 45,
    cell: 48,
    texels: 150,
    gutter: 4,
    columns: 20,
    directions: 128,
    skyReach: 30,
    contactReach: 1.4,
    flatTop: 0.45,
    bridgeGap: 1.5,
    lift: 0.05,
    instanceMargin: 36,
    blender: Object.freeze({ leafOpacity: 0.6, passes: 8, nudge: 0.002 }),
  }),
});
