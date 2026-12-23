import { beam, box, piece } from "../city/landmarkParts.js";
import { metricShape } from "./courtSurface.js";
import { WEST_GATE } from "./westGateConfig.js";
import { offsetPath } from "./westParts.js";
import { westShopPieces } from "./westShop.js";
import { clawShopPieces } from "./clawShop.js";
import { cornerShopPieces } from "./cornerShops.js";
import { foodRowPieces } from "./cornerFood.js";
import { cornerStreetPieces } from "./cornerStreet.js";
import { rowFrontPieces } from "./rowFronts.js";
import { campusCornerPieces, rowStreetPieces } from "./rowStreet.js";
import { westBoothPieces, westFencePieces, westPylonPieces } from "./westStone.js";
import { southBedPieces, westCabinetPieces, westBannerPieces, gatePolePieces, westLampPieces, westLoopPieces, westSignalPieces, whiteFramePieces } from "./westStreet.js";

const pairsOf = (points) => points.slice(1).map((point, index) => [points[index], point]);

function redPieces() {
  const { width, y, thick, lines } = WEST_GATE.red;
  return lines.flatMap(pairsOf).map(([a, b]) => beam("westRed", [a[0], y - thick / 2, a[1]], [b[0], y - thick / 2, b[1]], [width, thick]));
}

function kerbPieces() {
  const { look, back, width, height, lines } = WEST_GATE.kerb;
  return lines.flatMap((red) => pairsOf(offsetPath(red, -(back + width / 2))).map(([a, b]) => beam(look, [a[0], height / 2, a[1]], [b[0], height / 2, b[1]], [width, height])));
}

function surfacePieces() {
  const { forecourt, sidewalks, paving, setts, inlays } = WEST_GATE;
  return [
    ...forecourt.rings.map((ring) => piece("westForecourt", metricShape(ring, forecourt.lift, 1))),
    piece(setts.look, metricShape(setts.ring, setts.lift, 1)),
    ...sidewalks.map(({ look, ring }) => piece(look, metricShape(ring, paving.lift, 1))),
    ...inlays.map(({ look, ring, lift }) => piece(look, metricShape(ring, lift, 1))),
  ];
}

function flat(look, [x0, x1], [z0, z1], lift = 0) {
  const { y, thick } = WEST_GATE.paint;
  return box(look, [Math.abs(x1 - x0), thick, Math.abs(z1 - z0)], [(x0 + x1) / 2, y - thick + lift, (z0 + z1) / 2]);
}

function stripesOf(length, { bar, gap, rim }) {
  const count = Math.floor((length - rim * 2 + gap) / (bar + gap));
  return Array.from({ length: count }, (_, index) => rim + index * (bar + gap)).map((start) => [start / length, (start + bar) / length]);
}

const lerp = ([ax, az], [bx, bz], share) => [ax + (bx - ax) * share, az + (bz - az) * share];

function crossingPieces({ corners: [a, b, c, d] }) {
  const { crossing, paint } = WEST_GATE;
  const strip = ([from, to]) => [lerp(a, b, from), lerp(a, b, to), lerp(d, c, to), lerp(d, c, from)];
  const stripes = stripesOf(Math.hypot(b[0] - a[0], b[1] - a[1]), crossing);
  return [piece("westGreen", metricShape([a, b, c, d], paint.y, 1)), ...stripes.map((span) => piece("westLine", metricShape(strip(span), paint.y + paint.thick / 2, 1)))];
}

function linePieces() {
  const { centreLine: { x, z, width, gap }, stopLine, paint } = WEST_GATE;
  const offset = (gap + width) / 2;
  return [...[-1, 1].map((side) => flat("westLane", x, [z + side * offset - width / 2, z + side * offset + width / 2], paint.thick)), flat("westLine", stopLine.x, stopLine.z, paint.thick)];
}

const roadPieces = () => [...surfacePieces(), ...kerbPieces(), ...redPieces(), ...WEST_GATE.crossings.flatMap(crossingPieces), ...linePieces()];

const PARTS = Object.freeze({
  gate: () => [...roadPieces(), ...westPylonPieces(), ...westBoothPieces(), ...westFencePieces(), ...westSignalPieces(), ...westCabinetPieces(), ...westLampPieces(), ...westLoopPieces(), ...gatePolePieces()],
  shop: westShopPieces,
  corner: () => [...cornerShopPieces(), ...cornerStreetPieces()],
  food: foodRowPieces,
  southBed: () => [...southBedPieces(), ...westBannerPieces()],
  frame: whiteFramePieces,
  row: () => [...rowFrontPieces(), ...rowStreetPieces()],
  claw: () => [...clawShopPieces(), ...campusCornerPieces()],
});

export const westGatePieces = ({ part }) => PARTS[part]();
