import * as THREE from "three";
import { assemble, beam, posed } from "../city/landmarkParts.js";
import { pointsAlong } from "../city/planMath.js";
import { createFlat } from "./flatMesh.js";
import { SURROUNDS } from "./venueKitConfig.js";
import { BASKETBALL, COURT_FENCES, COURT_LAYOUT, NET_STOPS, SURROUND_FLAT, TENNIS, TENNIS_SCREEN, VOLLEYBALL } from "./surroundConfig.js";
import { CITY } from "../city/cityConfig.js";
import { closeRing, courtPoint, edgesOf, offsetRing, yawOf } from "./courtFrame.js";
import { laidOutCourts, SPECS } from "./courtLayout.js";
import { courtLines } from "./courtLines.js";
import { fenceAlong, hoopUnit, tennisNetUnit, volleyballNetUnit } from "./courtGear.js";
import { surroundMaterials, withoutSeeThroughShadows } from "./courtMaterials.js";
import { lineMesh } from "./thinLines.js";
import { nearOnly } from "./farDetail.js";

const ENDS = Object.freeze([-1, 1]);
const LINE = SURROUND_FLAT.courtLine;
const LIFT = SURROUNDS.courts.lift + LINE.lift;

const place = (pieces, yaw, [x, z]) => pieces.map((item) => posed(item, { yaw, at: [x, 0, z] }));

function hoopSpots(court) {
  const { hoop } = BASKETBALL;
  const ring = hoop.rimFromBoard + hoop.ringRadius + hoop.board[2] / 2;
  const basket = (BASKETBALL.size[0] / 2 - BASKETBALL.basket) * court.scale;
  return ENDS.map((end) => ({ end, at: end * (basket + ring), yaw: yawOf([-end * court.axis[0], -end * court.axis[1]]) }));
}

function gearOf(court) {
  const halfWidth = (SPECS[court.sport].size[1] / 2) * court.scale;
  if (court.sport === "basketball") return hoopSpots(court).flatMap(({ at, yaw }) => place(hoopUnit(), yaw, courtPoint(court, [at, 0])));
  const unit = court.sport === "tennis" ? tennisNetUnit(halfWidth) : volleyballNetUnit(halfWidth);
  return place(unit, yawOf(court.axis), court.center);
}

const fencedSports = () => COURT_FENCES[CITY.venue]?.sports ?? ["tennis"];
const shoelace = (ring) => Math.abs(ring.reduce((sum, [x, z], index) => sum + x * ring[(index + 1) % ring.length][1] - ring[(index + 1) % ring.length][0] * z, 0)) / 2;
const fenceFits = (court) => {
  const { limited = [], maxArea = Infinity } = COURT_FENCES[CITY.venue]?.small ?? {};
  return !limited.includes(court.sport) || shoelace(court.ring) <= maxArea;
};
const fenced = (plan) => plan.courts.filter((court) => fencedSports().includes(court.sport) && fenceFits(court));
const others = (plan) => plan.courts.filter((court) => !Object.hasOwn(SPECS, court.sport));

function drawLines(plan, courts) {
  const flat = createFlat();
  courts.forEach((court) => {
    courtLines(court.sport).forEach((line) => flat.path(line.map(([s, t]) => courtPoint(court, [s * court.scale, t * court.scale])), LINE.width, LIFT));
  });
  others(plan).forEach(({ ring }) => flat.path(closeRing(offsetRing(ring, -COURT_LAYOUT.otherInset)), LINE.width, LIFT));
  return lineMesh(flat, LINE.color, { roughness: LINE.roughness });
}

// 規則見 docs/技術規範.md 第 9 節第 146 條（擋風布分幅）。
function screenPanels(edge, screen, shift) {
  const { height, lift, thick, panels } = screen;
  const count = Math.max(1, Math.round(edge.length / panels.every));
  const cuts = Array.from({ length: count + 1 }, (_, index) => along(edge, index / count));
  const dir = [(edge.to[0] - edge.from[0]) / edge.length, (edge.to[1] - edge.from[1]) / edge.length];
  const at = (point, y, more = 0, slide = 0) => {
    const [x, , z] = shift([point[0] + dir[0] * slide, point[1] + dir[1] * slide], more);
    return [x, y, z];
  };
  const short = (point, y, more, size, cross) => beam(cross.material, at(point, y, more, -size / 2), at(point, y, more, size / 2), cross.shape);
  const middle = lift + height / 2;
  const edgeYs = [lift + panels.hem / 2, lift + height - panels.hem / 2];
  return [
    ...cuts.slice(1).map((to, index) => beam(index % 2 ? "screenAlt" : "screen", at(cuts[index], middle), at(to, middle), [thick, height])),
    ...edgeYs.map((y) => beam("screenHem", at(edge.from, y), at(edge.to, y), [thick * panels.proud, panels.hem])),
    ...cuts.map((point) => short(point, middle, 0, panels.seam, { material: "screenHem", shape: [thick * panels.proud, height] })),
    ...(panels.ring ? cuts.flatMap((point) => edgeYs.map((y) => short(point, y, 0, panels.ring, { material: "white", shape: [thick * panels.ringProud, panels.ring] }))) : []),
  ];
}

function screenAlong(edge, screen) {
  const { height, lift, thick, out } = screen;
  const shift = (point, more = 0) => [point[0] + edge.normal[0] * (out + more), lift + height / 2, point[1] + edge.normal[1] * (out + more)];
  if (screen.panels) return screenPanels(edge, screen, shift);
  return [beam("screen", shift(edge.from), shift(edge.to), [thick, height])];
}

