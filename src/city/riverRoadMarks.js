// 規則見 docs/技術規範.md 第 9 節第 55 條。
import * as THREE from "three";
import { roadText } from "../street/signs.js";
import { promenadeSpot as spot } from "./promenadePlan.js";
import { ROAD_MARKS as M } from "./qijiaochuanBanks.js";

const QUAD = Object.freeze([0, 1, 2, 0, 2, 3]);

function paintSheet() {
  const position = [];
  const color = [];
  return {
    rect(frame, [s0, s1], [t0, t1], tone) {
      const corners = [spot(frame, s0, t0), spot(frame, s1, t0), spot(frame, s1, t1), spot(frame, s0, t1)];
      QUAD.forEach((index) => {
        position.push(corners[index][0], M.lift, corners[index][1]);
        color.push(tone.r, tone.g, tone.b);
      });
    },
    mesh() {
      const geometry = new THREE.BufferGeometry();
      geometry.setAttribute("position", new THREE.Float32BufferAttribute(position, 3));
      geometry.setAttribute("color", new THREE.Float32BufferAttribute(color, 3));
      geometry.setAttribute("normal", new THREE.Float32BufferAttribute(position.map((_, index) => (index % 3 === 1 ? 1 : 0)), 3));
      const material = new THREE.MeshStandardMaterial({ vertexColors: true, roughness: M.roughness, polygonOffset: true, polygonOffsetFactor: -2, polygonOffsetUnits: -2 });
      const mesh = new THREE.Mesh(geometry, material);
      mesh.receiveShadow = true;
      return mesh;
    },
  };
}

const laneOf = (piece) => (piece.near !== null && piece.edge !== null ? { mid: (piece.near + piece.edge) / 2, half: (piece.edge - piece.near) / 2 } : null);

function pushCrosses(sheet, pieces, white) {
  const { step, along, across, width } = M.cross;
  pieces.forEach((piece) => {
    const lane = laneOf(piece);
    if (!lane || !piece.style.roadMarks.cross) return;
    const first = Math.ceil(piece.start / step) * step - piece.start;
    if (first >= piece.length) return;
    sheet.rect(piece.frame, [first - along / 2, first + along / 2], [lane.mid - width / 2, lane.mid + width / 2], white);
    sheet.rect(piece.frame, [first - width / 2, first + width / 2], [lane.mid - across / 2, lane.mid + across / 2], white);
  });
}

const gapToGate = (piece, gate) => {
  const mid = spot(piece.frame, piece.length / 2, 0);
  return Math.hypot(mid[0] - gate.at[0], mid[1] - gate.at[1]);
};

function nearestPiece(pieces, gate) {
  const marked = pieces.filter((piece) => piece.style.roadMarks.gate && laneOf(piece));
  if (marked.length === 0) return null;
  const best = marked.reduce((found, piece) => (gapToGate(piece, gate) < gapToGate(found, gate) ? piece : found));
  return gapToGate(best, gate) <= gate.half + M.gateReach ? best : null;
}

function gateAlong(piece, gate) {
  const [dx, dz] = [gate.at[0] - piece.frame.origin[0], gate.at[1] - piece.frame.origin[1]];
  return dx * piece.frame.along[0] + dz * piece.frame.along[1];
}

function pushChecker(sheet, piece, gate, tones) {
  const lane = laneOf(piece);
  const centre = gateAlong(piece, gate);
  const { cell, gap } = M.checker;
  const rows = Math.floor((lane.half * 2) / cell);
  const columns = Math.floor((gate.half * 2) / cell);
  for (let row = 0; row < rows; row += 1) {
    for (let column = 0; column < columns; column += 1) {
      const s = centre - gate.half + column * cell;
      const t = piece.near + row * cell;
      sheet.rect(piece.frame, [s + gap, s + cell - gap], [t + gap, t + cell - gap], (row + column) % 2 === 0 ? tones.yellow : tones.white);
    }
  }
}

function pushLines(sheet, pieces, tones) {
  const { centre, red } = M;
  pieces.forEach((piece) => {
    const lane = laneOf(piece);
    const marks = piece.style.roadMarks;
    if (!lane) return;
    if (marks.centre === piece.side) [-1, 1].forEach((side) => {
      const t = lane.mid + side * (centre.gap / 2 + centre.width / 2);
      sheet.rect(piece.frame, [0, piece.length], [t - centre.width / 2, t + centre.width / 2], tones.yellow);
    });
    (marks.red ?? []).forEach((where) => {
      const t = where === "outer" ? piece.edge - red.inset - red.width : piece.near + red.inset;
      sheet.rect(piece.frame, [0, piece.length], [t, t + red.width], tones.red);
    });
  });
}

function nameWord({ text, at, heading, width, length }, font) {
  const material = roadText([...text].reverse().join(""), width, length, font);
  material.userData.ownMap = true;
  const mark = new THREE.Mesh(new THREE.PlaneGeometry(width, length), material);
  const turn = (heading * Math.PI) / 180;
  mark.rotation.set(-Math.PI / 2, Math.atan2(-Math.sin(turn), Math.cos(turn)), 0, "YXZ");
  mark.position.set(at[0], M.lift, at[1]);
  return mark;
}

function slowWord(piece, gate, material) {
  const lane = laneOf(piece);
  const { width, length, before } = M.slow;
  const centre = gateAlong(piece, gate);
  const group = new THREE.Group();
  [-1, 1].forEach((side) => {
    const s = centre + side * (gate.half + before);
    const [x, z] = spot(piece.frame, s, lane.mid);
    const mark = new THREE.Mesh(new THREE.PlaneGeometry(width, length), material);
    mark.rotation.set(-Math.PI / 2, Math.atan2(side * piece.frame.along[0], side * piece.frame.along[1]), 0, "YXZ");
    mark.position.set(x, M.lift, z);
    group.add(mark);
  });
  return group;
}

export function buildRoadMarks(plan, gates, font) {
  const group = new THREE.Group();
  if (!plan) return group;
  const tones = { white: new THREE.Color(M.white), yellow: new THREE.Color(M.yellow), red: new THREE.Color(M.red.color) };
  const sheet = paintSheet();
  pushCrosses(sheet, plan.pieces, tones.white);
  pushLines(sheet, plan.pieces, tones);
  M.names.filter(({ at }) => plan.pieces.some((piece) => Math.hypot(piece.frame.origin[0] - at[0], piece.frame.origin[1] - at[1]) < M.nameReach)).forEach((name) => group.add(nameWord(name, font)));
  const material = roadText(M.slow.text, M.slow.width, M.slow.length, font);
  material.userData.ownMap = true;
  gates.forEach((gate) => {
    const piece = nearestPiece(plan.pieces, gate);
    if (!piece) return;
    pushChecker(sheet, piece, gate, tones);
    group.add(slowWord(piece, gate, material));
  });
  group.add(sheet.mesh());
  return group;
}
