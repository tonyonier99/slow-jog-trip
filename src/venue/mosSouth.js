import { post } from "../city/landmarkParts.js";
import { MOS_SOUTH } from "./mosSouthConfig.js";
import { PLAZA_TOP, rod } from "./mosGateKit.js";
import { diamond, mullions, prism, quadMesh, railing, slab, slabs, slopeWall } from "./mosParts.js";

// 規則見 docs/技術規範.md 第 9 節第 164 條「第三輪」：南段架空圓柱、弧面磚牆房間、弧形清水模量體與陽台、退縮店面、有洞白牆、擋土牆與植栽帶。
const S = MOS_SOUTH;

function drumWindow([a, b]) {
  const [y0, y1] = S.drum.window;
  const length = Math.hypot(b[0] - a[0], b[1] - a[1]);
  const out = [-(b[1] - a[1]) / length, (b[0] - a[0]) / length];
  const point = (share, y, lift) => [a[0] + (b[0] - a[0]) * share + out[0] * lift, y, a[1] + (b[1] - a[1]) * share + out[1] * lift];
  const { inset, bar, split } = S.drum;
  const pane = quadMesh("mosLit", [{ points: [point(0.04, y0, inset), point(0.96, y0, inset), point(0.96, y1, inset), point(0.04, y1, inset)], toward: [out[0], 0, out[1]] }]);
  const uprights = Array.from({ length: split + 1 }, (_, index) => 0.04 + (0.92 * index) / split).map((share) => rod("mosCream", point(share, y0, inset), point(share, y1, inset), bar / 2, 4));
  return [pane, ...uprights, ...[y0, y1].map((y) => rod("mosCream", point(0.02, y, inset), point(0.98, y, inset), bar / 2, 4))];
}

function drum() {
  const { ring, glazed } = S.drum;
  const windows = ring.slice(glazed[0], glazed[1]).map((from, index) => [from, ring[glazed[0] + index + 1]]);
  return [prism("mosTile", ring, [PLAZA_TOP, S.soffit]), ...windows.flatMap(drumWindow)];
}

function volume() {
  const { ring, y, lip, joints, joint } = S.volume;
  const { niche } = S.balcony;
  const face = S.balcony.z[0];
  const seams = joints.map((level) => slab("mosJoint", [ring[3][0], ring[4][0]], [level, level + joint], [face - 0.01, face + 0.006]));
  const { z, y: tall, frame } = S.sideWindow;
  const wall = ring[0][0];
  return [
    prism("mosPier", ring, y),
    prism("mosSoffit", ring, [y[0] - lip, y[0]]),
    ...seams,
    slab("mosInk", niche.x, niche.y, [face - 0.02, face + 0.012]),
    slab("mosCream", [wall - 0.06, wall], tall, z),
    slab("mosGlass", [wall - 0.08, wall - 0.05], [tall[0] + frame, tall[1] - frame], [z[0] + frame, z[1] - frame]),
  ];
}

function balcony() {
  const { x, z, y, rail, every, bar } = S.balcony;
  const side = (at) => slab("mosCream", [at - bar / 2, at + bar / 2], [y[1] + rail - bar, y[1] + rail], z);
  return [slab("mosPier", x, y, z), ...railing("mosCream", { x, z: z[1] - bar, y: y[1], height: rail, every, bar }), side(x[0]), side(x[1])];
}

const pane = ({ x, y, z, cols, rows }, look, bar = 0.07) => [slab(look, x, y, [z - 0.03, z]), ...mullions("mosCream", { x, y, z, cols, rows, bar })];

function cafe() {
  const { x, y, z, street, side, bar, frame, skin } = S.cafe;
  const face = x[0];
  const step = (side.z[1] - side.z[0]) / side.cols;
  const posts = Array.from({ length: side.cols + 1 }, (_, index) => side.z[0] + step * index).map((at) => slab(frame, [face - skin - bar, face - skin], side.y, [at - bar / 2, at + bar / 2]));
  const lintel = side.y[0] + (side.y[1] - side.y[0]) * side.lintel;
  return [
    slab("mosInk", x, y, z),
    slab("mosHole", [face - skin, face], side.y, side.z),
    slab("mosLit", [face - skin * 1.4, face], street.lamp, side.z),
    ...posts,
    ...[side.y[0], lintel, side.y[1]].map((level) => slab(frame, [face - skin - bar, face - skin], [level - bar / 2, level + bar / 2], side.z)),
    slab("mosHole", street.x, street.y, [z[1], z[1] + skin]),
    slab("mosLit", street.x, street.lamp, [z[1], z[1] + skin * 1.4]),
    ...mullions("mosInk", { x: street.x, y: street.y, z: z[1] + skin * 1.4, cols: street.cols, rows: street.rows, bar }),
  ];
}

function arcade() {
  const { radius, sides } = S.pillar;
  const { rear, ceiling } = S;
  return [
    slab("mosSoffit", ceiling.x, ceiling.y, ceiling.z),
    ...S.strips.map(({ x, z }) => slab("mosLit", x, S.strip, z)),
    ...S.pillars.map(({ at: [x, z] }) => post("mosPier", radius, S.soffit - PLAZA_TOP, [x, PLAZA_TOP, z], sides)),
    slab("mosHole", rear.x, rear.y, [rear.z - 0.05, rear.z]),
    ...pane({ ...rear.window, z: rear.z + 0.04 }, "mosPaveLight"),
  ];
}

