import { beam, box } from "../city/landmarkParts.js";
import { FINE, onWall, pane, solid } from "./cornerKit.js";
import { northSignGrid } from "./northSigns.js";
import { cooler, lerp, range, slope } from "./xianKit.js";
import { GATE_DRESS as G, HALL_DRESS as H, INNO_DRESS as I, YARD_DRESS as Y } from "./xianCampusConfig.js";

const NORTH = Object.freeze([0, 0, -1]);
const spanBox = (look, [x0, x1], [y0, y1], [z0, z1]) => box(look, [x1 - x0, y1 - y0, z1 - z0], [(x0 + x1) / 2, y0, (z0 + z1) / 2]);

const northFace = (name, [x0, x1], y, z, crop) => northSignGrid(name, y.map((level) => [[x1, level, z], [x0, level, z]]), NORTH, { crop });
const PAPER_CROP = Object.freeze([0, 0.02, 1, 0.68]);
const paper = ({ at: [x, z], y, wide }) => northFace("notice", [x - wide / 2, x + wide / 2], y, z, PAPER_CROP);

function hoardingFace({ line, y, off }) {
  const steps = line.slice(1).map(([x, z], index) => Math.hypot(x - line[index][0], z - line[index][1]));
  const total = steps.reduce((sum, step) => sum + step, 0);
  const shares = line.map((_, index) => steps.slice(0, index).reduce((sum, step) => sum + step, 0) / total);
  return northSignGrid("hoarding", y.map((level) => line.map(([x, z]) => [x, level, z - off])), NORTH, { shares });
}

function barrierPieces([x, z]) {
  const { wide, high, board, stripes, foot } = G.barrier;
  const step = wide / stripes;
  const boards = [high - board, high - board * 2.4].flatMap((low) => range(stripes).map((index) => box(index % 2 ? "xianWhite" : "xianRed", [step, board, 0.03], [x - wide / 2 + step * (index + 0.5), low, z])));
  return [...boards, ...[-1, 1].flatMap((side) => [-1, 1].map((end) => beam("xianIronPale", [x + side * wide * 0.42, 0.05, z + end * foot * 0.5], [x + side * wide * 0.42, high, z], [0.04, 0.04])))];
}

function shadePieces({ x, z, low, high, thick, post }) {
  const top = beam("xianWhite", [x[0], low, (z[0] + z[1]) / 2], [x[1], high, (z[0] + z[1]) / 2], [z[1] - z[0], thick]);
  return [top, ...x.flatMap((px, index) => z.map((pz) => box("xianIronPale", [post, index ? high : low, post], [px + (index ? -0.15 : 0.15), 0, pz + (pz === z[0] ? 0.15 : -0.15)])))];
}

export function gateDress() {
  const { pier, tealBoard: board } = G;
  return [
    hoardingFace(G.hoarding), ...G.notices.map(paper), box("northWall", pier.size, [pier.at[0], 0, pier.at[1]]),
    box("xianTeal", board.size, [board.at[0], board.low, board.at[1]]), ...[-1, 1].map((side) => box("xianIronPale", [0.04, board.low, 0.04], [board.at[0] + side * 0.3, 0, board.at[1]])),
    ...shadePieces(G.shade), ...G.barriers.flatMap(barrierPieces),
  ];
}

function hopperPieces([x0, x1]) {
  const { y, out, at, bar } = H.hopper;
  const span = [lerp(x1, x0, at[1]), lerp(x1, x0, at[0])];
  const z = H.glass.z;
  const tilt = (x) => beam("xianAlu", [x, y[1], z - 0.05], [x, y[0], z - out], [bar, bar]);
  return [...[0, 0.5, 1].map((share) => tilt(lerp(...span, share))), spanBox("xianAlu", span, [y[0], y[0] + bar], [z - out - bar, z - out])];
}

