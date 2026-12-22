import * as THREE from "three";
import { assemble, beam, frustum, piece, posed, post } from "../city/landmarkParts.js";
import { metricShape } from "./courtSurface.js";
import { GONG } from "./gongHallConfig.js";
import { GONG_GROUNDS } from "./gongGroundsConfig.js";
import { concretePieces, glassPieces } from "./gongGlass.js";
import { roofPieces } from "./gongRoof.js";

// 見 docs/技術規範.md 第 9 節第 194 條「共善樓專屬建模」。
const pairs = (line) => line.slice(1).map((to, index) => [line[index], to]);

function wallBeam(look, [a, b], high, thick) {
  return beam(look, [a[0], high / 2, a[1]], [b[0], high / 2, b[1]], [thick, high]);
}

// 見 docs/技術規範.md 第 9 節第 194 條「效能」。
const hedgePieces = () => GONG_GROUNDS.eastHedges.flatMap(({ line, box }) => pairs(line).map((run) => wallBeam("gongHedge", run, box.height, box.width)));

function yardPieces() {
  const { pit, tanks, benches, bench, board, railing } = GONG;
  return [
    piece("gongDeck", metricShape(pit.deck, pit.lift, 1)),
    ...pairs(pit.parapet).map((run) => wallBeam("gongConcrete", run, pit.high, pit.thick)),
    ...tanks.at.map(([x, z]) => post("gongTank", tanks.radius, tanks.high, [x, 0, z], tanks.sides)),
    ...benches.map(({ at, yaw }) => posed(frustum("gongDeck", bench.base, bench.top, bench.high, [0, 0, 0]), { yaw, at: [at[0], 0, at[1]] })),
    piece("gongBoard", metricShape(board.ring, board.lift, 1)),
    ...pairs(railing.line).map((run) => wallBeam("gongPaleMid", run, railing.high, railing.thick)),
  ];
}

function lookMaterial(textures, { texture, tint, gain = 1, meters, roughness, metalness }) {
  const color = new THREE.Color(tint).multiplyScalar(gain);
  if (!texture) return new THREE.MeshStandardMaterial({ color, roughness, metalness });
  const material = new THREE.MeshStandardMaterial({ ...textures.set(texture), color, roughness, metalness });
  material.userData.meters = meters;
  return material;
}

export function gongHallGroup(textures) {
  const materials = Object.fromEntries(Object.entries(GONG.looks).map(([key, look]) => [key, lookMaterial(textures, look)]));
  return assemble([...roofPieces(), ...glassPieces(), ...concretePieces(), ...yardPieces(), ...hedgePieces()], materials, { shadeless: GONG.shadeless });
}
