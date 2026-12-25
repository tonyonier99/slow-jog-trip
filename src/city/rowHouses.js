import * as THREE from "three";
import { groundAt } from "./groundHeight.js";
import { mergeBySkin, partKit } from "./rowHouseKit.js";
import { doorParts, windowParts, benchParts, railParts, potParts } from "./rowHouseFront.js";
import { coupletMesh, coupletSpots } from "./rowHouseCouplets.js";

function frameOf(item) {
  const [[x0, z0], [x1, z1]] = item.front;
  const width = Math.hypot(x1 - x0, z1 - z0);
  const along = [(x1 - x0) / width, (z1 - z0) / width];
  const at = (u, v) => [x0 + along[0] * u - along[1] * v, z0 + along[1] * u + along[0] * v];
  const floor = groundAt(...at(width / 2, 0.8)) + 0.02 - (item.drop ?? 0);
  const corners = [at(0, 0), at(width, 0), at(0, item.depth), at(width, item.depth), at(width / 2, 0)];
  const low = Math.min(...corners.map((spot) => groundAt(...spot))) - floor;
  const matrix = new THREE.Matrix4().makeRotationY(Math.atan2(-along[1], along[0])).setPosition(x0, floor, z0);
  return { width, at, floor, low, matrix, groundAt: (u, v) => groundAt(...at(u, v)) - floor };
}

function roofParts(item, frame, look, kit) {
  const { roof: R } = look;
  const C = { ...look.colors, ...item.trim };
  const [W, D, half] = [frame.width, item.depth, item.depth / 2];
  const slope = item.rise / half;
  const angle = Math.atan(slope);
  const length = (half + R.overhang) / Math.cos(angle);
  const span = W + 2 * R.side;
  const near = (half - R.overhang) / 2;
  const heightAt = (v) => item.eave + v * slope + R.thick / 2;
  const slabs = [kit.box("tin", [span, R.thick, length], [W / 2, heightAt(near), near], C.roof, -angle), kit.box("tin", [span, R.thick, length], [W / 2, heightAt(near), D - near], C.roof, angle)];
  const eaveY = item.eave - R.overhang * slope - R.fascia[0] / 2;
  const fascias = [-R.overhang - R.fascia[1] / 2, D + R.overhang + R.fascia[1] / 2].map((v) => kit.box("paint", [span, R.fascia[0], R.fascia[1]], [W / 2, eaveY, v], C.fascia));
  const ridge = kit.box("tin", [span, R.ridge[1], R.ridge[0]], [W / 2, item.eave + item.rise + R.thick, half], C.ridge);
  return [...slabs, ...fascias, ridge];
}

function wallParts(item, frame, look, kit) {
  const [W, D, low, eave] = [frame.width, item.depth, frame.low - look.sink, item.eave];
  const P = { ...look.plinth, ...item.plinth };
  const gableSkin = item.upper?.skin ?? item.body.skin;
  const gableColor = item.upper?.color ?? item.body.color;
  const parts = [
    kit.box(item.body.skin, [W, eave - low, D], [W / 2, (eave + low) / 2, D / 2], item.body.color),
    kit.box(P.skin, [W + 0.04, P.height - low, D + 0.04], [W / 2, (P.height + low) / 2, D / 2], P.color),
    ...[0, W].map((u) => kit.side(gableSkin, u, [[0, eave], [D, eave], [D / 2, eave + item.rise]], gableColor)),
  ];
  if (item.face) parts.push(kit.box(item.face.skin, [W, eave - P.height, 0.04], [W / 2, (eave + P.height) / 2, -0.02], item.face.color));
  if (item.upper) parts.push(...upperParts(item, frame, kit));
  return [...parts, ...westParts(item, P, look, kit)];
}

function upperParts(item, frame, kit) {
  const { from, skin, color } = item.upper;
  const [W, D, tall] = [frame.width, item.depth, item.eave - item.upper.from];
  const y = from + tall / 2;
  const west = item.west ? [] : [kit.box(skin, [0.03, tall, D], [-0.025, y, D / 2], color)];
  return [
    kit.box(skin, [W + 0.06, tall, 0.03], [W / 2, y, -0.025], color),
    kit.box(skin, [W + 0.06, tall, 0.03], [W / 2, y, D + 0.025], color),
    ...west,
    kit.box(skin, [0.03, tall, D], [W + 0.025, y, D / 2], color),
  ];
}

function westParts(item, P, look, kit) {
  const side = item.west;
  if (!side) return [];
  const D = item.depth;
  const turn = new THREE.Matrix4().makeRotationY(Math.PI / 2).setPosition(0, 0, D);
  const panel = kit.box(side.skin, [D, item.eave - P.height, 0.04], [D / 2, (item.eave + P.height) / 2, -0.02], side.color);
  const parts = [panel, ...side.windows.flatMap((win) => windowParts(win, { width: D }, look, kit))];
  return parts.map((piece) => ({ ...piece, geometry: piece.geometry.applyMatrix4(turn) }));
}

