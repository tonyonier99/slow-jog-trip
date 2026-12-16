// 規則見 docs/技術規範.md 第 9 節第 53 條。不引入 three：碰撞與畫面共用。
import { distanceToSegment } from "./planMath.js";
import { PROMENADE as P } from "./qijiaochuanBanks.js";
import { bankSide, styledReachOf } from "./riverReaches.js";
import { WATERSIDE } from "./watersideConfig.js";

const spot = (frame, s, t) => [frame.origin[0] + frame.along[0] * s + frame.out[0] * t, frame.origin[1] + frame.along[1] * s + frame.out[1] * t];

function frameOfBank(bank) {
  const length = Math.hypot(bank.b[0] - bank.a[0], bank.b[1] - bank.a[1]);
  return { frame: { origin: bank.a, along: [(bank.b[0] - bank.a[0]) / length, (bank.b[1] - bank.a[1]) / length], out: bank.out }, length };
}

function roadEdges(frame, length, probe) {
  const s = length / 2;
  let near = null;
  for (let t = 0; t <= P.probeReach; t += P.probeStep) {
    const onRoad = probe.onRoadSurface(...spot(frame, s, t)) && !probe.onDeck(...spot(frame, s, t));
    if (onRoad && near === null) near = t;
    if (!onRoad && near !== null) return { near, far: t };
  }
  return { near, far: null };
}

function walkEnd(style, near) {
  const { width, fit } = style.walk;
  if (!fit) return P.walk.from + width;
  if (near === null || near < fit.min || near > fit.max) return P.walk.from + width;
  return near;
}

function vergeOf(style, walkTo, near) {
  if (!style.verge || near === null) return null;
  const width = near - walkTo - P.roadCurb.width;
  return width >= P.verge.least && width <= P.verge.most ? { from: walkTo, to: near - P.roadCurb.width } : null;
}

const nearGate = (gates, point) => gates.some(({ at, half }) => distanceToSegment(point[0], point[1], at, at) < half + WATERSIDE.rail.gateGap);

const marksIn = (start, length, step) => {
  const first = Math.ceil(start / step) * step;
  return Array.from({ length: Math.max(0, Math.floor((start + length - first) / step) + 1) }, (_, index) => first + index * step - start).filter((s) => s >= 0 && s < length);
};

function walkOpen(frame, length, probe, inPit, walkTo) {
  const mid = spot(frame, length / 2, (P.walk.from + walkTo) / 2);
  return !probe.inBuilding(...mid) && !probe.onDeck(...mid) && !inPit(...mid);
}

function pieceOf(bank, reaches, context) {
  const reach = styledReachOf(reaches, bank);
  if (!reach || !bank.rail || bank.sea || bank.sand) return null;
  const { frame, length } = frameOfBank(bank);
  if (length === 0) return null;
  const side = bankSide(reach, bank);
  const style = P.styles[reach.style];
  const railed = !nearGate(context.gates, spot(frame, length / 2, P.rail.back)) && !context.probe.inBuilding(...spot(frame, length / 2, P.rail.back));
  const { near, far } = roadEdges(frame, length, context.probe);
  const walkTo = walkEnd(style, near);
  const walk = walkOpen(frame, length, context.probe, context.inPit, walkTo);
  return { frame, length, start: bank.start, side, style, styleId: reach.style, brush: Boolean(reach.brush), railed, walk, walkTo, verge: walk ? vergeOf(style, walkTo, near) : null, near, edge: far };
}

function bollardsOf(piece, probe) {
  if (!piece.style.bollards || piece.edge === null) return [];
  const { size, step, gap, clearHouse } = P.bollard;
  const t = piece.edge + gap + size[2] / 2;
  return marksIn(piece.start, piece.length, step)
    .map((s) => ({ s, t, at: spot(piece.frame, s + size[0] / 2, t) }))
    .filter(({ at, s }) => !probe.inBuilding(...at) && !probe.onRoadSurface(...at) && !probe.inBuilding(...spot(piece.frame, s, t + clearHouse)));
}

function polesOf(piece, probe) {
  if (piece.edge === null) return [];
  const t = piece.edge + P.pole.gap;
  return marksIn(piece.start, piece.length, P.pole.step)
    .map((s) => ({ at: spot(piece.frame, s, t), index: Math.round((piece.start + s) / P.pole.step), out: piece.frame.out }))
    .filter(({ at }) => !probe.inBuilding(...at) && !probe.onRoadSurface(...at));
}

function classicLampsOf(piece) {
  if (piece.style.lamp !== "classic" || !piece.walk) return [];
  const t = P.walk.from + P.classicLamp.back;
  return marksIn(piece.start, piece.length, P.classicLamp.step).map((s) => ({ at: spot(piece.frame, s, t) }));
}

function armLampsOf(poles, piece) {
  if (piece.style.lamp !== "arm") return [];
  return poles.filter(({ index }) => index % P.pole.lampEvery === 0).map(({ at, out }) => ({ at, out, head: [at[0] - out[0] * P.armLamp.reach, at[1] - out[1] * P.armLamp.reach] }));
}

function obstaclesOf(bollards, poles, classic) {
  return [
    ...bollards.map(({ at }) => ({ x: at[0], z: at[1], radius: P.bollard.radius })),
    ...poles.map(({ at }) => ({ x: at[0], z: at[1], radius: P.pole.radius })),
    ...classic.map(({ at }) => ({ x: at[0], z: at[1], radius: P.classicLamp.radius })),
  ];
}

function lampSpotsOf(arm, classic) {
  const { drop, share } = P.lampLight;
  return [...arm.map(({ head }) => ({ x: head[0], z: head[1], y: P.armLamp.height - drop, share })), ...classic.map(({ at }) => ({ x: at[0], z: at[1], y: P.classicLamp.height - drop, share }))];
}

function waysOf(pieces) {
  const across = (piece) => (P.walk.from + piece.walkTo) / 2;
  return pieces.filter((piece) => piece.walk && piece.length >= P.walkWay.minLength).map((piece) => ({ a: spot(piece.frame, 0, across(piece)), b: spot(piece.frame, piece.length, across(piece)), offset: 0 }));
}

export function planPromenade(waterside, probe, reaches) {
  if (!reaches || reaches.length === 0) return null;
  const context = { probe, gates: waterside.gates, inPit: waterside.inPit };
  const pieces = waterside.banks.map((bank) => pieceOf(bank, reaches, context)).filter(Boolean);
  if (pieces.length === 0) return null;
  const bollards = pieces.flatMap((piece) => bollardsOf(piece, probe).map((item) => ({ ...item, piece })));
  const poles = pieces.flatMap((piece) => polesOf(piece, probe).map((item) => ({ ...item, piece })));
  const classic = pieces.flatMap(classicLampsOf);
  const arm = pieces.flatMap((piece) => armLampsOf(poles.filter((pole) => pole.piece === piece), piece));
  return { pieces, bollards, poles, classic, arm, obstacles: obstaclesOf(bollards, poles, classic), lamps: lampSpotsOf(arm, classic), ways: waysOf(pieces) };
}

export { spot as promenadeSpot };
