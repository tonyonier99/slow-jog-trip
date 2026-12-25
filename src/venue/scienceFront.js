import * as THREE from "three";
import { mergeVertices } from "three/addons/utils/BufferGeometryUtils.js";
import { hash } from "../city/planMath.js";
import { beam, box, piece } from "../city/landmarkParts.js";
import { QUALITY } from "../quality.js";
import { faceBox, facePipe, louverWindow } from "./schoolFaces.js";
import { EAVE_WING, JAR_ARCHES } from "./scienceFrontConfig.js";

const LOW = QUALITY.id === "low";
const between = ([low, high], share) => low + (high - low) * share;
const middle = ([a, b]) => (a + b) / 2;

function arc([cx, cy], radius, from, to) {
  const steps = LOW ? JAR_ARCHES.lowSteps : JAR_ARCHES.steps;
  return Array.from({ length: steps + 1 }, (_, index) => from + ((to - from) * index) / steps).map((angle) => new THREE.Vector2(cx + radius * Math.cos(angle), cy + radius * Math.sin(angle)));
}

function rightSide(right) {
  const { low, top, topRadius, lowRadius } = JAR_ARCHES;
  return [...arc([right - lowRadius, low + lowRadius], lowRadius, -Math.PI / 2, 0), ...arc([right - topRadius, top - topRadius], topRadius, 0, Math.PI / 2)];
}

function leftSide(left) {
  const { low, top, topRadius, lowRadius } = JAR_ARCHES;
  return [...arc([left + topRadius, top - topRadius], topRadius, Math.PI / 2, Math.PI), ...arc([left + lowRadius, low + lowRadius], lowRadius, Math.PI, Math.PI * 1.5)];
}

function jarBays() {
  const { from, width, step, count } = JAR_ARCHES.bay;
  return Array.from({ length: count }, (_, index) => [from + step * index, from + step * index + width]);
}

function jarWall(face, length, height) {
  const { low, top, half, endHalf, depth } = JAR_ARCHES;
  const point = (x, y) => new THREE.Vector2(x, y);
  const outline = [point(0, 0), point(length, 0), point(length, low), ...leftSide(length - endHalf).reverse(), point(length, top), point(length, height), point(0, height), point(0, top), ...rightSide(half).reverse(), point(0, low)];
  const shape = new THREE.Shape(outline);
  shape.holes = jarBays().map(([left, right]) => new THREE.Path([...rightSide(right), ...leftSide(left)]));
  const geometry = mergeVertices(new THREE.ExtrudeGeometry(shape, { depth, bevelEnabled: false }).translate(0, 0, face.at - depth));
  return piece("arcBeige", geometry);
}

function streaks(face, length, height) {
  const { depth, streaks: spec } = JAR_ARCHES;
  if (LOW) return [];
  return Array.from({ length: Math.floor(length / spec.every) }, (_, index) => index).filter((index) => hash(index, 61) > 0.25).map((index) => {
    const u = spec.every * (index + hash(index, 62));
    const wide = Math.min(between(spec.width, hash(index, 63)), length - u);
    const drop = between(spec.drop, hash(index, 64) ** 2);
    const material = spec.materials[Math.floor(hash(index, 65) * spec.materials.length)];
    return faceBox(material, face, [u, u + wide], [height - drop, height], [depth, depth + spec.proud]);
  });
}

function panelStreaks(face, bays) {
  const { panel, top, topRadius } = JAR_ARCHES;
  if (LOW) return [];
  return bays.flatMap(([left, right], bay) => Array.from({ length: panel.perBay }, (_, index) => {
    const seed = bay * 17 + index;
    const wide = between(panel.width, hash(seed, 71));
    const u = left + 0.3 + (right - left - 0.6 - wide) * hash(seed, 72);
    const high = top - topRadius * 0.6 * hash(seed, 73);
    return faceBox(panel.material, face, [u, u + wide], [Math.max(0.5, high - between(panel.drop, hash(seed, 74) ** 1.6)), high], [0, panel.proud]);
  }));
}

function plumbingPieces(face) {
  const { material, radius, out, neck, risers, runs } = JAR_ARCHES.plumbing;
  const off = JAR_ARCHES.depth + out;
  return [
    ...risers.map(([u, low, high]) => facePipe(material, face, u, [low, high], { radius, out: off })),
    ...risers.map(([u, , high]) => faceBox(material, face, [u - radius, u + radius], [high - radius, high + radius], [off - neck, off + radius])),
    ...runs.map(([from, to, y]) => faceBox(material, face, [from, to + radius], [y - radius, y + radius], [off - radius, off + radius])),
  ];
}

