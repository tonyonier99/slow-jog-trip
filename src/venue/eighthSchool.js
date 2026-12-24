import * as THREE from "three";
import { box, piece } from "../city/landmarkParts.js";
import { QUALITY } from "../quality.js";
import { EIGHTH_SCHOOL } from "./eighthSchoolConfig.js";
import { roofPieces, wallPieces } from "./laneHomes.js";

const LOW = QUALITY.id === "low";
const facets = (points) => points.slice(1).map((to, index) => [points[index], to]);
const underside = (material, line, y) => piece(material, new THREE.ShapeGeometry(new THREE.Shape(line.map(([x, z]) => new THREE.Vector2(x, z)))).rotateX(Math.PI / 2).translate(0, y, 0));

function balconyPieces([a, b]) {
  const { floors, edge, bulge, share, y } = EIGHTH_SCHOOL.balconies;
  const wide = (b - a) * share;
  const line = [[a, 0], [a, -edge], [a + wide, -bulge], [b - wide, -bulge], [b, -edge], [b, 0]];
  return floors.flatMap((floor) => {
    const reach = [floor + y[0], floor + y[1]];
    const faces = facets(line).flatMap(([from, to]) => wallPieces({ material: "heWhite", from, to, y: reach, rows: [] }));
    return LOW ? faces : [...faces, underside("heWhite", line, reach[0])];
  });
}

function panesOf([from, to], { pane, inset }) {
  const length = Math.hypot(to[0] - from[0], to[1] - from[1]);
  const count = Math.max(1, Math.round(length / pane));
  return Array.from({ length: count }, (_, index) => [(length * index) / count + inset / 2, (length * (index + 1)) / count - inset / 2]);
}

const glazed = (edge, spec, { material, y, rows, glass }) => wallPieces({ material, from: edge[0], to: edge[1], y, rows: rows.map((row) => ({ y: row, holes: panesOf(edge, spec), deep: 0.08, glass })) });
const bayPieces = () => facets(EIGHTH_SCHOOL.bay.at).flatMap((edge) => glazed(edge, EIGHTH_SCHOOL.bay, { ...EIGHTH_SCHOOL.bay, material: "heBlue", glass: "hePane" }));

function wrapPieces() {
  const { wrap } = EIGHTH_SCHOOL;
  return facets(wrap.at).flatMap((edge) => [
    ...glazed(edge, wrap, { material: "heGrey", y: wrap.base, rows: [wrap.low], glass: "heGreen" }),
    ...glazed(edge, wrap, { material: "heWhite", y: wrap.y, rows: wrap.rows, glass: "heGreen" }),
  ]);
}

function details() {
  const { columns, units } = EIGHTH_SCHOOL;
  const posts = columns.xs.map((x) => box("heGrey", [columns.wide, columns.top, columns.out], [x, 0, -columns.out / 2]));
  if (LOW) return posts;
  return [...posts, ...units.xs.flatMap((x) => units.ys.map((y) => box("laneBox", units.size, [x, y, -units.out + units.size[2] / 2])))];
}

export const eighthSchoolPieces = () => [...EIGHTH_SCHOOL.walls.flatMap(wallPieces), ...roofPieces(EIGHTH_SCHOOL), ...EIGHTH_SCHOOL.balconies.xs.flatMap(balconyPieces), ...bayPieces(), ...wrapPieces(), underside("heBlue", EIGHTH_SCHOOL.bay.at, EIGHTH_SCHOOL.bay.y[0]), ...details()];
