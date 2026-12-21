import * as THREE from "three";
import { mergeGeometries } from "three/addons/utils/BufferGeometryUtils.js";
import { metricGrid, post } from "../city/landmarkParts.js";
import { plaqueMap } from "../city/landmarkText.js";
import { QUALITY } from "../quality.js";
import { frameOf, LETTER_FONT, spot } from "./schoolFacade.js";
import { SCHOOL_FACADES } from "./schoolFacadeConfig.js";
import { porchColumnSpots, porchCurve, towerSpot } from "./schoolBowStops.js";

// 規則見 docs/技術規範.md 第 9 節第 143 條（綜合大樓弧形外凸陽台、圓柱玻璃樓梯間、入口弧形雨遮；照 campus_7、campus_8）。
// curve：back＝靠牆那條直線離牆距離，base＝弧線兩端離牆距離，bulge＝弧線中間再外凸多少。
const SEGMENTS = 12;
const shares = () => Array.from({ length: SEGMENTS + 1 }, (_, index) => index / SEGMENTS);
const bulgeAt = (t, bulge) => bulge * 4 * t * (1 - t);
const along = ([s0, s1], t) => s0 + (s1 - s0) * t;

const arcRow = (frame, span, { base, bulge }, y) => shares().map((t) => spot(frame, along(span, t), base + bulgeAt(t, bulge), y));
const lineRow = (frame, span, back, y) => shares().map((t) => spot(frame, along(span, t), back, y));
const outward = (frame) => [frame.out[0], 0, frame.out[1]];

function arcWall(material, frame, span, curve, [low, high]) {
  return metricGrid(material, [arcRow(frame, span, curve, low), arcRow(frame, span, curve, high)], outward(frame));
}

function endCaps(material, frame, span, { back, base }, [low, high]) {
  return span.map((s, index) => {
    const edge = (o, y) => spot(frame, s, o, y);
    const facing = index === 0 ? [-frame.dir[0], 0, -frame.dir[1]] : [frame.dir[0], 0, frame.dir[1]];
    return metricGrid(material, [[edge(back, low), edge(base, low)], [edge(back, high), edge(base, high)]], facing);
  });
}

export function slabPieces(material, frame, span, curve, [low, thick]) {
  const top = low + thick;
  const ends = curve.base > curve.back ? endCaps(material, frame, span, curve, [low, top]) : [];
  return [
    metricGrid(material, [lineRow(frame, span, curve.back, top), arcRow(frame, span, curve, top)], [0, 1, 0]),
    metricGrid(material, [lineRow(frame, span, curve.back, low), arcRow(frame, span, curve, low)], [0, -1, 0]),
    arcWall(material, frame, span, curve, [low, top]),
    ...ends,
  ];
}

function floorBand(bow, frame, y, top) {
  const { span, near, bulge, slab, parapet, glass } = bow;
  const curve = { back: near, base: near, bulge };
  const band = glass ? [arcWall(glass.material, frame, span, { ...curve, bulge: bulge - glass.inset }, [y + slab + parapet.height, top])] : [];
  return [...slabPieces(bow.material, frame, span, curve, [y, slab]), arcWall(parapet.material, frame, span, curve, [y + slab, y + slab + parapet.height]), ...band];
}

export function bowPieces(bow, storey) {
  const frame = frameOf(bow);
  const levels = bow.floors.map((floor) => floor * storey);
  const capCurve = { back: bow.near, base: bow.near, bulge: bow.bulge + (bow.cap?.out ?? 0) };
  const cap = bow.cap ? slabPieces(bow.material, frame, bow.span, capCurve, [levels.at(-1) + storey, bow.cap.thick]) : [];
  return [...levels.flatMap((y) => floorBand(bow, frame, y, y + storey - bow.slab)), ...cap];
}

export function towerPieces(tower, storey) {
  const { radius, height, sides, rings } = tower;
  const [x, , z] = towerSpot(tower);
  const count = Math.floor(height / storey);
  return [
    post("glassGreen", radius, height, [x, 0, z], sides),
    ...Array.from({ length: count }, (_, index) => post(rings.material, radius + rings.out, rings.height, [x, (index + 1) * storey - rings.height / 2, z], sides)),
    post(rings.material, radius + rings.out, rings.height * 2, [x, height, z], sides),
  ];
}

export function curvedPorchPieces(porch, corridor, near) {
  const frame = frameOf(corridor);
  const middle = frame.length * porch.share;
  const span = [middle - porch.width / 2, middle + porch.width / 2];
  const curve = porchCurve(porch, near);
  const columns = porchColumnSpots(porch, corridor, near).map((at) => post(porch.columnPaint, porch.column, porch.low, at, porch.sides));
  return [...slabPieces(porch.paint, frame, span, curve, [porch.low, porch.thick]), ...columns];
}

export function bowFacadePieces(venueId) {
  const facades = SCHOOL_FACADES[venueId];
  if (!facades) return [];
  const near = facades.corridor.depth;
  return [
    ...(facades.bows ?? []).flatMap((bow) => bowPieces(bow, facades.storey)),
    ...(facades.towers ?? []).flatMap((tower) => towerPieces(tower, facades.storey)),
    ...facades.porches.filter((porch) => porch.bulge).flatMap((porch) => curvedPorchPieces(porch, facades.corridors[porch.corridor], near)),
  ];
}

const readsAlong = (frame) => frame.out[1] * frame.dir[0] - frame.out[0] * frame.dir[1] >= 0;

function porchNameMesh(name, facades) {
  const porch = facades.porches[name.porch];
  const frame = frameOf(facades.corridors[porch.corridor]);
  const middle = frame.length * porch.share;
  const span = [middle - porch.width / 2, middle + porch.width / 2];
  const chars = [...name.shown];
  const text = (readsAlong(frame) ? chars : [...chars].reverse()).join("");
  const map = plaqueMap({ text, ground: null, ink: facades.letters.ink, upright: false, aspect: chars.length, frame: false, font: LETTER_FONT });
  const material = new THREE.MeshStandardMaterial({ map, alphaTest: 0.5, roughness: facades.letters.roughness, metalness: facades.letters.metalness });
  const geometry = arcLetterGeometry({ ...name.arc, count: chars.length }, frame, span, porchCurve(porch, facades.corridor.depth), porch.low + porch.thick / 2);
  return new THREE.Mesh(geometry, material);
}

export function bowNameMeshes(venueId) {
  const facades = SCHOOL_FACADES[venueId];
  if (!facades || QUALITY.id === "low") return [];
  return facades.names.filter((name) => name.arc).map((name) => porchNameMesh(name, facades));
}

export function arcLetterGeometry({ count, size, gap, from, to }, frame, span, curve, y) {
  return mergeGeometries(Array.from({ length: count }, (_, index) => {
    const t = from + ((to - from) * (index + 0.5)) / count;
    const slope = (curve.bulge * 4 * (1 - 2 * t)) / (span[1] - span[0]);
    const normal = new THREE.Vector2(frame.out[0] - frame.dir[0] * slope, frame.out[1] - frame.dir[1] * slope).normalize();
    const [x, , z] = spot(frame, along(span, t), curve.base + bulgeAt(t, curve.bulge) + gap, y);
    const geometry = new THREE.PlaneGeometry(size[0], size[1]).rotateY(Math.atan2(normal.x, normal.y)).translate(x, y, z);
    const uv = geometry.getAttribute("uv");
    for (let k = 0; k < uv.count; k += 1) uv.setX(k, (index + uv.getX(k)) / count);
    return geometry;
  }));
}
