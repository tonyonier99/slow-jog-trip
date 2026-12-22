// 規則見 docs/技術規範.md 第 9 節第 180 條：圖書館西面入口與屋頂量體的零件（數字在 libraryHallConfig.js），東面在 libraryEastFace.js。
import { LIBRARY_HALL } from "./libraryHallConfig.js";
import { libraryEastModels } from "./libraryEastFace.js";

const C = LIBRARY_HALL.colors;
const pair = (a, b) => Object.freeze([a, b]);
const list = (...items) => Object.freeze(items.map((item) => Object.freeze(item)));
const panel = (near, span, y, out, color) => ({ kind: "panel", near, span, y, out, color, fixed: true });
const mirror = ([a, b]) => pair(-b, -a);

function westStair() {
  const { near, landing, stair, cheeks } = LIBRARY_HALL.west;
  const from = landing.out[1];
  const stepSpan = pair(-stair.half, stair.half);
  const cheekSide = pair(stair.half, landing.half);
  return [
    panel(near, pair(-landing.half, landing.half), pair(0, landing.top), landing.out, C.step),
    { kind: "steps", near, span: stepSpan, count: stair.count, rise: stair.rise, run: stair.run, from, color: C.step, fixed: true },
    { kind: "rails", near, span: stepSpan, at: stair.rails, count: stair.count, rise: stair.rise, run: stair.run, from, height: stair.railHeight, bar: 0.06, post: 0.05, color: C.rail, fixed: true },
    ...cheeks.flatMap(({ out, top }) => [panel(near, cheekSide, pair(0, top), out, C.podium), panel(near, mirror(cheekSide), pair(0, top), out, C.podium)]),
  ];
}

function westPorch() {
  const { near, wall, pier, banner, door, posts, canopy } = LIBRARY_HALL.west;
  return [
    panel(near, wall.span, wall.y, wall.out, C.white),
    panel(near, pier.span, pier.y, pier.out, C.white),
    panel(near, banner.span, banner.y, banner.out, C.banner),
    { kind: "grid", near, span: door.span, y: door.y, out: door.out, glass: C.door, barColor: C.doorBar, bar: 0.1, cols: door.cols, rows: 1, fixed: true },
    ...posts.at.map((s) => panel(near, pair(s - posts.size / 2, s + posts.size / 2), posts.y, posts.out, C.post)),
    { kind: "gull", near, span: canopy.span, profile: canopy.profile, depth: canopy.depth, thick: canopy.thick, color: C.canopy, edge: Object.freeze({ ...canopy.edge, color: C.canopyEdge }), post: 0, inset: 0, posts: list(), fixed: true },
  ];
}

function westGrounds() {
  const { near, planters, well, roof } = LIBRARY_HALL.west;
  return [
    ...planters.map(({ span, out, top }) => panel(near, span, pair(0, top), out, C.plant)),
    panel(near, well.span, pair(0, well.curb), well.out, C.podium),
    { kind: "guard", near, span: well.span, levels: list(well.curb), t: (well.out[0] + well.out[1]) / 2, height: well.rail, bar: 0.05, post: 0.05, every: well.every, mid: 0.5, color: C.rail, fixed: true },
    panel(near, roof.span, roof.y, roof.out, C.roof),
  ];
}

export const LIBRARY_HALL_MODELS = list(...westStair(), ...westPorch(), ...westGrounds(), ...libraryEastModels());
