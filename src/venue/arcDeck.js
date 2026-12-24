import { beam, box, posed } from "../city/landmarkParts.js";
import { QUALITY } from "../quality.js";
import { STANDS } from "./venueKitConfig.js";

export const ARC_DECK = Object.freeze({ out: 0.95, slab: 0.32, every: 3.2, column: 0.34, inset: 0.3, stub: Object.freeze([0.3, 0.85]), rails: Object.freeze([0.4, 0.75]), pipe: 0.07 });

function stationsEvery(from, to, every) {
  const count = Math.round((to - from) / every);
  return Array.from({ length: count + 1 }, (_, index) => from + ((to - from) * index) / count);
}

export function arcDeckPieces(track, arc) {
  const { tread, riser } = STANDS.terrace;
  const [outer, top] = [arc.inner + arc.rows * tread, arc.rows * riser];
  const { out, slab, every, column, inset, stub, rails, pipe } = ARC_DECK;
  const spots = stationsEvery(arc.stations[0], arc.stations.at(-1), every);
  const at = (along, reach, y) => { const [x, z] = track.rib(along, outer + reach); return [x, y, z]; };
  const yawAt = (along) => { const [[ax, , az], [bx, , bz]] = [at(along, 0, 0), at(along, 1, 0)]; return Math.atan2(-(bz - az), bx - ax); };
  const upright = (along, reach, [wide, tall], y) => { const [x, , z] = at(along, reach, 0); return posed(box("white", [wide, tall, wide], [0, 0, 0]), { yaw: yawAt(along), at: [x, y, z] }); };
  const spans = spots.slice(1).map((to, index) => [spots[index], to]);
  const pipes = QUALITY.id === "low" ? rails.slice(-1) : rails;
  return [
    ...spans.map(([a, b]) => beam("concrete", at(a, out / 2, top - slab / 2), at(b, out / 2, top - slab / 2), [out, slab])),
    ...spots.flatMap((along) => [upright(along, out - inset, [column, top - slab], 0), upright(along, out - inset, stub, top)]),
    ...spans.flatMap(([a, b]) => pipes.map((lift) => beam("white", at(a, out - inset, top + lift), at(b, out - inset, top + lift), [pipe, pipe]))),
  ];
}
