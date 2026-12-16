// 規則見 docs/技術規範.md 第 9 節第 52 條。
import * as THREE from "three";
import { mergeGeometries } from "three/addons/utils/BufferGeometryUtils.js";
import { plaqueMap } from "./landmarkText.js";
import { BRIDGE_PLATES } from "./qijiaochuanLook.js";
import { WATERSIDE } from "./watersideConfig.js";
import { reachAt } from "./riverReaches.js";

const P = BRIDGE_PLATES;

function endsOf(span) {
  const [first, last] = [span.beams[0], span.beams.at(-1)];
  return [
    { at: first.a, facing: [-first.dir[0], -first.dir[1]], across: [-first.dir[1], first.dir[0]] },
    { at: last.b, facing: last.dir, across: [last.dir[1], -last.dir[0]] },
  ];
}

function plateAt(end, half) {
  const reach = half - P.inset;
  const x = end.at[0] + end.across[0] * reach + end.facing[0] * P.gap;
  const z = end.at[1] + end.across[1] * reach + end.facing[1] * P.gap;
  const geometry = new THREE.PlaneGeometry(P.width, P.height);
  geometry.rotateY(Math.atan2(end.facing[0], end.facing[1]));
  return geometry.translate(x, WATERSIDE.deck.top + P.lift, z);
}

function plateMesh(name, spans) {
  const map = plaqueMap({ text: name, ground: P.ground, ink: P.ink, upright: false, aspect: P.aspect, font: P.font });
  const material = new THREE.MeshStandardMaterial({ map, roughness: P.roughness });
  material.userData.ownMap = true;
  const mesh = new THREE.Mesh(mergeGeometries(spans.flatMap((span) => endsOf(span).map((end) => plateAt(end, span.half)))), material);
  mesh.receiveShadow = true;
  return mesh;
}

const inReach = (reaches, span) => Boolean(reachAt(reaches, ...span.beams[0].a)?.style);

export function buildBridgePlates(waterside, reaches = null) {
  const group = new THREE.Group();
  const named = waterside.spans.filter((span) => span.name && !inReach(reaches, span));
  [...new Set(named.map((span) => span.name))].forEach((name) => group.add(plateMesh(name, named.filter((span) => span.name === name))));
  return group;
}
