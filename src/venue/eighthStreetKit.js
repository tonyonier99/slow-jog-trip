import { beam, post } from "../city/landmarkParts.js";
import { RAMP_LOOK } from "./eighthPlazaConfig.js";

const BAND = Object.freeze({ radius: 0.17, from: 0.35, pitch: 0.24, count: 7, sides: 10 });
const POST = Object.freeze({ radius: 0.16, height: 9.4, sides: 10, stop: 0.35 });
const BENCH = Object.freeze({ long: 1.7, seat: 0.44, deep: 0.42, slat: 0.05, back: 0.42, leg: 0.06, stop: 0.6 });
const GATE_STOP = 0.3;
const LEG_SIDES = 5;

const placer = ({ at, along, side }) => (s, y, u) => [at[0] + along[0] * s + side[0] * u, y, at[1] + along[1] * s + side[1] * u];
const middle = ([a, b]) => (a + b) / 2;

const bandPieces = ([x, z]) => Array.from({ length: BAND.count }, (_, index) => post(index % 2 ? "chevronYellow" : "chevronBlack", BAND.radius, BAND.pitch, [x, BAND.from + index * BAND.pitch, z], BAND.sides));
const postPieces = (spot) => [post("pitCurb", POST.radius - 0.01, POST.height, [spot[0], 0, spot[1]], POST.sides, POST.radius * 0.7), ...bandPieces(spot)];

const stripe = (index) => (index % 2 ? "chevronBlack" : "gateCream");
function dashedPost([x, , z], top, { post: thick, dash }) {
  const count = Math.round(top / dash);
  return Array.from({ length: count }, (_, index) => post(stripe(index), thick / 2, top / count, [x, (index * top) / count, z], BAND.sides));
}

function dashed(from, to, { post: thick, dash }) {
  const length = Math.hypot(...from.map((value, axis) => to[axis] - value));
  const count = Math.round(length / dash);
  const at = (index) => from.map((value, axis) => value + ((to[axis] - value) * index) / count);
  return Array.from({ length: count }, (_, index) => beam(stripe(index), at(index), at(index + 1), [thick, thick]));
}

function gatePieces(gate, p) {
  const { s: [from, to], u, rails, sign, bar } = gate;
  const top = rails.at(-1);
  const legs = [from, to].flatMap((s) => dashedPost(p(s, 0, u), top, gate));
  const bars = rails.flatMap((y) => dashed(p(from, y, u), p(to, y, u), { ...gate, post: bar }));
  return [...legs, ...bars, beam("signBlue", p(sign.s[0], middle(sign.y), u + sign.out), p(sign.s[1], middle(sign.y), u + sign.out), [0.04, sign.y[1] - sign.y[0]])];
}

function portalPieces({ s: [from, to], u, open, top, deep, wing, panel }, p) {
  const head = beam("pitCurb", p(from, (open + top) / 2, u), p(to, (open + top) / 2, u), [deep, top - open]);
  const cheeks = [from, to].map((s) => beam("pitCurb", p(s, open / 2, u - deep), p(s, open / 2, u + wing), [0.25, open]));
  const front = u + deep / 2 + 0.03;
  const light = beam("noTurnRed", p(panel.s[0], middle(panel.y), front), p(panel.s[1], middle(panel.y), front), [0.04, panel.y[1] - panel.y[0]]);
  return [head, ...cheeks, light, beam("signInk", p(from, open / 2, u - deep), p(to, open / 2, u - deep), [0.05, open])];
}

function rampPieces({ s: [from, to], u: [near, far], skew }, p) {
  const { wide, y, thick } = RAMP_LOOK;
  const ring = [[from + Math.max(0, skew), near], [to + Math.min(0, skew), near], [to, far], [from, far]].map(([s, u]) => p(s, y, u));
  return ring.map((start, index) => beam("bollardOrange", start, ring[(index + 1) % ring.length], [wide, thick]));
}

function benchPieces([s, u], p) {
  const { long, seat, deep, slat, back, leg } = BENCH;
  const ends = [s - long / 2, s + long / 2];
  const plank = (y, out, tall, wide) => beam("benchWood", p(ends[0], y, u + out), p(ends[1], y, u + out), [wide, tall]);
  const legs = ends.map((at) => at + Math.sign(s - at) * 0.2).flatMap((at) => [post("signInk", leg / 2, seat, p(at, 0, u + deep / 2), LEG_SIDES), post("signInk", leg / 2, seat + back, p(at, 0, u - deep / 2), LEG_SIDES)]);
  return [plank(seat, 0, slat, deep), plank(seat + back * 0.45, -deep / 2, 0.13, slat), plank(seat + back * 0.9, -deep / 2, 0.13, slat), ...legs];
}

export function eighthPieces(kit) {
  if (!kit) return [];
  const p = placer(kit.frame);
  return [...kit.bands.flatMap(bandPieces), ...kit.posts.flatMap(postPieces), ...gatePieces(kit.gate, p), ...portalPieces(kit.portal, p), ...kit.ramps.flatMap((ramp) => rampPieces(ramp, p)), ...kit.benches.flatMap((spot) => benchPieces(spot, p))];
}

export function eighthStops(kit) {
  if (!kit) return [];
  const p = placer(kit.frame);
  const circle = (s, u, radius) => { const [x, , z] = p(s, 0, u); return { x, z, radius }; };
  const { s: [from, to], u } = kit.portal;
  const wall = Array.from({ length: Math.ceil(to - from) + 1 }, (_, index) => circle(from + index, u, GATE_STOP * 2));
  return [...kit.posts.map(([x, z]) => ({ x, z, radius: POST.stop })), ...kit.gate.s.map((s) => circle(s, kit.gate.u, GATE_STOP)), ...wall, ...kit.benches.map(([s, out]) => circle(s, out, BENCH.stop))];
}