export function jarFace(face, length, height) {
  const { depth, floors, window, windows, windowEdge, pipe, band, half, endHalf } = JAR_ARCHES;
  const bays = [[0, half], ...jarBays(), [length - endHalf, length]];
  const windowAt = ([left, right], side) => (side === "L" ? right - windowEdge.L : left + windowEdge.R);
  return [
    jarWall(face, length, height),
    faceBox("arcCoping", face, [-band.out, length + band.out], [height, height + band.height], [-0.3, depth + band.out]),
    ...streaks(face, length, height),
    ...panelStreaks(face, bays),
    ...bays.flatMap((bay, index) => [...windows[index]].flatMap((side) => floors.flatMap((floor) => louverWindow(face, [windowAt(bay, side), floor], window)))),
    ...(LOW ? [] : bays).map((bay) => facePipe(pipe.material, face, middle(bay), [0.3, JAR_ARCHES.top], pipe)),
    ...plumbingPieces(face),
  ];
}

function windowBay(face, [left, right], floor) {
  const { window, infill } = EAVE_WING;
  const [u0, u1] = [left + window.inset, right - window.inset];
  const [y0, y1] = [floor + window.sill, floor + window.sill + window.height];
  const bars = Array.from({ length: window.lights - 1 }, (_, index) => u0 + ((u1 - u0) * (index + 1)) / window.lights);
  const line = (a, b) => faceBox("frameWhite", face, a, b, [infill, infill + 0.12]);
  return [
    faceBox("frameWhite", face, [u0 - window.frame, u1 + window.frame], [y0 - window.frame, y1 + window.frame], [infill, infill + 0.05]),
    faceBox("glassPale", face, [u0, u1], [y0, y1], [infill, infill + 0.07]),
    ...(LOW ? [] : bars.map((u) => line([u - 0.035, u + 0.035], [y0, y1]))),
    ...(LOW ? [] : [line([u0, u1], [y0 + window.height * window.rail, y0 + window.height * window.rail + 0.06])]),
  ];
}

function cooler(face, [left], floor) {
  const { size, lift, material, vent } = EAVE_WING.cooler;
  const [u0, u1] = [left + 0.75 - size[0] / 2, left + 0.75 + size[0] / 2];
  const [y0, front] = [floor + lift, EAVE_WING.infill + size[2]];
  const body = faceBox(material, face, [u0, u1], [y0, y0 + size[1]], [EAVE_WING.infill, front]);
  if (LOW) return [body];
  return [body, faceBox(vent.material, face, [u0 + vent.inset, u0 + size[0] * 0.68], [y0 + vent.inset, y0 + size[1] - vent.inset], [front, front + vent.proud])];
}

function eaveDrips(face, [from, to]) {
  const { drips, ledges, infill } = EAVE_WING;
  if (LOW) return [];
  const count = Math.floor((to - from) / drips.every);
  return ledges.flatMap(({ y }, level) => Array.from({ length: count }, (_, index) => level * 101 + index).filter((seed) => hash(seed, 81) > 0.35).map((seed) => {
    const u = from + drips.every * ((seed % 101) + hash(seed, 82) * 0.6);
    return faceBox(drips.material, face, [u, u + between(drips.width, hash(seed, 83))], [y - between(drips.drop, hash(seed, 84) ** 1.7), y], [infill, infill + drips.proud]);
  }));
}

function tinRoof({ from, to, y, z }) {
  const { tin, height } = EAVE_WING;
  const middleZ = (z[0] + z[1]) / 2;
  const at = (u) => height + y[0] + ((y[1] - y[0]) * (u - from)) / (to - from);
  const slope = (material, cross, [width, thick], drop) => beam(material, [from, at(from) - drop, cross], [to, at(to) - drop, cross], [width, thick]);
  const count = Math.max(1, Math.round((to - from - tin.inset * 2) / tin.postEvery));
  const posts = Array.from({ length: count + 1 }, (_, index) => from + tin.inset + ((to - from - tin.inset * 2) * index) / count);
  return [
    slope(tin.material, middleZ, [z[1] - z[0], tin.thick], 0),
    slope(tin.material, z[0], [tin.thick, tin.lip], tin.lip / 2),
    ...posts.map((u) => box(tin.postMaterial, [tin.post, at(u) - height, tin.post], [u, height, 0.3])),
  ];
}

