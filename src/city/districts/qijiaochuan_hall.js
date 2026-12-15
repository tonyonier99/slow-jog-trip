// 規則見 docs/技術規範.md 第 9 節第 48 條（移民史館：深色花崗石牆、白色百葉、寬屋簷）。
import * as THREE from "three";
import { frameOf, pushBox } from "../detailBuffers.js";
import { MUSEUM } from "../qijiaochuanLook.js";
import { wallTopOf } from "./chishang_parts.js";

const { louver: L, eave } = MUSEUM.hall;
const WHITE = new THREE.Color(L.color);
const SHADE = new THREE.Color(L.shade);

function pushLouver(buffers, frame, [s0, s1]) {
  pushBox(buffers, frame, [s0 - L.frame, s1 + L.frame], [L.from - L.frame, L.to + L.frame], [0, L.depth / 2], WHITE);
  const count = Math.floor((L.to - L.from) / L.slat);
  for (let index = 0; index < count; index += 1) {
    const y = L.from + index * L.slat;
    pushBox(buffers, frame, [s0, s1], [y, y + L.slat * L.blade], [L.depth / 2, L.depth], index % 2 === 0 ? WHITE : SHADE);
  }
}

function pushEave(buffers, frame, length, top) {
  pushBox(buffers, frame, [-eave, length + eave], [top - L.frame * 2, top], [0, eave], WHITE);
}

export function pushHallDress(buffers, building) {
  const top = wallTopOf(building);
  building.edges.forEach((edge) => {
    const frame = frameOf(edge);
    pushEave(buffers, frame, edge.length, top);
    if (edge.length < L.inset * 2 + 1) return;
    const twin = edge.length >= L.pair;
    const width = (edge.length - L.inset * 2) * (twin ? L.share : L.share * 2);
    const starts = twin ? [L.inset + (edge.length / 2 - L.inset - width) / 2, edge.length / 2 + (edge.length / 2 - L.inset - width) / 2] : [(edge.length - width) / 2];
    starts.forEach((start) => pushLouver(buffers, frame, [start, start + width]));
  });
}
