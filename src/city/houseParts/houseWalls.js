import { DETAIL } from "../cityConfig.js";
import { hash } from "../planMath.js";
import { DRESS, HOUSES as H } from "./dressConfig.js";
import { HOUSE_PARTS_ON } from "./partConfig.js";
import { dressFrame, frameFrom, nearest } from "./wallDress.js";

const lerp = ([low, high], share) => low + (high - low) * share;
const pick = (list, seed, salt) => list[Math.floor(hash(seed, salt) * list.length)];

function drawn(kinds, seed, salt) {
  const at = hash(seed, salt) * kinds.reduce((sum, { share }) => sum + share, 0);
  let passed = 0;
  return kinds.find(({ share }) => (passed += share) > at) ?? kinds[0];
}

export const partsFor = (building) => HOUSE_PARTS_ON && Boolean(building.clad) && !building.storeys && building.named?.clad !== "tin";

const push = (kit, frame, length, spec) => kit.dress.push(dressFrame(frameFrom(frame, length), spec));

function cageFor([left, right], [low, high], seed) {
  const { margin, deep, kinds, tints } = H.cage;
  const { parts } = drawn(kinds, seed, 51);
  const sizes = Object.fromEntries(parts.map((part) => [part, DRESS.cages[part]]));
  const s = [left - margin, right + margin];
  return { s, y: [low - margin, high + margin], part: nearest(sizes, s[1] - s[0]), tint: pick(tints, seed, 52), deep };
}

function coolerFor([, right], low, seed) {
  const { drop, inset, kinds } = H.cooler;
  const { part } = drawn(kinds, seed, 53);
  const [wide, high] = DRESS.coolers[part];
  return { part, s: right - inset - wide * lerp([1, 1.4], hash(seed, 54)), y: low - drop - high };
}

export function dressWindow(kit, frame, rect, traits, roll) {
  const seed = Math.floor(roll * 1e6);
  const [s, y] = [[rect.left, rect.right], [rect.low, rect.high]];
  const part = nearest(traits.lightFrame ? DRESS.windows : DRESS.darkWindows, s[1] - s[0]);
  const caged = traits.cage && roll < traits.share.cageBays;
  const cooled = !caged && !traits.balcony && roll > 1 - traits.share.cooler;
  const hooded = !caged && traits.hood && roll > DETAIL.hood.skip;
  const { margin, rise } = H.hood;
  push(kit, frame, 0, {
    seed,
    windows: [{ s, y, part, ...H.flush }],
    cages: caged ? [cageFor(s, y, seed)] : [],
    coolers: cooled ? [coolerFor(s, y[0], seed)] : [],
    hoods: hooded ? [{ s: [s[0] - margin, s[1] + margin], y: y[1] + rise, tint: traits.hood }] : [],
    loose: hash(seed, 55) < H.vent.share ? [{ part: "vent", s: s[0] + 0.3, y: y[1] + H.vent.over, t: 0 }] : [],
  });
}

export function dressGroundWindow(kit, frame, { s, low, high, seed }, caged) {
  const y = [low, high];
  push(kit, frame, 0, { seed, windows: [{ s, y, part: nearest(DRESS.windows, s[1] - s[0]) }], cages: caged ? [cageFor(s, y, seed)] : [] });
}

const stacked = (part, s, [low, high], long, t = 0) => {
  const count = Math.max(1, Math.round((high - low) / long));
  const step = (high - low) / count;
  return Array.from({ length: count }, (_, index) => ({ part, s, y: low + step * index, t, size: [1, step / long, 1] }));
};

function sagging(length, y, seed) {
  const { long, short } = H.sag;
  const reach = length >= long ? long : short;
  if (length < short) return [];
  const count = Math.floor(length / reach);
  return Array.from({ length: count }, (_, index) => ({ part: `sag${reach}`, s: (length / count) * (index + 0.5), y: y + hash(seed + index, 56) * 0.3, t: 0.02, size: [length / count / reach, 1, 1] }));
}

export function edgeSpec({ length, roof, levelHeight, levels, front, open, seed }) {
  const { top, storey, foot } = H.runs;
  const { drain, cables, sag, box } = H;
  const along = [0, length];
  const share = (salt) => hash(seed, salt);
  const upper = Array.from({ length: Math.max(0, levels - 2) }, (_, index) => (index + 2) * levelHeight).filter((_, index) => hash(seed + index, 57) < storey.share);
  const wired = front && share(58) < cables.share && roof > cables.from + 1;
  return {
    seed,
    runs: [{ s: along, top: roof, high: Math.min(roof * 0.6, lerp(top.high, share(59))), strength: lerp(top.strength, share(60)) }, ...upper.map((y) => ({ s: along, top: y, high: storey.high, strength: storey.strength }))],
    feet: open ? [] : [{ s: along, y: 0.02, high: foot.high, strength: foot.strength }],
    loose: [
      ...(front && share(61) < drain.share ? stacked("drain", drain.inset, [open ? levelHeight : 0, roof], drain.long) : []),
      ...(wired ? stacked("cables", length - cables.inset, [cables.from, roof - 0.4], cables.long) : []),
      ...(wired && share(62) < box.share * 2 ? [{ part: "junction", s: length - cables.inset - 0.35, y: box.y, t: 0 }] : []),
      ...(front && levels > 1 && share(63) < sag.share ? sagging(length, levelHeight + sag.over, seed) : []),
    ],
  };
}

export function dressEdge(kit, frame, wall) {
  if (wall.length >= H.runs.least) push(kit, frame, wall.length, edgeSpec(wall));
}

export function dressRoller(kit, frame, [from, to], high, tint) {
  push(kit, frame, 0, { seed: Math.floor(from * 100), loose: [{ part: "roller", s: (from + to) / 2, y: 0, t: 0.005, tint, size: [(to - from) / H.roller.wide, high / H.roller.high, 1] }] });
}

export const dressLoose = (kit, frame, item) => push(kit, frame, 0, { loose: [item] });
