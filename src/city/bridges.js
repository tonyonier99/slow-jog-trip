import * as THREE from "three";
import { pushSolidBox } from "./detailBuffers.js";
import { pushBlock } from "./masonry.js";
import { runsOf } from "./roadProfile.js";
import { BANK, WATERSIDE } from "./watersideConfig.js";
import { pushBalusters, pushBarrierRail, pushJoints, styleOf } from "./bridgeStyles.js";
import { pushGuard } from "./bridgeGuards.js";

const SIDES = Object.freeze([1, -1]);
const walled = (span) => Boolean(styleOf(span)?.barrier) || (BANK.bridge.solid && span.half >= WATERSIDE.deck.solidFrom);
const guardTop = (span) => styleOf(span)?.barrier?.height ?? WATERSIDE.deck.guardHeight;
const railColor = (span) => BANK.bridge.named?.[span.name] ?? (BANK.bridge.solid ? BANK.rail?.color ?? BANK.bridge.guard : BANK.bridge.guard);
const lengthOf = ({ a, b }) => Math.hypot(b[0] - a[0], b[1] - a[1]);
const frameOf = (beam) => ({ origin: beam.a, along: beam.dir, out: [-beam.dir[1], beam.dir[0]] });
const spotOn = (frame, s, t) => [frame.origin[0] + frame.along[0] * s + frame.out[0] * t, frame.origin[1] + frame.along[1] * s + frame.out[1] * t];

function guardPieces(frame, length, half, { inPit }, probe) {
  const { guardThick, guardStep, guardProbe, guardGap } = WATERSIDE.deck;
  const count = Math.max(1, Math.ceil(length / guardStep));
  const slices = Array.from({ length: count }, (_, slice) => [(length * slice) / count, (length * (slice + 1)) / count]);
  return SIDES.flatMap((side) => {
    const centre = side * (half - guardThick / 2);
    const open = ([from, to]) => {
      const at = (across) => spotOn(frame, (from + to) / 2, across);
      return inPit(...at(centre + side * guardProbe)) && !probe.onDeck(...at(side * (half + guardGap))) && !probe.onRoadSurface(...at(centre));
    };
    return runsOf(slices, open).map((run) => ({ reach: [run[0][0], run.at(-1)[1]], centre }));
  });
}

function postsOf([from, to], postStep, post) {
  const count = Math.max(1, Math.round((to - from) / postStep));
  return Array.from({ length: count + 1 }, (_, index) => Math.min(from + ((to - from) * index) / count, to - post));
}

function pushPiers(buffers, frame, [from, to], total, half, deepest) {
  const { top, thick, pierStep, pier, pierShare, pierClear } = WATERSIDE.deck;
  for (let at = Math.ceil(from / pierStep) * pierStep; at < to; at += pierStep) {
    if (at < pierClear || at > total - pierClear) continue;
    pushBlock(buffers, frame, [at - from - pier / 2, at - from + pier / 2], [-(deepest + WATERSIDE.bed.below), top - thick], [-half * pierShare, half * pierShare], -deepest);
  }
}

function eachBeam(span, visit) {
  const total = span.beams.reduce((sum, beam) => sum + lengthOf(beam), 0);
  span.beams.reduce((travelled, beam) => {
    const length = lengthOf(beam);
    visit(frameOf(beam), length, travelled, total);
    return travelled + length;
  }, 0);
}

function deadEndsOf(span) {
  const [first, last] = [span.beams[0], span.beams.at(-1)];
  const length = lengthOf(last);
  return [
    span.dead[0] ? { frame: frameOf(first), reach: (thick) => [0, thick] } : null,
    span.dead[1] ? { frame: frameOf(last), reach: (thick) => [length - thick, length] } : null,
  ].filter(Boolean);
}

export function pushBridgeMasonry(buffers, waterside, probe) {
  const { top, thick, guardThick } = WATERSIDE.deck;
  waterside.spans.forEach((span) => {
    const guardHeight = guardTop(span);
    eachBeam(span, (frame, length, travelled, total) => {
      const deckHalf = styleOf(span)?.deckHalf ?? span.half;
      pushBlock(buffers, frame, [0, length], [top - thick, top], [-deckHalf, deckHalf], -waterside.deepest);
      pushPiers(buffers, frame, [travelled, travelled + length], total, span.half, waterside.deepest);
      if (!walled(span)) return;
      guardPieces(frame, length, span.half, waterside, probe).forEach(({ reach, centre }) => pushBlock(buffers, frame, reach, [top, guardHeight], [centre - guardThick / 2, centre + guardThick / 2], -waterside.deepest));
    });
    if (walled(span)) deadEndsOf(span).forEach(({ frame, reach }) => pushBlock(buffers, frame, reach(guardThick), [top, guardHeight], [-span.half, span.half], -waterside.deepest));
  });
}

export function pushBridgeRails(buffers, waterside, probe) {
  const { top, guardHeight, postStep, post, bar, mid } = WATERSIDE.deck;
  waterside.spans.filter((span) => styleOf(span)?.joints).forEach((span) => {
    const total = span.beams.reduce((sum, beam) => sum + lengthOf(beam), 0);
    pushJoints(buffers, frameOf(span.beams[0]), [0, total], span.half, styleOf(span).joints);
  });
  waterside.spans.filter((span) => walled(span) && styleOf(span)?.barrier?.rail).forEach((span) => {
    eachBeam(span, (frame, length) => guardPieces(frame, length, span.half, waterside, probe).forEach(({ reach, centre }) => pushBarrierRail(buffers, frame, reach, centre, styleOf(span).barrier.rail)));
  });
  waterside.spans.filter((span) => styleOf(span)?.guard).forEach((span) => {
    eachBeam(span, (frame, length) => guardPieces(frame, length, span.half, waterside, probe).forEach(({ reach, centre }) => pushGuard(buffers, frame, reach, centre, styleOf(span).guard)));
  });
  waterside.spans.filter((span) => !walled(span) && !styleOf(span)?.custom).forEach((span) => {
    const tone = new THREE.Color(railColor(span));
    const balusters = styleOf(span)?.balusters;
    eachBeam(span, (frame, length) => {
      guardPieces(frame, length, span.half, waterside, probe).forEach(({ reach: [from, to], centre }) => {
        if (balusters) pushBalusters(buffers, frame, [from, to], centre, balusters, tone);
        [guardHeight, guardHeight * mid].forEach((y) => pushSolidBox(buffers, frame, [from, to], [y - bar, y], [centre - bar / 2, centre + bar / 2], tone));
        postsOf([from, to], postStep, post).forEach((s) => pushSolidBox(buffers, frame, [s, s + post], [top, guardHeight], [centre - post / 2, centre + post / 2], tone));
      });
    });
    deadEndsOf(span).forEach(({ frame, reach }) => {
      [guardHeight, guardHeight * mid].forEach((y) => pushSolidBox(buffers, frame, reach(bar), [y - bar, y], [-span.half, span.half], tone));
      postsOf([-span.half, span.half], postStep, post).forEach((t) => pushSolidBox(buffers, frame, reach(post), [top, guardHeight], [t, t + post], tone));
    });
  });
}