export const eaveWingTins = () => EAVE_WING.tins.flatMap(tinRoof);

export function eaveVineRuns(toWorld) {
  const { vines, vine } = EAVE_WING;
  const [near, far] = [toWorld([0, 0]), toWorld([0, -1])];
  const out = [far[0] - near[0], far[1] - near[1]];
  return vines.map(({ u, y }) => ({ cards: vine.cards, line: u.map((along) => toWorld([along, -vine.out])), box: { lift: y[0], height: y[1] - y[0], width: vine.thick }, out }));
}

function storeyBay(face, bay, floor, open, index) {
  const { ribs, infill } = EAVE_WING;
  const lines = (LOW ? [] : ribs.levels).filter((level) => !open || level < 1.2 || level > 3.3).map((level) => faceBox(ribs.material, face, bay, [floor + level, floor + level + ribs.thick], [infill, infill + ribs.out]));
  return [...lines, ...(open ? windowBay(face, bay, floor) : []), ...(open && index % EAVE_WING.cooler.every === 1 ? cooler(face, bay, floor) : [])];
}

const baysOf = (piers) => piers.slice(1).map((to, index) => [piers[index] + EAVE_WING.pier / 2, to - EAVE_WING.pier / 2]);
const pierAt = (face, u, y) => faceBox(EAVE_WING.pierMaterial, face, [u - EAVE_WING.pier / 2, u + EAVE_WING.pier / 2], y, [0, EAVE_WING.out]);

function atticFront(face) {
  const { attic, height, piers, wall, infill, ledge } = EAVE_WING;
  const own = piers.slice(attic.from, attic.to + 1);
  const ends = [own[0] - EAVE_WING.pier / 2, own.at(-1) + EAVE_WING.pier / 2];
  const top = height + attic.rise;
  return [
    faceBox(wall, face, ends, [height, top], [0, infill]),
    ...own.map((u) => pierAt(face, u, [height, top])),
    ...baysOf(own).flatMap((bay, index) => storeyBay(face, bay, height - 0.2, attic.open[index], 0)),
    faceBox(ledge.material, face, [ends[0] - attic.roof.over, ends[1] + attic.roof.over], [top, top + attic.roof.thick], [-3, attic.roof.out]),
  ];
}

export function eaveWingFace(face, [from, to]) {
  const { height, piers, open, wall, infill, storeys, ledges, ledge, downpipes, downpipe } = EAVE_WING;
  return [
    faceBox(wall, face, [from, to], [0, height], [0, infill]),
    ...piers.map((u) => pierAt(face, u, [0, height])),
    ...baysOf(piers).flatMap((bay, index) => storeys.flatMap((floor, level) => storeyBay(face, bay, floor, open[index], index + level))),
    ...eaveDrips(face, [from, to]),
    ...downpipes.map(({ u, y }) => facePipe(downpipe.material, face, u, y, downpipe)),
    ...ledges.map(({ y, out }) => faceBox(ledge.material, face, [from - ledge.over * (out > 0.9 ? 1 : 0), to], [y, y + ledge.thick], [0, out])),
    ...atticFront(face),
  ];
}

export function eaveWingAttic(depth) {
  const { attic, piers, height, wall, pier } = EAVE_WING;
  const [left, right] = [piers[attic.from] - pier / 2, piers[attic.to] + pier / 2];
  return box(wall, [right - left, attic.rise, depth], [(left + right) / 2, height, depth / 2]);
}

export function jarExtras(face, length, depth) {
  const { height, extras, depth: wall } = JAR_ARCHES;
  const { parapet, link } = extras;
  return [
    faceBox("arcBeige", face, [length - parapet.span, length + parapet.out], [height, height + parapet.rise], [-parapet.back, wall + parapet.out]),
    faceBox("arcCoping", face, [length - parapet.span - parapet.out, length + parapet.out * 2], [height + parapet.rise, height + parapet.rise + parapet.cap], [-parapet.back - parapet.out, wall + parapet.out * 2]),
    box("arcBeige", [link.width, link.height, depth - link.back], [-link.width / 2, 0, (depth + link.back) / 2]),
    ...link.windows.map((y) => box("louver", [link.width * 0.5, 1.3, 0.1], [-link.width / 2, y, link.back - 0.03])),
  ];
}
