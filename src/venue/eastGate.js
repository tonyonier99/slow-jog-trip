import { beam, box, piece } from "../city/landmarkParts.js";
import { metricPlane } from "./chainLink.js";
import { hash } from "../city/planMath.js";
import { EAST_GATE, EAST_MESH, EAST_STICKS, EAST_WIRES } from "./eastGateConfig.js";
import { islandPieces, islandSolids, northPieces, northSolids, pillarPieces, pillarSolids, planterPieces, planterSolids } from "./eastRing.js";
import { kioskPieces, kioskSolids } from "./eastKiosk.js";
import { bannerPieces } from "./eastBanner.js";
import { cornerPieces, cornerSolids } from "./eastCorner.js";

function leafPieces([hx, hz], angle, direction) {
  const { width, height, kick, frame } = EAST_GATE.southLeaves;
  const [dx, dz] = [Math.cos(angle) * direction, Math.sin(angle) * direction];
  const end = [hx + dx * width, hz + dz * width];
  const yaw = Math.atan2(-dz, dx);
  const mid = [(hx + end[0]) / 2, (hz + end[1]) / 2];
  const rail = (y) => beam("wallIron", [hx, y, hz], [end[0], y, end[1]], [frame, frame]);
  const stile = ([x, z]) => beam("wallIron", [x, 0, z], [x, height, z], [frame, frame]);
  const barsHeight = height - kick - frame;
  return [
    piece("ironBars", metricPlane(width, barsHeight).rotateY(yaw).translate(mid[0], kick + barsHeight / 2, mid[1])),
    beam("wallIron", [hx, kick / 2, hz], [end[0], kick / 2, end[1]], [frame / 2, kick]),
    rail(kick),
    rail(height - frame / 2),
    stile([hx, hz]),
    stile(end),
  ];
}

function southPieces() {
  const { hinges, swing } = EAST_GATE.southLeaves;
  return hinges.flatMap((hinge, index) => leafPieces(hinge, swing[index], index === 0 ? 1 : -1));
}

function slatPieces() {
  const { look, line: [[x0, z0], [x1, z1]], height, board, gap, depth, seam, sway, post, every } = EAST_GATE.slats;
  const length = Math.hypot(x1 - x0, z1 - z0);
  const along = (share) => [x0 + (x1 - x0) * share, z0 + (z1 - z0) * share];
  const boards = Math.floor(height / (board + gap));
  const posts = Math.ceil(length / every) + 1;
  const plank = (index, bay) => {
    const y = height - board / 2 - index * (board + gap) + (hash(index * 31 + bay, 7) - 0.5) * 2 * sway;
    const [[ax, az], [bx, bz]] = [along(bay / (posts - 1) + seam / length), along((bay + 1) / (posts - 1) - seam / length)];
    return beam(look, [ax, y, az], [bx, y, bz], [depth, board]);
  };
  const upright = (index) => {
    const [x, z] = along(index / (posts - 1));
    return box(look, [post, height, post], [x, 0, z]);
  };
  return [...Array.from({ length: boards * (posts - 1) }, (_, index) => plank(index % boards, Math.floor(index / boards))), ...Array.from({ length: posts }, (_, index) => upright(index))];
}

function slatSolids() {
  const { line: [[x0, z0], [x1, z1]], stop } = EAST_GATE.slats;
  const length = Math.hypot(x1 - x0, z1 - z0);
  const [nx, nz] = [(-(z1 - z0) / length) * stop, ((x1 - x0) / length) * stop];
  return [[[x0 - nx, z0 - nz], [x1 - nx, z1 - nz], [x1 + nx, z1 + nz], [x0 + nx, z0 + nz]]];
}

function southSolids() {
  const { hinges, swing, width, stop } = EAST_GATE.southLeaves;
  return hinges.map(([hx, hz], index) => {
    const direction = index === 0 ? 1 : -1;
    const [dx, dz] = [Math.cos(swing[index]) * direction, Math.sin(swing[index]) * direction];
    const [nx, nz] = [-dz * stop, dx * stop];
    const [ex, ez] = [hx + dx * width, hz + dz * width];
    return [[hx - nx, hz - nz], [ex - nx, ez - nz], [ex + nx, ez + nz], [hx + nx, hz + nz]];
  });
}

const meshRuns = () => EAST_MESH.line.slice(1).map((to, index) => [EAST_MESH.line[index], to]);

function meshRun([[x0, z0], [x1, z1]]) {
  const { height, low, every, tube, post } = EAST_MESH;
  const length = Math.hypot(x1 - x0, z1 - z0);
  const yaw = Math.atan2(-(z1 - z0), x1 - x0);
  const count = Math.ceil(length / every);
  const spots = Array.from({ length: count + 1 }, (_, index) => [x0 + ((x1 - x0) * index) / count, z0 + ((z1 - z0) * index) / count]);
  const rail = (y) => beam("eastSteel", [x0, y, z0], [x1, y, z1], [tube, tube]);
  const net = metricPlane(length, height - low).rotateY(yaw).translate((x0 + x1) / 2, (height + low) / 2, (z0 + z1) / 2);
  return [piece("eastNet", net), rail(low), rail(height), ...spots.map(([x, z]) => box("eastSteel", [post, height, post], [x, 0, z]))];
}

function treeWires() {
  const { trunk: [x, z], height, foot, turns, radius } = EAST_WIRES;
  return turns.map((turn) => beam("eastSteel", [x, height, z], [x + Math.cos(turn) * foot, 0, z + Math.sin(turn) * foot], [radius * 2, radius * 2]));
}

const bushSticks = () => EAST_STICKS.spots.map(([x, z]) => box("eastSteel", [EAST_STICKS.size, EAST_STICKS.height, EAST_STICKS.size], [x, 0, z]));

function meshSolids() {
  return meshRuns().map(([[x0, z0], [x1, z1]]) => {
    const length = Math.hypot(x1 - x0, z1 - z0);
    const [nx, nz] = [(-(z1 - z0) / length) * EAST_MESH.stop, ((x1 - x0) / length) * EAST_MESH.stop];
    return [[x0 - nx, z0 - nz], [x1 - nx, z1 - nz], [x1 + nx, z1 + nz], [x0 + nx, z0 + nz]];
  });
}

const PARTS = Object.freeze({
  mesh: Object.freeze({ pieces: () => [...meshRuns().flatMap(meshRun), ...treeWires(), ...bushSticks()], solids: meshSolids }),
  south: Object.freeze({ pieces: southPieces, solids: southSolids }),
  slats: Object.freeze({ pieces: slatPieces, solids: slatSolids }),
  plaza: Object.freeze({ pieces: islandPieces, solids: islandSolids }),
  kiosk: Object.freeze({ pieces: kioskPieces, solids: kioskSolids }),
  north: Object.freeze({ pieces: northPieces, solids: northSolids }),
  planter: Object.freeze({ pieces: planterPieces, solids: planterSolids }),
  corner: Object.freeze({ pieces: cornerPieces, solids: cornerSolids }),
  banner: Object.freeze({ pieces: bannerPieces, solids: () => [] }),
  pillar: Object.freeze({ pieces: pillarPieces, solids: pillarSolids }),
});

export const eastGatePieces = ({ part }) => PARTS[part].pieces();

export const eastGateSolids = ({ part }) => PARTS[part].solids();

export const eastGatePoints = ({ at }) => [at];