function awningParts(item, frame, look, kit) {
  const A = item.awning;
  if (!A) return [];
  const W = frame.width;
  const fascia = item.trim?.fascia ?? look.colors.fascia;
  const angle = Math.atan(A.drop / A.depth);
  const lowEdge = A.height - A.drop;
  const count = Math.max(2, Math.round(W / A.bay) + 1);
  const postAt = (k) => 0.06 + (k * (W - 0.12)) / (count - 1);
  const posts = Array.from({ length: count }, (_, k) => {
    const bottom = frame.groundAt(postAt(k), -A.depth + 0.06) - look.sink;
    return kit.box("plank", [A.post, lowEdge - bottom, A.post], [postAt(k), (lowEdge + bottom) / 2, -A.depth + 0.06], look.colors.post);
  });
  return [
    kit.box("tin", [W - 0.06, 0.035, Math.hypot(A.depth, A.drop)], [W / 2, A.height - A.drop / 2, -A.depth / 2], look.colors.awning, -angle),
    kit.box("plank", [W - 0.06, A.skirt, 0.03], [W / 2, lowEdge - A.skirt / 2 + 0.03, -A.depth], look.colors.post),
    kit.box("paint", [W - 0.06, 0.08, 0.035], [W / 2, lowEdge + 0.05, -A.depth - 0.02], fascia),
    ...posts,
  ];
}

function houseParts(item, look, kit) {
  const frame = frameOf(item);
  const front = [
    ...item.doors.flatMap((door) => doorParts(door, frame, look, kit)),
    ...item.windows.flatMap((win) => windowParts(win, frame, look, kit)),
    ...(item.bench ? benchParts(item.bench, frame, look, kit) : []),
    ...(item.rail ? railParts(item.rail, frame, look, kit) : []),
    ...(item.pots ? potParts(item.pots, frame, look, kit) : []),
    ...(item.extras ?? []).map(({ skin, size, at, color, tilt }) => kit.box(skin, size, at, color, tilt)),
  ];
  const pieces = [...wallParts(item, frame, look, kit), ...roofParts(item, frame, look, kit), ...awningParts(item, frame, look, kit), ...front];
  return pieces.map((piece) => ({ ...piece, geometry: piece.geometry.applyMatrix4(frame.matrix) }));
}

function shedRoof(item, frame, look, kit) {
  const { roof: R } = look;
  const [W, D] = [frame.width, item.depth];
  const slope = (item.high - item.low) / D;
  const angle = Math.atan(slope);
  const surface = (v) => item.low + v * slope + R.thick;
  const roof = kit.box("rust", [W + 2 * R.side, R.thick, (D + 2 * R.overhang) / Math.cos(angle)], [W / 2, (item.low + item.high) / 2 + R.thick / 2, D / 2], item.roof, -angle);
  const junk = item.junk.map((thing) => kit.box(thing.skin ?? "paint", thing.size, [thing.at[0] * W, surface(thing.at[1] * D) + thing.size[1] / 2, thing.at[1] * D], thing.color, thing.tilt ?? -angle));
  const tarps = item.tarps.map((tarp) => kit.box("paint", [tarp.width, tarp.drop, 0.02], [tarp.at * W, item.low - tarp.drop / 2 + 0.04, -R.overhang * 0.6], tarp.color, 0.12));
  return [roof, ...junk, ...tarps];
}

function shedParts(item, look, kit) {
  const frame = frameOf(item);
  const [W, D, low] = [frame.width, item.depth, frame.low - look.sink];
  const walls = [
    kit.box("tin", [W, item.low - low, D], [W / 2, (item.low + low) / 2, D / 2], item.walls),
    kit.box("tin", [W, item.high - item.low, 0.05], [W / 2, (item.low + item.high) / 2, D - 0.025], item.walls),
    ...[0, W].map((u) => kit.side("tin", u, [[0, item.low], [D, item.low], [D, item.high]], item.walls)),
  ];
  return [...walls, ...shedRoof(item, frame, look, kit)].map((piece) => ({ ...piece, geometry: piece.geometry.applyMatrix4(frame.matrix) }));
}

function coupletPlaces(look) {
  return look.houses.flatMap((item) => {
    const frame = frameOf(item);
    return item.doors.flatMap((door) => coupletSpots(door, frame, look).map((spot) => ({ spot, matrix: frame.matrix })));
  });
}

export function buildRowHouses(look, textures, faces) {
  const group = new THREE.Group();
  group.name = "row-houses";
  const kit = partKit(look.skins);
  const pieces = [...look.houses.flatMap((item) => houseParts(item, look, kit)), ...look.sheds.flatMap((item) => shedParts(item, look, kit))];
  group.add(...mergeBySkin(pieces, look.skins, textures, "row-houses"), ...coupletMesh(coupletPlaces(look), look, faces));
  return group;
}

export function rowHouseStops(look) {
  if (!look) return [];
  const { step, radius } = look.stop;
  return [...look.houses, ...look.sheds].flatMap((item) => {
    const frame = frameOf(item);
    const columns = Math.max(1, Math.round(frame.width / step));
    const rows = Math.max(1, Math.round(item.depth / step));
    return Array.from({ length: columns * rows }, (_, k) => {
      const [x, z] = frame.at(((k % columns) + 0.5) * (frame.width / columns), (Math.floor(k / columns) + 0.5) * (item.depth / rows));
      return { at: [x, z], radius };
    });
  });
}