// 圍網門口見 docs/技術規範.md 第 9 節第 99 條：COURT_FENCES[場地].gates 在圍網上留缺口；沒設定照舊整圈封閉。
const gatesOf = () => COURT_FENCES[CITY.venue]?.gates ?? [];
const nearGate = ([x, z]) => gatesOf().some(({ at, width }) => Math.hypot(x - at[0], z - at[1]) < width / 2);
const along = (edge, share) => [edge.from[0] + (edge.to[0] - edge.from[0]) * share, edge.from[1] + (edge.to[1] - edge.from[1]) * share];
const piece = (edge, a, b) => ({ ...edge, from: along(edge, a), to: along(edge, b), length: edge.length * (b - a) });

function gateShare(edge, { at, width }) {
  const share = ((at[0] - edge.from[0]) * (edge.to[0] - edge.from[0]) + (at[1] - edge.from[1]) * (edge.to[1] - edge.from[1])) / (edge.length * edge.length);
  const off = Math.hypot(...along(edge, share).map((value, index) => value - at[index]));
  return share > 0 && share < 1 && off < width ? [share - width / 2 / edge.length, share + width / 2 / edge.length] : null;
}

function withGaps(edge) {
  const gaps = gatesOf().map((gate) => gateShare(edge, gate)).filter(Boolean).sort((a, b) => a[0] - b[0]);
  if (gaps.length === 0) return [edge];
  const cuts = [0, ...gaps.flat(), 1];
  return gaps.map((_, index) => cuts.slice(index * 2, index * 2 + 2)).concat([cuts.slice(-2)]).filter(([a, b]) => b > a).map(([a, b]) => piece(edge, a, b));
}

// 見 docs/技術規範.md 第 9 節第 175 條「人言北面圍網」：TENNIS_SCREEN 的 bare 範圍內的邊只留鐵網、不掛擋風布（沒設照舊每邊都掛）。
const inArea = (edge, [x0, z0, x1, z1]) => {
  const [x, z] = along(edge, 0.5);
  return x >= x0 && x <= x1 && z >= z0 && z <= z1;
};
const bareEdge = (spec, edge) => (spec.bare ?? []).some((area) => inArea(edge, area));

// 見 docs/技術規範.md 第 9 節第 198 條「圍網」（COURT_FENCES 的 open、heights、looks：敞開的邊、各球場高度、圍網外觀；沒設照舊）。
const openEdge = (edge) => (COURT_FENCES[CITY.venue]?.open ?? []).some((area) => inArea(edge, area));
const fencedEdges = (ring) => edgesOf(ring).filter((edge) => !openEdge(edge));

function tennisSides({ ring, sport }) {
  // 規則見 docs/技術規範.md 第 9 節第 109 條（TENNIS_SCREEN 的 sports：哪些球場掛擋風網，沒設只掛網球場）。
  const spec = TENNIS_SCREEN[CITY.venue] ?? null;
  const screen = spec && (spec.sports ?? ["tennis"]).includes(sport) ? spec : null;
  const { heights = {}, height: usual = TENNIS.fence.height, looks } = COURT_FENCES[CITY.venue] ?? {};
  const height = heights[sport] ?? usual;
  return fencedEdges(ring).flatMap(withGaps).flatMap((edge) => (spec && bareEdge(spec, edge) ? fenceAlong(edge, height, spec.bareLooks) : [...fenceAlong(edge, height, looks), ...(screen ? screenAlong(edge, screen) : [])]));
}

export function buildCourtDetail(plan) {
  const courts = laidOutCourts(plan);
  const group = new THREE.Group();
  if (courts.length + others(plan).length > 0) group.add(drawLines(plan, courts));
  const pieces = [...courts.flatMap(gearOf), ...fenced(plan).flatMap(tennisSides)];
  if (pieces.length > 0) group.add(nearOnly(withoutSeeThroughShadows(assemble(pieces, surroundMaterials()))));
  return group;
}

function netPosts(court) {
  const { net } = court.sport === "tennis" ? TENNIS : VOLLEYBALL;
  const reach = (SPECS[court.sport].size[1] / 2) * court.scale + (court.sport === "tennis" ? net.post : net.postOut);
  const along = NET_STOPS[CITY.venue];
  if (!along) return ENDS.map((side) => [0, side * reach, net.blocker]);
  return [...pointsAlong([[0, -reach], [0, reach]], along.every), [0, reach]].map(([, t]) => [0, t, net.blocker]);
}

function courtCircles(court) {
  if (court.sport !== "basketball") return netPosts(court);
  return hoopSpots(court).map(({ end, at }) => [at + end * BASKETBALL.hoop.reach, 0, BASKETBALL.hoop.blocker]);
}

const fenceLines = (ring) => (COURT_FENCES[CITY.venue]?.open ? fencedEdges(ring).map(({ from, to }) => [from, to]) : [closeRing(edgesOf(ring).map(({ from }) => from))]);

export function courtBlockers(plan) {
  const { blocker, step } = TENNIS.fence;
  const gear = laidOutCourts(plan).flatMap((court) => courtCircles(court).map(([s, t, radius]) => {
    const [x, z] = courtPoint(court, [s, t]);
    return { x, z, radius };
  }));
  const fences = fenced(plan).flatMap(({ ring }) => fenceLines(ring).flatMap((line) => pointsAlong(line, step)).filter((point) => !nearGate(point)).map(([x, z]) => ({ x, z, radius: blocker })));
  return [...gear, ...fences];
}
