import * as THREE from "three";
import { box, piece, posed, post } from "../city/landmarkParts.js";
import { plaqueMap } from "../city/landmarkText.js";
import { QUALITY } from "../quality.js";
import { coastPoint } from "./coastLine.js";
import { CORNER_MIRRORS as MIRRORS } from "./coastWoodsConfig.js";
import { parkBoardPieces, parkBoardStop } from "./parkLawn.js";
import { COAST_KIT, COAST_PROPS as PROPS } from "./schoolCoastKitConfig.js";

const LOW = QUALITY.id === "low";
const placed = (items, [s, o]) => {
  const [x, z] = coastPoint(s, o);
  return items.map((item) => posed(item, { yaw: COAST_KIT.yaw, at: [x, 0, z] }));
};

function sculpturePieces() {
  const { at, plinth, ring, tube, stretch, foot, sides, material, plinthMaterial } = PROPS.sculpture;
  const loop = new THREE.TorusGeometry(ring, tube, ...sides).scale(1, stretch, 1).translate(0, plinth[1] + foot + (ring + tube) * stretch, 0);
  return placed([box(plinthMaterial, plinth, [0, 0, 0]), box(material, [ring * 1.5, foot + tube, tube * 1.8], [0, plinth[1], 0]), piece(material, loop)], at);
}

function trunkPieces() {
  const { at, high, base, top, sides, material } = PROPS.deadPalm;
  return placed([post(material, base, high, [0, 0, 0], sides, top)], at);
}

function boardPieces() {
  const { at, post: radius, size: [wide, tall, thick], foot, material, postMaterial, arrow } = PROPS.detour;
  const front = thick / 2;
  const head = [-1, 1].map((side) => posed(box(arrow.material, [arrow.head, arrow.thick, 0.012], [-arrow.head / 2, -arrow.thick / 2, 0]), { tilt: side * 0.7, at: [arrow.x + arrow.long / 2, arrow.y, front] }));
  return placed([post(postMaterial, radius, foot + tall, [0, 0, -front - radius], 8), box(material, [wide, tall, thick], [0, foot, 0]), box(arrow.material, [arrow.long, arrow.thick, 0.012], [arrow.x, arrow.y - arrow.thick / 2, front]), ...head], at);
}

function mirrorPieces({ at, high, turn }) {
  const { radius, rim, thick, arm, post: pole, sides, rimMaterial, faceMaterial, postMaterial } = MIRRORS;
  const disc = (material, size, out) => posed(piece(material, new THREE.CylinderGeometry(size, size, thick, sides).rotateX(Math.PI / 2)), { yaw: turn, at: [Math.sin(turn) * out, high, Math.cos(turn) * out] });
  return placed([post(postMaterial, pole, high + radius, [0, 0, 0], 8), disc(rimMaterial, radius + rim, arm), disc(faceMaterial, radius, arm + rim / 2)], at);
}

export const coastPropPieces = () => [...sculpturePieces(), ...trunkPieces(), ...boardPieces(), ...parkBoardPieces()];
export const cornerMirrorPieces = () => MIRRORS.spots.flatMap(mirrorPieces);

function columnMesh({ text, x, y, size }) {
  const { at, ink, size: [, , thick] } = PROPS.detour;
  const map = plaqueMap({ text, ground: null, ink, upright: true, aspect: size[1] / size[0], frame: false });
  const [px, pz] = coastPoint(...at);
  const geometry = new THREE.PlaneGeometry(...size).translate(x, y, thick / 2 + 0.012).rotateY(COAST_KIT.yaw).translate(px, 0, pz);
  const mesh = new THREE.Mesh(geometry, new THREE.MeshStandardMaterial({ map, alphaTest: 0.5, roughness: PROPS.detour.roughness }));
  mesh.castShadow = false;
  return mesh;
}

export const coastPropWords = () => (LOW ? [] : PROPS.detour.columns.map(columnMesh));

export const coastPropStops = () => [PROPS.sculpture, PROPS.deadPalm, PROPS.detour, ...MIRRORS.spots.map(({ at }) => ({ at, stop: MIRRORS.stop }))].map(({ at, stop }) => {
  const [x, z] = coastPoint(...at);
  return { x, z, radius: stop };
}).concat(parkBoardStop());
