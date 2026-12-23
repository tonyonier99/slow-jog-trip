// 西門方尖碑、警衛亭與碑北側柵門的尺寸。見 docs/技術規範.md 第 9 節第 205 條「方尖碑」「警衛亭」。
const at = (x, z) => Object.freeze([x, z]);
const pair = (low, high) => Object.freeze([low, high]);
const ring = (...points) => Object.freeze(points.map(([s, t]) => at(s, t)));

const STADIUM_SIDES = 6;
const halfRound = ([cx, cz], radius, from) => Array.from({ length: STADIUM_SIDES + 1 }, (_, index) => {
  const angle = ((from + (180 * index) / STADIUM_SIDES) * Math.PI) / 180;
  return at(cx + radius * Math.cos(angle), cz + radius * Math.sin(angle));
});
export const stadium = ([x0, x1], [z0, z1]) => {
  const radius = (x1 - x0) / 2;
  const cx = (x0 + x1) / 2;
  return Object.freeze([...halfRound([cx, z0 + radius], radius, 180), ...halfRound([cx, z1 - radius], radius, 0)]);
};

export const WEST_PYLON = Object.freeze({
  look: "westGranite",
  // 西面外框 [z, y]：照 A01、A02、A08 三張反推。
  outline: ring([226.9, 0], [226.6, 19.15], [225.16, 19.2], [223.45, 6.0], [222.4, 5.2], [220.4, 4.55], [220.4, 0]),
  high: 19.2,
  west: pair(-270.6, -270.05),
  east: pair(-268.0, -268.75),
  courses: Object.freeze({ look: "westGroove", every: 1.2, from: 1.9, tall: 0.03, proud: 0.012 }),
  name: Object.freeze({ key: "pylonName", at: pair(225.55, 12.75), gap: 0.03 }),
  planter: Object.freeze({ ring: stadium([-272.25, -267.2], [218.4, 228.4]), high: 0.72, wall: 0.34, look: "westGranite", soil: "westSoil", fill: 0.6 }),
  shrubs: Object.freeze({ box: Object.freeze({ width: 0.75, height: 0.5, lift: 0.55 }), tint: 0x4b5e2c, cards: "westShrub", lines: Object.freeze([Object.freeze([at(-271.4, 219.8), at(-271.45, 227.2)]), Object.freeze([at(-271, 227.5), at(-268.4, 227.5)]), Object.freeze([at(-271, 219.4), at(-268.4, 219.4)])]) }),
});

export const WEST_BOOTH = Object.freeze({
  look: "westGranite",
  dark: "westPane",
  frame: "westFrame",
  x: pair(-270.3, -264.4),
  z: pair(238.3, 244.5),
  high: 4.2,
  cap: Object.freeze({ over: 0.05, tall: 0.12 }),
  joints: Object.freeze([1.05, 2.1, 3.15]),
  joint: Object.freeze({ tall: 0.025, proud: 0.008, look: "westGroove" }),
  windows: Object.freeze([
    Object.freeze({ side: "west", span: pair(239.0, 242.3), y: pair(1.25, 3.1), panes: 4 }),
    Object.freeze({ side: "north", span: pair(-269.6, -265.2), y: pair(1.25, 3.0), panes: 4 }),
    Object.freeze({ side: "south", span: pair(-269.4, -266), y: pair(1.25, 3.0), panes: 3 }),
  ]),
  recess: 0.04,
  bar: 0.07,
  slabs: Object.freeze([
    Object.freeze({ x: pair(-270.3, -264.4), z: pair(235, 238.3), y: pair(3.05, 3.55) }),
    Object.freeze({ x: pair(-264.4, -262), z: pair(238.3, 244.5), y: pair(3.0, 3.88) }),
  ]),
  posts: Object.freeze([at(-262.4, 238.7), at(-264.3, 235.3), at(-269.9, 235.3)]),
  post: Object.freeze({ radius: 0.13, sides: 10, look: "westWhite" }),
});

export const WEST_FENCE = Object.freeze({
  runs: Object.freeze([
    Object.freeze({ from: at(-273.0, 206.0), to: at(-270.0, 213.9), y: pair(0.12, 2.15) }),
    Object.freeze({ from: at(-269.6, 216.0), to: at(-269.6, 218.2), y: pair(0.12, 1.75) }),
  ]),
  rail: 0.07,
  look: "westWhite",
  pier: Object.freeze({ x: pair(-270.1, -269.1), z: pair(214.3, 215.8), high: 2.35, look: "westGranite" }),
});

const boxRing = ([x0, x1], [z0, z1]) => Object.freeze([at(x0, z0), at(x1, z0), at(x1, z1), at(x0, z1)]);
export const WEST_STONE_SOLIDS = Object.freeze([
  WEST_PYLON.planter.ring,
  boxRing(WEST_BOOTH.x, WEST_BOOTH.z),
  boxRing(WEST_FENCE.pier.x, WEST_FENCE.pier.z),
  ...WEST_FENCE.runs.map(({ from, to }) => Object.freeze([at(from[0] - 0.12, from[1]), at(from[0] + 0.12, from[1]), at(to[0] + 0.12, to[1]), at(to[0] - 0.12, to[1])])),
]);
