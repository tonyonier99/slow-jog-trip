import { beam, box, lathe, posed, post } from "../city/landmarkParts.js";
import { boardPosts } from "./meilunBoards.js";
import { eighthPieces, eighthStops } from "./eighthStreetKit.js";
import { p60Pieces, stoneHead } from "./hlhsTouch.js";
import { QUALITY } from "../quality.js";
import { minwuBankStops } from "./minwuBankConfig.js";

const FLOOD = Object.freeze({ radius: 0.075, height: 6.3, head: Object.freeze([0.42, 0.16, 0.5]), out: 0.18, tip: 0.42, sides: 8, stop: 0.2 });
const TOTEM = Object.freeze({ size: Object.freeze([0.5, 2.1, 0.16]), foot: Object.freeze([0.56, 0.2, 0.24]), band: Object.freeze([0.42, 0.5]), stop: 0.35 });
const GUIDE = Object.freeze({ radius: 0.11, height: 5.9, arm: 3.4, armLift: 5.5, thick: 0.09, sign: Object.freeze([2.4, 1.35, 0.05]), rim: 0.05, sides: 10, stop: 0.25 });
const BOARD = Object.freeze({ size: Object.freeze([4, 1.1, 0.06]), lift: 0.7, leg: 0.08, stop: 0.3 });
const POLE = Object.freeze({ radius: 0.045, height: 9, sides: 8, stop: 0.15 });

const STRIPED = Object.freeze({ radius: 0.17, height: 9.5, sides: 10, from: 0.1, band: 0.2, count: 9, grow: 0.006, stop: 0.3 });
const LAMP_POLE = Object.freeze({ radius: 0.12, height: 5.3, sides: 10, lift: 4.7, arm: 1.5, thick: 0.07, head: Object.freeze([0.6, 0.12, 0.26]), stop: 0.3 });

const placed = (pieces, { at: [x, z], yaw }) => pieces.map((item) => posed(item, { yaw, at: [x, 0, z] }));

function floodPieces(spot) {
  const { radius, height, head, out, tip, sides } = FLOOD;
  return placed([post("poleGrey", radius, height, [0, 0, 0], sides, radius * 0.8), posed(box("coneFoot", head, [0, 0, 0]), { tilt: -tip, at: [out, height, 0] })], spot);
}

function totemPieces(spot) {
  const { size: [wide, tall, thick], foot, band } = TOTEM;
  const face = [box("pitCurb", [foot[2], foot[1], foot[0]], [0, 0, 0]), box("poleGrey", [thick, tall, wide], [0, foot[1], 0]), box("signInk", [thick + 0.02, band[0], wide - 0.1], [0, tall - band[1], 0])];
  return placed(face, spot);
}

function guidePieces(spot) {
  const { radius, height, arm, armLift, thick, sign: [wide, tall, deep], rim, sides } = GUIDE;
  const centre = arm - wide / 2;
  const [low, front] = [armLift - tall / 2, -deep / 2 - thick];
  const plate = [-1, 1].map((side) => box(side < 0 ? "guideGreen" : "signBack", [wide, tall, deep / 2], [centre, low, front + (side * deep) / 4]));
  const edges = [low, low + tall - rim].map((y) => box("signWhite", [wide, rim, 0.01], [centre, y, front - deep / 2]));
  return placed([post("poleGrey", radius, height, [0, 0, 0], sides, radius * 0.75), beam("poleGrey", [0, armLift, 0], [arm, armLift, 0], [thick, thick]), ...plate, ...edges], spot);
}

function boardPieces(spot) {
  const { size: [wide, tall, thick], lift, leg } = BOARD;
  const legs = [-1, 1].map((side) => box("poleGrey", [leg, lift + tall, leg], [-leg, 0, side * (wide / 2 - leg)]));
  return placed([...legs, box("signWhite", [thick, tall, wide], [0, lift, 0])], spot);
}

