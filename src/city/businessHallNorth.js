import { BUSINESS_HALL } from "./businessHallConfig.js";
import { balconyOf, cooler, cutWall, ledgeOf, ledges, pair, panel, panes, wallOf } from "./businessHallParts.js";

const H = BUSINESS_HALL;
const C = H.colors;
const F = H.floors;
const T = H.tints;
const N = H.north;
const R = H.ribbons;
const colsOf = ([w0, w1], every) => Math.max(1, Math.round(Math.abs(w1 - w0) / every));

const holesAt = (rows) => rows.flatMap(({ levels, spans, doors = [] }) => levels.map((y) => ({ y, spans, doors })));
const windowRows = [{ upTo: N.transom, tints: T.north }, { upTo: 1, tints: T.transom }];

function runModels({ face, span, bottom = 0, top, rows }) {
  const levels = holesAt(rows);
  const band = (y) => pair(y + N.sill, y + N.head);
  const pane = (hole, y) => panes(face, hole, band(y), N.t, colsOf(hole, N.pane), windowRows, C.paleFrame, N.bar);
  const door = (hole, y) => panes(face, hole, band(y), -H.depth.north + 0.04, colsOf(hole, N.pane), [{ upTo: 1, tints: T.lobby }], C.frame);
  return [
    cutWall(face, span, pair(bottom, top), H.depth.north, levels.map(({ y, spans, doors }) => ({ y: band(y), holes: [...spans, ...doors] }))),
    ...levels.flatMap(({ y, spans, doors }) => [...spans.map((hole) => pane(hole, y)), ...doors.map((hole) => door(hole, y))]),
    ...(bottom === 0 ? [panel(face, span, pair(0, H.east.foot), pair(-0.1, 0.03), C.foot)] : []),
  ];
}

function coolerModels(face) {
  const { levels, every, drop } = N.coolers;
  const windows = N.runs.filter((run) => run.face === face).flatMap(({ rows }) => holesAt(rows)).filter(({ y }) => levels.includes(y)).flatMap(({ y, spans }) => spans.map((hole) => ({ y, hole })));
  return windows.filter((_, index) => index % every === 1).map(({ y, hole }) => cooler(face, hole[1] - N.coolers.size[0], y + N.sill - drop, N.coolers));
}

function balconyModels({ face, span, levels, recess }) {
  const B = H.balcony;
  const out = recess ? B.out / 2 : B.out;
  const { divider } = B;
  const white = pair(span[0] + divider.from, span[0] + divider.from + divider.width);
  return levels.flatMap((y) => [
    panel(face, span, pair(y - B.fascia, y + B.lip), pair(-0.1, out), balconyOf(face)),
    panes(face, span, pair(y + B.lip, y + B.lip + B.rail), out - B.railThick, colsOf(span, B.pane), [{ upTo: 1, tints: T.rail }], C.steel, B.bar),
    ...(recess ? [] : [panel(face, white, pair(y + B.lip, y + B.lip + divider.height), pair(out - B.railThick * 3, out - B.railThick), wallOf(face), { fullOnly: true })]),
    panel(face, span, pair(y + B.lip, y + B.lip + B.plant), pair(out - B.railThick - B.plantDepth, out - B.railThick), C.plant, { fullOnly: true }),
  ]);
}

function ribbonRun(face, span) {
  const { slab, bar, posts, roof } = R;
  const rows = [{ upTo: (R.mid - R.sill) / (R.head - R.sill), tints: T.ribbon }, { upTo: 1, tints: T.transom }];
  const base = R.levels[0];
  const shown = pair(base - slab.below, F.of(11));
  return [
    ...R.levels.map((y) => panes(face, span, pair(y + R.sill, y + R.head), R.t, colsOf(span, R.mullion), rows, C.paleFrame)),
    ...R.levels.map((y) => panel(face, span, pair(y - slab.below, y + R.sill), pair(slab.out[0], R.t), wallOf(face))),
    ledges(face, span, R.levels.map((y) => y - slab.below), slab.below + slab.above, slab.out, ledgeOf(face)),
    ledges(face, span, R.levels.map((y) => y + bar.at), bar.thick, bar.out, ledgeOf(face)),
    ...postsOn(span, posts.every).map((s) => panel(face, pair(s - posts.width / 2, s + posts.width / 2), shown, posts.out, ledgeOf(face))),
    panel(face, span, pair(base - R.fascia, base + R.sill), pair(0.6, slab.out[1]), wallOf(face)),
    panel(face, span, pair(base - R.fascia, base - slab.below), pair(-0.1, 0.6), wallOf(face)),
    panel(face, span, pair(F.of(11) - roof.below, F.of(11) + roof.above), slab.out, wallOf(face)),
  ];
}

function postsOn([w0, w1], every) {
  const count = colsOf([w0, w1], every);
  return Array.from({ length: count + 1 }, (_, index) => w0 + ((w1 - w0) * index) / count);
}

function lobbyModels() {
  const { lobby, span } = H.wing;
  const back = -H.depth.east + 0.04;
  const top = R.levels[0] - R.fascia;
  const door = H.balconies.find(({ face }) => face === "wing").levels.map((y) => ({ y: pair(y + 0.1, y + 2.6), holes: [lobby.span] }));
  return [
    cutWall("wing", span, pair(0, top), H.depth.east, [{ y: lobby.y, holes: [lobby.span] }, ...door]),
    panes("wing", lobby.span, lobby.y, back, 7, [{ upTo: 0.68, tints: T.lobby }, { upTo: 1, tints: T.transom }], C.glass),
    panel("wing", lobby.post, lobby.y, pair(-0.7, -0.1), C.wall),
    ...door.map(({ y }) => panes("wing", lobby.span, y, back, 8, [{ upTo: 1, tints: T.east }], C.frame)),
  ];
}

const facing = (names) => ({ face }) => names.includes(face);

function sideModels(names) {
  return [...N.runs.filter(facing(names)).flatMap(runModels), ...names.flatMap(coolerModels), ...H.balconies.filter(facing(names)).flatMap(balconyModels)];
}

export const businessNorthModels = () => [...sideModels(["north"]), ...ribbonRun("north", pair(R.north[0], H.northCut))];

export const businessAnnexModels = () => Object.freeze([
  ...sideModels(["northEast"]), ...balconyModels(H.balconies.find(facing(["wing"]))), ...lobbyModels(),
  ...ribbonRun("northEast", pair(H.northCut, R.north[1])), ...ribbonRun("wing", R.east),
]);