function southEnd() {
  const { floor, glass, posts, fence } = S.south;
  const { radius, rise, low, pole, sides } = S.parasol;
  return [
    slab("mosPaveBase", floor.x, [0, PLAZA_TOP], floor.z),
    slab("mosHole", glass.x, glass.y, [glass.z - 0.06, glass.z]),
    ...mullions("mosSteel", { ...glass, bar: 0.08, rows: [0.75] }),
    ...posts.map(([x, z]) => post("mosPier", S.pillar.radius, S.soffit - PLAZA_TOP, [x, PLAZA_TOP, z], S.pillar.sides)),
    ...railing("mosCream", fence),
    ...S.south.parasol.flatMap(([x, z]) => [post("mosSteel", pole, low, [x, PLAZA_TOP, z], 6), post("mosForest", radius, rise, [x, PLAZA_TOP + low - rise, z], sides, pole)]),
  ];
}

function streetEdge() {
  const { retaining, cheek, strip2, bed, tub, plinth } = S;
  return [
    slab("mosOldWall", retaining.x, [0, retaining.height], retaining.z),
    slopeWall("mosOldWall", cheek.x, cheek.z, cheek.h),
    slab("mosOldWall", strip2.x, [0, strip2.height], strip2.kerb),
    slab("mosSoil", strip2.x, [0, strip2.soil], [retaining.z[1], strip2.kerb[0]]),
    slab("mosSoil", bed.x, [0, bed.top], bed.z),
    ...S.tubs.flatMap(([x, z]) => [post("mosOldWall", tub.radius, tub.height, [x, 0, z], tub.sides), post("mosSoil", tub.radius * 0.9, 0.02, [x, tub.height, z], tub.sides)]),
    slab("mosOldWall", plinth.x, [0, plinth.top], plinth.z),
  ];
}

function furniture() {
  const { totem, lamp, shrub } = S;
  const [tx, tz] = totem.at;
  const [lx, lz] = lamp.at;
  return [
    post("mosInk", totem.radius, totem.height, [tx, 0, tz], 8),
    ...totem.blocks.map(({ look, size, y }) => slab(look, [tx - size[0] / 2, tx + size[0] / 2], [y, y + size[1]], [tz - 0.14, tz + 0.14])),
    post("mosSteel", lamp.radius, lamp.height, [lx, 0, lz], 10),
    slab("mosOldWall", [lx - lamp.foot / 2, lx + lamp.foot / 2], [0, lamp.foot], [lz - lamp.foot / 2, lz + lamp.foot / 2]),
    rod("mosSteel", [lx, lamp.height, lz], [lx, lamp.height + 0.3, lz + lamp.arm], lamp.radius * 0.7, 6),
    ...shrub.trunk.slice(1).map((point, index) => rod("mosStone", shrub.trunk[index], point, shrub.radius, 6)),
  ];
}

export function southPieces() {
  return [
    ...slabs(S.walls),
    ...S.upper.flatMap((spec) => pane(spec, "mosHole")),
    ...railing("mosCream", S.terrace),
    ...S.holes.at.map(([x, y]) => diamond("mosHole", S.holes.size, [x, y, S.holes.z])),
    ...drum(), ...volume(), ...balcony(), ...cafe(), ...arcade(), ...southEnd(), ...streetEdge(), ...furniture(),
  ];
}

const rect = ([x0, x1], [z0, z1]) => [[x0, z0], [x1, z0], [x1, z1], [x0, z1]];

export const southSolids = () => [
  S.drum.ring,
  rect(S.cafe.x, S.cafe.z),
  rect([S.retaining.x[0], S.end], [S.retaining.z[0], S.strip2.kerb[1]]),
  rect([S.cafe.x[1], S.bed.x[0]], S.cafe.z),
  rect([S.bed.x[0], S.end], [S.back, S.retaining.z[1]]),
  rect(S.plinth.x, S.plinth.z),
  rect([S.courtHedge.x - S.courtHedge.scale / 2, S.drum.ring[0][0]], [S.courtHedge.z[1], S.courtHedge.z[0]]),
];

export const southStops = () => S.pillars.map(({ at: point }) => ({ at: point, radius: S.pillar.radius }));

export function southHedges() {
  const { crown } = S.shrub;
  const { x: courtX, z: courtZ, scale: courtScale } = S.courtHedge;
  const court = { from: [courtX, courtZ[0]], to: [courtX, courtZ[1]], scale: courtScale, lift: courtScale * S.hedgeLift, tint: S.hedgeTint };
  return [...S.hedges.map(({ x, z, scale }) => ({ from: [x[0], z], to: [x[1], z], scale, lift: scale * S.hedgeLift, tint: S.hedgeTint })), court, { from: [crown.x[0], crown.z], to: [crown.x[1], crown.z], scale: crown.scale, lift: crown.lift }];
}
