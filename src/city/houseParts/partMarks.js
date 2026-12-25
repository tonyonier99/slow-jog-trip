import * as THREE from "three";
import { piece } from "../landmarkParts.js";
import { dressFrame, frameFrom } from "./wallDress.js";

const PREFIX = "dress:";
const AXES = Object.freeze([0, 0, 0, 1, 0, 0, 0, 0, 1]);

export function markDress(spec, length = 0) {
  const geometry = new THREE.BufferGeometry().setAttribute("position", new THREE.Float32BufferAttribute(AXES, 3));
  return piece(`${PREFIX}${JSON.stringify({ length, spec })}`, geometry);
}

const isMark = ({ material }) => material.startsWith(PREFIX);
export const withoutMarks = (pieces) => pieces.filter((item) => !isMark(item));

function dressFrom({ material, geometry }, rise) {
  const [x, y, z, ax, , az, ox, , oz] = geometry.getAttribute("position").array;
  const { length, spec } = JSON.parse(material.slice(PREFIX.length));
  return dressFrame(frameFrom({ origin: [x, z], along: [ax - x, az - z], out: [ox - x, oz - z], base: y + rise }, length), spec);
}

export const dressOf = (pieces, rise = 0) => pieces.filter(isMark).map((item) => dressFrom(item, rise));
