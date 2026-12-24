import { beam, box, post } from "../city/landmarkParts.js";

const BAND = Object.freeze({ radius: 0.17, from: 0.35, pitch: 0.24, count: 7, sides: 10 });
const POST = Object.freeze({ radius: 0.16, height: 9.4, sides: 10, stop: 0.35 });
const BENCH = Object.freeze({ long: 1.7, seat: 0.44, deep: 0.42, slat: 0.05, back: 0.42, leg: 0.06, stop: 0.6 });
const GATE_STOP = 0.3;

const placer = ({ at, along, side }) => (s, y, u) => [at[0] + along[0] * s + side[0] * u, y, at[1] + along[1] * s + side[1] * u];
const middle = ([a, b]) => (a + b) / 2;

const bandPieces = ([x, z]) => Array.from({ length: BAND.count }, (_, index) => post(index % 2 ? "chevronYellow" : "chevronBlack", BAND.radius, BAND.pitch, [x, BAND.from + index * BAND.pitch, z], BAND.sides));
const postPieces = (spot) => [post("pitCurb", POST.radius - 0.01, POST.height, [spot[0], 0, spot[1]], POST.sides, POST.radius * 0.7), ...bandPieces(spot)];

function dashed(from, to, { post: thick, dash }) {
  const length = Math.hypot(...from.map((value, axis) => to[axis] - value));
  const count = Math.round(length / dash);
  const at = (index) => from.map((value, axis) => value + ((to[axis] - value) * index) / count);
  return Array.from({ length: count }, (_, index) => beam(index % 2 ? "chevronBlack" : "gateCream", at(index), at(index + 1), [thick, thick]));
}

function gatePieces(gate, p) {
  const { s: [from, to], u, rails, sign } = gate;
  const top = rails.at(-1);
  const legs = [from, to].flatMap((s) => dashed(p(s, 0, u), p(s, top, u), gate));
  const bars = rails.flatMap((y) => dashed(p(from, y, u), p(to, y, u), { ...gate, post: gate.post / 2 }));
  return [...legs, ...bars, beam("signBlue", p(sign[0], middle(rails), u + 0.1), p(sign[1], middle(rails), u + 0.1), [0.04, 0.42])];
}

function portalPieces({ s: [from, to], u, open, top, deep }, p) {
  const head = beam("pitCurb", p(from, (open + top) / 2, u), p(to, (open + top) / 2, u), [deep, top - open]);
  const cheeks = [from, to].map((s) => beam("pitCurb", p(s, top / 2, u - deep), p(s, top / 2, u + 3.4), [0.25, top]));
  return [head, ...cheeks, beam("signInk", p(from, open / 2, u - deep), p(to, open / 2, u - deep), [0.05, open])];
}

function benchPieces([s, u], p) {
  const { long, seat, deep, slat, back, leg } = BENCH;
  const ends = [s - long / 2, s + long / 2];
  const plank = (y, out, tall, wide) => beam("benchWood", p(ends[0], y, u + out), p(ends[1], y, u + out), [wide, tall]);
  const legs = ends.map((at) => at + Math.sign(s - at) * 0.2).flatMap((at) => [beam("signInk", p(at, 0, u + deep / 2), p(at, seat, u + deep / 2), [leg, leg]), beam("signInk", p(at, 0, u - deep / 2), p(at, seat + back, u - deep / 2), [leg, leg])]);
  return [plank(seat, 0, slat, deep), plank(seat + back * 0.45, -deep / 2, 0.13, slat), plank(seat + back * 0.9, -deep / 2, 0.13, slat), ...legs];
}

export function eighthPieces(kit) {
  if (!kit) return [];
  const p = placer(kit.frame);
  return [...kit.bands.flatMap(bandPieces), ...kit.posts.flatMap(postPieces), ...gatePieces(kit.gate, p), ...portalPieces(kit.portal, p), ...kit.benches.flatMap((spot) => benchPieces(spot, p))];
}

export function eighthStops(kit) {
  if (!kit) return [];
  const p = placer(kit.frame);
  const circle = (s, u, radius) => { const [x, , z] = p(s, 0, u); return { x, z, radius }; };
  const { s: [from, to], u } = kit.portal;
  const wall = Array.from({ length: Math.ceil(to - from) + 1 }, (_, index) => circle(from + index, u, GATE_STOP * 2));
  return [...kit.posts.map(([x, z]) => ({ x, z, radius: POST.stop })), ...kit.gate.s.map((s) => circle(s, kit.gate.u, GATE_STOP)), ...wall, ...kit.benches.map(([s, out]) => circle(s, out, BENCH.stop))];
}
