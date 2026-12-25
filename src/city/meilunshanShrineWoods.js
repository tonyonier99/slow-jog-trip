import { HILL_LOT } from "./meilunshanLook.js";
const range = (low, high) => Object.freeze([low, high]);
const ring = (...points) => Object.freeze(points.map(([x, z]) => Object.freeze([x, z])));

export const SHRINE_GROVES = Object.freeze([
  ring([-74, 65.6], [-73.6, 62.4], [-62.4, 66.2], [-56.8, 75.4], [-56.0, 84], [-58.0, 95.2], [-51.2, 106.8], [-55, 107.4], [-62.2, 95], [-60, 83.4], [-60.4, 75.4], [-63.6, 69.6], [-70.4, 66.2]),
]);

const TALL_MIX = Object.freeze({ tall: 3, canopy: 3, round: 2 });
export const SHRINE_ZONE = Object.freeze({ name: "shrineEdge", ring: ring([-79, 40], [-45, 40], [-35, 100], [-45, 140], [-66, 140], [-62, 95], [-62, 84], [-66, 74], [-76, 66]), edge: TALL_MIX, deep: TALL_MIX, scales: Object.freeze({ edge: range(0.8, 1.1), deep: range(0.9, 1.25) }) });

const tree = (x, z, kit, scale, yaw = 0) => Object.freeze({ at: Object.freeze([x, z]), kit, scale, yaw });
export const SHRINE_TREES = Object.freeze([
  Object.freeze({ ...tree(-84.4, 72.3, "spread", 1.2, 0.4), dim: 0.4, squash: 1.2 }),
  Object.freeze({ ...tree(-87.4, 75.5, "spread", 0.55, 2.0), dim: 0.6 }),
  tree(-90.6, 79.6, "tall", 0.5, 4.1),
  tree(-86.6, 76.2, "tall", 0.42, 1.1),
  Object.freeze({ ...tree(-72.4, 63.6, "canopy", 1.45, 2.0), dim: 0.45 }),
  tree(-68.6, 66.4, "round", 1.35, 0.6),
  tree(-63.2, 67.4, "canopy", 1.4, 3.1),
  tree(-58.4, 80.6, "canopy", 1.45, 0.2),
  tree(-59.0, 88.4, "round", 1.4, 4.0),
  tree(-59.8, 95.4, "canopy", 1.4, 5.1),
  tree(-53.0, 108.4, "canopy", 1.4, 2.6),
  tree(-56.6, 118.2, "canopy", 1.35, 3.7),
  tree(-81.0, 94.0, "tall", 0.38, 0.5),
  tree(-79.0, 97.6, "round", 0.5, 2.2),
  tree(-76.4, 101.2, "tall", 0.42, 3.3),
]);

const EDGE_NORTH = ring([-74.6, 65.4], [-70.8, 66.8], [-65.4, 69.2]);
const EDGE_EAST = ring([-64.2, 72.4], [-60.8, 78.6], [-59.9, 83.6], [-61.9, 95.2], [-54.7, 107.6], [-61.4, 121.6]);
const LOT_SIDE = Object.freeze([-0.77, 0.64]);
const PATH_SIDE = Object.freeze([0.61, 0.79]);
const LANE_SIDE = Object.freeze([0.87, -0.49]);
const ROAD_NORTH = Object.freeze([-0.6, -0.8]);
const LAND_WEST = Object.freeze([-0.84, 0.55]);
const LAND_EAST = Object.freeze([0.84, -0.55]);
const RIVER_SIDE = Object.freeze([0.8, -0.6]);
const BANK_SIDE = Object.freeze([-0.8, 0.6]);
const SOUTH_SIDE = Object.freeze([-0.16, -0.99]);
const wall = (line, cards, height, width, out, lift = 0) => Object.freeze({ line, cards, out, box: Object.freeze({ width, height, lift }) });
const PATH_STEPS = ring([-79.4, 52.4], [-71.9, 46.5], [-64.0, 40.7]);
const LANE_WEST = ring([-88.7, 94.0], [-66.9, 132.6]);
export const SHRINE_LEAF_WALLS = Object.freeze([
  wall(EDGE_NORTH, "woodsEdge", 3.2, 1.6, LOT_SIDE),
  wall(EDGE_EAST, "woodsEdge", 3.4, 1.6, LOT_SIDE),
  wall(ring([-74.6, 62.6], [-70.2, 63.8], [-62.6, 67.6]), "woodsDeep", 7.5, 2.4, LOT_SIDE),
  wall(ring([-60.4, 69.8], [-57.6, 76.4], [-56.9, 83.6], [-58.9, 95.0], [-51.8, 107.2], [-57.6, 121.6]), "woodsDeep", 8.0, 2.4, LOT_SIDE),
  wall(ring([-78.6, 48.0], [-73.6, 44.1], [-67.0, 38.9]), "woodsEdge", 3.0, 1.4, PATH_SIDE),
  wall(ring([-85.0, 78.9], [-87.6, 84.0], [-82.1, 92.4]), "laneHedge", 0.35, 0.7, LANE_SIDE, 0.4),
  wall(LANE_WEST, "laneIxora", 0.75, 0.9, LANE_SIDE),
  wall(HILL_LOT.hedge, "lotHedge", 0.75, 0.9, Object.freeze([-1, 0])),
  wall(ring([74.77, 81.31], [74.5, 79.93], [76.56, 78.22], [79.11, 76.78], [81.22, 75.15], [83.33, 74.96]), "vineMound", 2.6, 1.1, ROAD_NORTH),
  wall(ring([75.55, 82.0], [75.61, 80.16], [78.11, 78.16], [81.11, 76.42], [83.65, 76.18]), "vineMound", 2.8, 1.4, ROAD_NORTH, 2.0),
  wall(ring([76.76, 82.4], [76.99, 80.33], [79.77, 78.26], [83.54, 77.69]), "vineMound", 2.4, 2.4, ROAD_NORTH, 4.2),
  wall(ring([74.55, 81.22], [77.36, 84.51]), "vineMound", 5.2, 1.4, LAND_WEST),
  wall(ring([83.77, 75.15], [85.91, 78.88]), "vineMound", 5.6, 1.4, LAND_EAST),
  wall(ring([75.22, 81.26], [75.83, 79.54], [77.94, 77.91], [80.0, 77.15]), "vineThatch", 1.9, 0.9, ROAD_NORTH, 4.9),
  wall(ring([-53.5, 168.4], [-59.2, 169.4]), "riverEdge", 3.6, 1.6, SOUTH_SIDE),
  wall(ring([-59.2, 169.4], [-69.5, 163.8]), "riverEdge", 3.6, 1.6, RIVER_SIDE),
  wall(ring([-78.4, 159.4], [-84.8, 149.2], [-94.47, 132.37], [-124.2, 97.4]), "riverEdge", 3.6, 1.6, RIVER_SIDE),
  wall(ring([-61.5, 172.2], [-70.5, 167.0]), "riverDeep", 9.0, 3.0, RIVER_SIDE),
  wall(ring([-79.5, 159.5], [-87.5, 148.5], [-96.6, 133.86], [-126.2, 98.8]), "riverDeep", 9.0, 3.0, RIVER_SIDE),
  wall(ring([-61.33, 155.45], [-65.12, 153.44], [-74.43, 141.31], [-85.27, 125.9]), "bankHedge", 0.6, 0.9, BANK_SIDE, 0.4),
]);