const HOTEL_FACING = -0.667;
const DRUM = Object.freeze({ pillar: 0.9, foot: 2.35, radius: 0.76, rise: 1.02, rings: 8, sides: 18, stop: 0.6 });
const CARVED = Object.freeze({ foot: 1.95, ahead: 0.45, yaw: HOTEL_FACING + Math.PI });
function carvedPieces([x, z]) {
  const [cx, cz] = [x + Math.sin(CARVED.yaw) * CARVED.ahead, z + Math.cos(CARVED.yaw) * CARVED.ahead];
  return [box("pitCurb", [DRUM.pillar, CARVED.foot, DRUM.pillar], [cx, 0, cz]), stoneHead("stoneDrum", [cx, CARVED.foot, cz], CARVED.yaw)];
}
function drumPieces([x, z]) {
  const { pillar, foot, radius, rise, rings, sides } = DRUM;
  if (QUALITY.id !== "low") return carvedPieces([x, z]);
  const profile = Array.from({ length: rings + 1 }, (_, index) => { const turn = (Math.PI * index) / rings; return [radius * Math.sqrt(Math.sin(turn)), (rise * (1 - Math.cos(turn))) / 2]; });
  return [box("pitCurb", [pillar, foot, pillar], [x, 0, z]), lathe("stoneDrum", profile, [x, foot, z], sides)];
}

const flagPieces = ([x, z]) => [post("poleGrey", POLE.radius, POLE.height, [x, 0, z], POLE.sides, POLE.radius * 0.6)];

function stripedPieces({ at: [x, z] }) {
  const { radius, height, sides, from, band, count, grow } = STRIPED;
  const bands = Array.from({ length: count }, (_, index) => post(index % 2 ? "chevronBlack" : "chevronYellow", radius + grow, band, [x, from + index * band, z], sides));
  return [post("pitCurb", radius, height, [x, 0, z], sides, radius * 0.65), ...bands];
}

function lampPolePieces(spot) {
  const { radius, height, sides, lift, arm, thick, head } = LAMP_POLE;
  return placed([post("pitCurb", radius, height, [0, 0, 0], sides, radius * 0.7), beam("poleGrey", [0, lift, 0], [arm, lift + 0.25, 0], [thick, thick]), box("lampHead", head, [arm, lift + 0.18, 0])], spot);
}

const WIRE = Object.freeze({ every: 2, height: 1.7, post: 0.05, rail: 0.03, rails: Object.freeze([0.9, 1.65]), stopEvery: 0.7, stop: 0.35 });
function alongWire([from, to], every) {
  const count = Math.max(1, Math.round(Math.hypot(to[0] - from[0], to[1] - from[1]) / every));
  return Array.from({ length: count + 1 }, (_, index) => from.map((value, axis) => value + ((to[axis] - value) * index) / count));
}
function wirePieces({ line }) {
  const [from, to] = line;
  const posts = alongWire(line, WIRE.every).map(([x, z]) => box("poleGrey", [WIRE.post, WIRE.height, WIRE.post], [x, 0, z]));
  return [...posts, ...WIRE.rails.map((y) => beam("poleGrey", [from[0], y, from[1]], [to[0], y, to[1]], [WIRE.rail, WIRE.rail]))];
}

export function minwuPieces(kit) {
  if (!kit) return [];
  return [...kit.floods.flatMap(floodPieces), ...totemPieces(kit.totem), ...guidePieces(kit.guide), ...boardPieces(kit.board), ...kit.flags.flatMap(flagPieces), ...kit.drums.flatMap(drumPieces), ...wirePieces(kit.wire), ...stripedPieces(kit.striped), ...lampPolePieces(kit.lampPole), ...eighthPieces(kit.eighth), ...boardPosts(), ...(QUALITY.id === "low" ? [] : p60Pieces())];
}

export function minwuStops(kit) {
  if (!kit) return [];
  const circle = (radius) => ([x, z]) => ({ x, z, radius });
  return [...eighthStops(kit.eighth), ...minwuBankStops(), ...kit.floods.map(({ at }) => at).map(circle(FLOOD.stop)), circle(TOTEM.stop)(kit.totem.at), circle(GUIDE.stop)(kit.guide.at), circle(BOARD.stop)(kit.board.at), ...kit.flags.map(circle(POLE.stop)), ...kit.drums.map(circle(DRUM.stop)), ...alongWire(kit.wire.line, WIRE.stopEvery).map(circle(WIRE.stop)), circle(STRIPED.stop)(kit.striped.at), circle(LAMP_POLE.stop)(kit.lampPole.at)];
}