export function hallDress() {
  const { glass, entry, board, wood, ledge } = H;
  const bays = H.bays.slice(1).map((to, index) => [H.bays[index], to]);
  const [woodLow, woodHigh] = wood.y;
  const slats = range(Math.floor((woodHigh - woodLow) / wood.every)).map((index) => spanBox("xianDark", wood.x, [woodLow + index * wood.every, woodLow + index * wood.every + 0.025], [wood.z - 0.02, wood.z + 0.02]));
  const base = [
    ...bays.map(([a, b]) => northFace("hallGlass", [a + glass.inset, b - glass.inset], glass.y, glass.z)),
    ...entry.floors.map((low) => northFace("hallGlass", entry.x, [low, low + entry.high], entry.z)), northFace("gym", board.x, board.y, board.z),
  ];
  if (!FINE) return base;
  return [...base, ...slats, ...H.hopper.bays.flatMap((index) => hopperPieces(bays[index])), ...bays.map(([a, b]) => spanBox("xianIron", [a + 0.5, b - 0.5], ledge.y, [glass.z - ledge.out, glass.z]))];
}

function fencePieces({ from, to }) {
  const { high, every, post } = Y.fence;
  const long = Math.hypot(to[0] - from[0], to[1] - from[1]);
  const count = Math.max(1, Math.round(long / every));
  return onWall([
    pane("xianNet", [0, long], [0.05, high], 0), ...[0.08, high].map((y) => solid("xianIronPale", [0, long], [y - 0.025, y + 0.025], [-0.02, 0.02])),
    ...range(count + 1).map((index) => (long * index) / count).map((s) => solid("xianIronPale", [s - post / 2, s + post / 2], [0, high + 0.05], [-post / 2, post / 2])),
  ], from, to);
}

export function yardDress() {
  const { cabin, unit } = Y;
  return [northFace("cabin", cabin.x, cabin.y, cabin.z), spanBox("northCabin", unit.x, unit.y, unit.z), spanBox("xianWhite", [unit.x[0] - 0.04, unit.x[1] + 0.04], [unit.y[1], unit.y[1] + 0.07], [unit.z[0] - 0.04, unit.z[1] + 0.04]), ...Y.fences.flatMap(fencePieces)];
}

function innoPost(x) {
  const { wide, out, y, joint, line, proud } = I.post;
  const [x0, x1] = [x - wide / 2, x + wide / 2];
  const body = spanBox("xianTileWhite", [x0, x1], y, [I.face - out, I.face]);
  if (!FINE) return [body];
  const levels = range(Math.floor((y[1] - y[0]) / joint)).map((index) => y[0] + joint * (index + 1));
  return [body, ...levels.map((level) => spanBox("xianJoint", [x0 - proud, x1 + proud], [level, level + line], [I.face - out - proud, I.face])), spanBox("xianJoint", [x - line / 2, x + line / 2], y, [I.face - out - proud, I.face - out])];
}

const innoPosts = () => I.posts.map((index) => Math.min(I.first + I.bay * index, I.last - I.post.wide / 2 + 0.03)).flatMap(innoPost);

const tiledRoof = ({ x: [x0, x1], y, out }) => onWall(slope("xianClay", [0, x1 - x0], y, [0, out], "xianWhite"), [x1, I.face], [x0, I.face]);

const rampPiece = ([x0, x1]) => {
  const { y, z } = I.ramp;
  const long = Math.hypot(z[1] - z[0], y[1] - y[0]);
  return beam("northSlab", [(x0 + x1) / 2, y[0] - 0.03, z[0]], [(x0 + x1) / 2, y[1] - 0.03, z[0] + long], [x1 - x0, 0.06]);
};

export function innoDress() {
  const { westUnit: unit } = I;
  const west = onWall(cooler([0, unit.y], 0.05), [unit.x, unit.z - 0.4], [unit.x, unit.z + 0.4]);
  return [...innoPosts(), ...I.notices.map(paper), ...I.ramps.map(rampPiece), ...I.roofs.flatMap(tiledRoof), ...(FINE ? west : [])];
}
