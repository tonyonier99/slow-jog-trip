import { beam, box, post } from "../city/landmarkParts.js";
import { EAST_RING } from "./eastRingConfig.js";

// 見 docs/技術規範.md 第 9 節第 204 條。
const segmentsOf = (points) => points.slice(1).map((point, index) => [points[index], point]);
const lengthOf = ([a, b]) => Math.hypot(b[0] - a[0], b[1] - a[1]);
const along = ([a, b], share) => [a[0] + (b[0] - a[0]) * share, a[1] + (b[1] - a[1]) * share];

function ringAlong(segment, width) {
  const [[x0, z0], [x1, z1]] = segment;
  const length = lengthOf(segment);
  const [nx, nz] = [(-(z1 - z0) / length) * (width / 2), ((x1 - x0) / length) * (width / 2)];
  return [[x0 - nx, z0 - nz], [x1 - nx, z1 - nz], [x1 + nx, z1 + nz], [x0 + nx, z0 + nz]];
}

const boxRing = ({ at: [x, z], size: [width, , depth] }) => [[x - width / 2, z - depth / 2], [x + width / 2, z - depth / 2], [x + width / 2, z + depth / 2], [x - width / 2, z + depth / 2]];
const blockPiece = ({ look, at: [x, z], size }) => box(look, size, [x, 0, z]);
const level = (look, [a, b], y, size) => beam(look, [a[0], y, a[1]], [b[0], y, b[1]], size);

export function islandPieces() {
  const { island, greyWall } = EAST_RING;
  return [...segmentsOf(island.line).map((segment) => level(island.look, segment, island.height / 2, [island.width, island.height])), blockPiece(greyWall)];
}

export const islandSolids = () => [...segmentsOf(EAST_RING.island.line).map((segment) => ringAlong(segment, EAST_RING.island.width)), boxRing(EAST_RING.greyWall)];

function panelPieces() {
  const { look, line, low, height, thick, every, post: size, rail } = EAST_RING.panels;
  return segmentsOf(line).flatMap((segment) => {
    const count = Math.ceil(lengthOf(segment) / every);
    const posts = Array.from({ length: count + 1 }, (_, index) => along(segment, index / count)).map(([x, z]) => box(look, [size, height, size], [x, 0, z]));
    return [level(look, segment, low + (height - low) / 2, [thick, height - low]), level(look, segment, height, [rail, rail]), ...posts];
  });
}

function canopyPieces() {
  const { look, steel, x: [west, , east], z: [north, south], low, rise, thick, steps, slope, strips, post: radius, posts } = EAST_RING.canopy;
  const heightAt = (z) => low + rise * ((south - z) / (south - north)) ** 2;
  const zs = Array.from({ length: steps + 1 }, (_, index) => north + ((south - north) * index) / steps);
  const wide = (east - west) / strips;
  const roof = Array.from({ length: strips }, (_, index) => index).flatMap((index) => {
    const x = west + wide * (index + 0.5);
    const raise = (slope * index) / (strips - 1);
    return segmentsOf(zs).map(([a, b]) => beam(look, [x, heightAt(a) + raise, a], [x, heightAt(b) + raise, b], [wide, thick]));
  });
  const edge = segmentsOf(zs).map(([a, b]) => beam(steel, [east, heightAt(a) + slope, a], [east, heightAt(b) + slope, b], [thick / 2, thick * 1.4]));
  return [...roof, ...edge, ...posts.flatMap((z) => [[west, 0], [east, slope]].map(([x, raise]) => post(steel, radius, heightAt(z) + raise, [x, 0, z], 8)))];
}

export const northPieces = () => [...panelPieces(), ...canopyPieces(), blockPiece(EAST_RING.endWall)];

export function northSolids() {
  const { panels, canopy, endWall } = EAST_RING;
  const foot = canopy.post * 4;
  const posts = canopy.posts.flatMap((z) => [canopy.x[0], canopy.x[2]].map((x) => boxRing({ at: [x, z], size: [foot, 0, foot] })));
  return [...segmentsOf(panels.line).map((segment) => ringAlong(segment, panels.post * 2)), ...posts, boxRing(endWall)];
}

export function planterPieces() {
  const { look, groove, line, width, height, every, slot } = EAST_RING.planter;
  const [segment] = segmentsOf(line);
  const count = Math.floor(lengthOf(segment) / every);
  const slots = Array.from({ length: count }, (_, index) => {
    const [from, to] = [-0.5, 0.5].map((side) => along(segment, (index + 0.5 + (side * slot[0]) / every) / count));
    return level(groove, [from, to], height / 2, [width + 0.02, slot[1]]);
  });
  return [level(look, segment, height / 2, [width, height]), ...slots];
}

export const planterSolids = () => segmentsOf(EAST_RING.planter.line).map((segment) => ringAlong(segment, EAST_RING.planter.width));

export const pillarPieces = () => [blockPiece(EAST_RING.pillar)];
export const pillarSolids = () => [boxRing(EAST_RING.pillar)];