export const SHRINE_STEP_PATH = Object.freeze({ class: "path", name: "忠烈祠側階", steps: true, width: 1.6, line: ring([-79.4, 52.4], [-71.9, 46.5], [-64.0, 40.7]) });

const TINTS = Object.freeze([0xffffff, 0xd9e6bc, 0xc4d39c, 0xeee3b0]);
const row = (line, side, offset, spacing, scale, mix, herbScale) => Object.freeze({ line, side, offset, lift: 0, spacing, scale, tints: TINTS, mix: Object.freeze(mix), herbScale });
const LUSH = Object.freeze({ broad: 3, fern: 2, shrub: 1 });
export const SHRINE_ROWS = Object.freeze([
  row(PATH_STEPS, 1, 1.0, 0.4, range(0.7, 1.0), { broad: 4, fern: 2 }, range(0.9, 1.4)),
  row(PATH_STEPS, 1, 1.9, 0.55, range(1.2, 1.7), LUSH, range(1.2, 1.9)),
  row(PATH_STEPS, 1, 3.2, 0.9, range(1.9, 2.6), { shrub: 2, broad: 1 }, range(1.4, 2.0)),
  row(PATH_STEPS, -1, 1.1, 0.5, range(0.5, 0.8), LUSH, range(0.6, 0.9)),
  row(PATH_STEPS, -1, 1.9, 0.6, range(0.7, 1.0), { fern: 2, shrub: 1, broad: 1 }, range(0.7, 1.1)),
  row(ring([-61.0, 83.6], [-63.0, 94.6], [-55.6, 107.8]), -1, 0.7, 0.55, range(0.7, 1.1), LUSH, range(0.8, 1.3)),
  row(ring([-76.0, 67.6], [-74.4, 65.9], [-70.6, 66.6]), -1, 0.3, 0.55, range(0.6, 1.0), LUSH, range(0.8, 1.3)),
  row(ring([-65.0, 75.4], [-61.0, 83.0]), -1, 0.7, 0.5, range(0.8, 1.2), LUSH, range(1.0, 1.5)),
  ...[-0.5, 0, 0.5].map((offset) => row(ring([-83.0, 90.6], [-76.6, 101.4]), 1, offset, 0.4, range(0.4, 0.6), { fern: 5, shrub: 1 }, range(0.5, 0.8))),
]);

export const SHRINE_SHADE = Object.freeze([
  Object.freeze({ dim: 0.92, ring: ring([-58, 163], [-89.4, 128.8], [-82, 122], [-68, 137], [-60, 141], [-52, 152]) }),
  Object.freeze({ dim: 0.62, ring: ring([-78, 38], [-30, 38], [-30, 142], [-64, 142], [-55, 107], [-63.8, 95], [-61.4, 83.5], [-65, 74.6], [-76.4, 67.4]) }),
  Object.freeze({ dim: 0.55, ring: ring([-140, 70], [-118, 78], [-104, 84.5], [-94.4, 83], [-62, 140], [-62, 156], [-100, 140]) }),
  Object.freeze({ dim: 0.7, ring: ring([-88, 75.4], [-85.5, 75.4], [-79, 90], [-74, 103], [-84, 92]) }),
]);
