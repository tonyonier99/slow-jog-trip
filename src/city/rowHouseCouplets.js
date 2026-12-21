// 見 docs/技術規範.md 第 9 節第 167 條。
import * as THREE from "three";
import { mergeGeometries } from "three/addons/utils/BufferGeometryUtils.js";
import { signAtlas } from "./hillSignFaces.js";

function coupletSigns(look) {
  const { text, ink, ground } = look.couplets;
  const [stripWidth, stripTall] = look.door.couplet;
  const strip = (value) => ({ size: [stripWidth, stripTall], ground, frame: ground, columns: [{ value, ink }] });
  const banner = { size: [look.couplets.banner, look.door.banner], ground, frame: ground, rows: [{ value: text.top, ink, share: 1 }] };
  return [strip(text.right), strip(text.left), banner];
}

export function coupletSpots(door, frame, look) {
  if (!door.couplets) return [];
  const D = look.door;
  const u = door.at * frame.width;
  const [stripWidth, stripTall] = D.couplet;
  const reach = door.width / 2 + D.frame + stripWidth / 2 + 0.03;
  const out = -0.063;
  return [
    { cell: 0, size: D.couplet, at: [u + reach, D.from + stripTall / 2, out] },
    { cell: 1, size: D.couplet, at: [u - reach, D.from + stripTall / 2, out] },
    { cell: 2, size: [look.couplets.banner, D.banner], at: [u, door.height + D.frame + D.banner / 2 + 0.04, out] },
  ];
}

function spotPlane(spot, rect, matrix) {
  const plane = new THREE.PlaneGeometry(...spot.size).rotateY(Math.PI);
  const uv = plane.getAttribute("uv");
  for (let i = 0; i < uv.count; i += 1) uv.setXY(i, rect[0] + uv.getX(i) * (rect[2] - rect[0]), rect[1] + uv.getY(i) * (rect[3] - rect[1]));
  return plane.translate(...spot.at).applyMatrix4(matrix);
}

export function coupletMesh(placed, look, faces) {
  if (placed.length === 0) return [];
  const atlas = signAtlas(coupletSigns(look), { ...faces, ...look.couplets.face });
  const geometry = mergeGeometries(placed.map(({ spot, matrix }) => spotPlane(spot, atlas.rects[spot.cell], matrix)));
  const material = new THREE.MeshStandardMaterial({ map: atlas.map, roughness: faces.roughness });
  material.defines = { GROUND_FIXED: "" };
  return [Object.assign(new THREE.Mesh(geometry, material), { receiveShadow: true, name: "row-houses-couplets" })];
}
