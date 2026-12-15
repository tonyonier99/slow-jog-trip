// 規則見 docs/技術規範.md 第 9 節第 46 條（洄瀾橋）與第 48 條（橋頭廣場與移民廊道的欄杆）。
import { CITY } from "./cityConfig.js";
import { siteStops } from "./huilanSite.js";
import { HUILAN as H } from "./qijiaochuanLook.js";

export const SIDES = Object.freeze([1, -1]);

export function huilanFrame(plan) {
  if (!CITY.huilan) return null;
  const road = plan.roads.find((item) => item.name === H.name && item.deck && item.line?.length >= 2);
  if (!road) return null;
  const [a, b] = [road.line[0], road.line.at(-1)];
  const length = Math.hypot(b[0] - a[0], b[1] - a[1]);
  const along = [(b[0] - a[0]) / length, (b[1] - a[1]) / length];
  return Object.freeze({ origin: a, along, out: [-along[1], along[0]], length });
}

export const spotOf = (frame, s, t) => [frame.origin[0] + frame.along[0] * s + frame.out[0] * t, frame.origin[1] + frame.along[1] * s + frame.out[1] * t];

export const portalSpots = (frame) => [H.portal.at, frame.length - H.portal.at];

function railStops(frame) {
  const { railFrom, rail, stops } = H;
  const count = Math.floor((frame.length - railFrom * 2) / stops.step);
  return SIDES.flatMap((side) =>
    Array.from({ length: count + 1 }, (_, index) => {
      const [x, z] = spotOf(frame, railFrom + index * stops.step, side * rail.across);
      return { x, z, radius: stops.radius };
    }),
  );
}

function legStops(frame) {
  return portalSpots(frame).flatMap((s) =>
    SIDES.map((side) => {
      const [x, z] = spotOf(frame, s, side * H.portal.across);
      return { x, z, radius: H.stops.leg };
    }),
  );
}

function endStops(spans) {
  const { rail, stops } = H;
  return spans.filter((span) => span.name === H.name).flatMap((span) => {
    const [first, last] = [span.beams[0], span.beams.at(-1)];
    const out = [-first.dir[1], first.dir[0]];
    const count = Math.ceil((span.half + stops.step - rail.across) / stops.step);
    return [first.a, last.b].flatMap(([x, z]) =>
      SIDES.flatMap((side) => Array.from({ length: count + 1 }, (_, index) => {
        const t = side * (rail.across + index * stops.step);
        return { x: x + out[0] * t, z: z + out[1] * t, radius: stops.radius };
      })),
    );
  });
}

export function huilanStops(plan, spans = []) {
  const frame = huilanFrame(plan);
  return frame ? [...railStops(frame), ...legStops(frame), ...endStops(spans), ...siteStops(plan)] : [];
}
