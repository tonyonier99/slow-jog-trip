import * as THREE from "three";
import { beam, box, disc, piece, posed, post } from "../city/landmarkParts.js";
import { BOLLARD, NO_U_TURN, TACTILE } from "./schoolStreetConfig.js";
import { minwuPieces } from "./minwuStreetKit.js";
import { bollardSpots, segmentsOf } from "./schoolStreetPlan.js";

function uTurnShape() {
  const { outer, inner, leg, head, headLength } = NO_U_TURN.arrow;
  const middle = (outer + inner) / 2;
  const shape = new THREE.Shape();
  shape.moveTo(-outer, -leg);
  shape.lineTo(-outer, 0);
  shape.absarc(0, 0, outer, Math.PI, 0, true);
  shape.lineTo(outer, -leg + headLength);
  shape.lineTo(outer + head, -leg + headLength);
  shape.lineTo(middle, -leg);
  shape.lineTo(inner - head, -leg + headLength);
  shape.lineTo(inner, -leg + headLength);
  shape.lineTo(inner, 0);
  shape.absarc(0, 0, inner, 0, Math.PI, false);
  shape.lineTo(-inner, -leg);
  shape.closePath();
  return new THREE.ShapeGeometry(shape, 8);
}

function noUturnPieces({ at, yaw }) {
  const { sign, arrow, slash, bracket } = NO_U_TURN;
  const front = bracket.size[2] + sign.thick / 2;
  const slashLength = (sign.radius - sign.ring) * 2;
  const local = [
    box("poleGrey", bracket.size, [0, sign.lift - bracket.size[1] / 2, bracket.size[2] / 2]),
    disc("noTurnRed", sign.radius, sign.thick, [0, sign.lift, bracket.size[2]], sign.sides),
    disc("signWhite", sign.radius - sign.ring, sign.thick, [0, sign.lift, bracket.size[2] + arrow.proud], sign.sides),
    piece("signInk", uTurnShape().translate(0, sign.lift, front + arrow.proud)),
    piece("noTurnRed", new THREE.PlaneGeometry(slash.width, slashLength).rotateZ(slash.turn).translate(0, sign.lift, front + slash.proud)),
  ];
  return local.map((item) => posed(item, { yaw, at: [at[0], 0, at[1]] }));
}

function bollardPieces([x, z]) {
  const { radius, height, base, bands, bandGrow, sides } = BOLLARD;
  return [
    post("signInk", base[0], base[1], [x, 0, z], sides),
    post("bollardOrange", radius, height, [x, base[1], z], sides),
    post("signWhite", radius + bandGrow, bands[1] - bands[0], [x, base[1] + bands[0], z], sides),
  ];
}

function tactilePieces(lines) {
  const { width, lift } = TACTILE;
  return lines.flatMap(segmentsOf).map(([a, b]) => beam("tactile", [a[0], lift / 2, a[1]], [b[0], lift / 2, b[1]], [width, lift]));
}

export function streetExtras(street) {
  return [...(street.noUturn ?? []).flatMap(noUturnPieces), ...bollardSpots(street).flatMap(bollardPieces), ...tactilePieces(street.tactile ?? []), ...minwuPieces(street.minwu)];
}
