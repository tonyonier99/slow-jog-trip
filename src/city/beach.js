import * as THREE from "three";
import { BEACH, CITY, SHORE } from "./cityConfig.js";
import { createDetailBuffers, detailMesh, pushSolidBox } from "./detailBuffers.js";
import { hash, insideRing, segmentsOf } from "./planMath.js";
import { shoreRuns } from "./shoreline.js";

const tone = (hex) => new THREE.Color(hex);
const WOOD = tone(BEACH.wood);
const ROOF = tone(BEACH.roof);
const WHITE = tone(BEACH.white);
const RED = tone(BEACH.red);
const CLOTHS = BEACH.cloths.map(tone);
const pick = (list, index, salt) => list[Math.floor(hash(index, salt) * list.length)];

function shoreStations(plan, onSand) {
  const sea = plan.areas.filter((area) => area.name === SHORE.seaName);
  const stations = [];
  sea.flatMap((area) => shoreRuns(area.ring, plan.size / 2)).forEach((run) => {
    let carried = 0;
    segmentsOf(run).forEach(([a, b]) => {
      const length = Math.hypot(b[0] - a[0], b[1] - a[1]);
      const dir = [(b[0] - a[0]) / length, (b[1] - a[1]) / length];
      for (let at = BEACH.step - carried; at < length; at += BEACH.step) {
        const point = [a[0] + dir[0] * at, a[1] + dir[1] * at];
        const inland = [[-dir[1], dir[0]], [dir[1], -dir[0]]].find(([nx, nz]) => onSand(point[0] + nx * BEACH.probe, point[1] + nz * BEACH.probe));
        if (inland) stations.push({ point, dir, inland });
      }
      carried = (carried + length) % BEACH.step;
    });
  });
  return stations;
}

const frameAt = ({ point, dir, inland }, back) => ({ origin: [point[0] + inland[0] * back, point[1] + inland[1] * back], along: dir, out: [-inland[0], -inland[1]] });

function pushHut(buffers, frame, index) {
  const { width, depth, floor, height, post, roof, overhang, counter, counterInset, counterAcross, valance, cloth: clothThick } = BEACH.hut;
  const cloth = pick(CLOTHS, index, 1);
  const half = width / 2;
  const front = overhang * 2;
  pushSolidBox(buffers, frame, [-half, half], [0, floor], [-depth, 0], WOOD);
  [[-half, -depth], [half - post, -depth], [-half, -post], [half - post, -post], [-post / 2, -post]].forEach(([s, t]) => pushSolidBox(buffers, frame, [s, s + post], [floor, height], [t, t + post], WOOD));
  pushSolidBox(buffers, frame, [-half - overhang, half + overhang], [height, height + roof], [-depth - overhang, front], ROOF);
  pushSolidBox(buffers, frame, [-half, half], [floor, height], [-depth, -depth + post], WHITE);
  pushSolidBox(buffers, frame, [-half - overhang, half + overhang], [height - valance, height], [front - clothThick, front], cloth);
  pushSolidBox(buffers, frame, [-half + counterInset, -counterInset], [floor, floor + counter], counterAcross.map((t) => t - depth), WHITE);
  pushHutBenches(buffers, frame, half);
  pushHutFlags(buffers, frame, index, front);
}

function pushHutBenches(buffers, frame, half) {
  const { floor, bench, benchFrom, benchEnd, benchLength, benchThick, benchAcross } = BEACH.hut;
  [benchFrom, half - benchEnd].forEach((s) => pushSolidBox(buffers, frame, [s, s + benchLength], [floor + bench - benchThick, floor + bench], benchAcross, WOOD));
}

function pushHutFlags(buffers, frame, index, front) {
  const { width, height, roof, flags, flagWide, flagTall, flagThick } = BEACH.hut;
  for (let flag = 0; flag < flags; flag += 1) {
    const s = -width / 2 + ((width - flagWide) * flag) / (flags - 1);
    pushSolidBox(buffers, frame, [s, s + flagWide], [height + roof, height + roof + flagTall], [front - flagThick, front], pick(CLOTHS, index * 7 + flag, 2));
  }
}

function pushParasol(buffers, frame, index) {
  const { pole, height, span, thick, towel, capShare, capRise, towelFrom, towelLift } = BEACH.parasol;
  const cloth = pick(CLOTHS, index, 3);
  const cap = (span * capShare) / 2;
  pushSolidBox(buffers, frame, [-pole / 2, pole / 2], [0, height], [-pole / 2, pole / 2], WHITE);
  pushSolidBox(buffers, frame, [-span / 2, span / 2], [height, height + thick], [-span / 2, span / 2], cloth);
  pushSolidBox(buffers, frame, [-cap, cap], [height + thick, height + thick * (1 + capRise)], [-cap, cap], WHITE);
  pushSolidBox(buffers, frame, [towelFrom, towelFrom + towel[0]], towelLift, [-towel[1] / 2, towel[1] / 2], pick(CLOTHS, index, 4));
}

function pushTower(buffers, frame) {
  const { leg, deck, size, cabin, flag, rim, slab, roofRim, mast, pennant: [long, tall, thin] } = BEACH.tower;
  const half = size / 2;
  const [floor, eave] = [deck + slab, deck + slab + cabin];
  [[-half, -half], [half - leg, -half], [-half, half - leg], [half - leg, half - leg]].forEach(([s, t]) => pushSolidBox(buffers, frame, [s, s + leg], [0, deck], [t, t + leg], WHITE));
  pushSolidBox(buffers, frame, [-half - rim, half + rim], [deck, floor], [-half - rim, half + rim], WOOD);
  pushSolidBox(buffers, frame, [-half, half], [floor, eave], [-half, 0], WHITE);
  pushSolidBox(buffers, frame, [-half - roofRim, half + roofRim], [eave, eave + slab], [-half - roofRim, half], RED);
  pushSolidBox(buffers, frame, [half - mast, half], [deck + cabin, deck + cabin + flag], [0, mast], WHITE);
  pushSolidBox(buffers, frame, [half, half + long], [deck + cabin + flag - tall, deck + cabin + flag], [0, thin], RED);
}

export function buildBeach(plan, probe) {
  if (CITY.beachStalls === false) return new THREE.Group();
  const sand = plan.areas.filter((area) => area.kind === "sand");
  const onSand = (x, z) => sand.some((area) => insideRing(x, z, area.ring)) && !probe.inBuilding(x, z) && !probe.inWater(x, z) && !probe.onRoadSurface(x, z);
  const buffers = createDetailBuffers();
  const slide = (index, row) => (hash(index, row + 5) - 0.5) * BEACH.step * BEACH.parasol.jitter;
  shoreStations(plan, onSand).forEach((station, index) => {
    const spot = (back) => frameAt(station, back).origin;
    BEACH.parasol.rows.forEach((back, row) => {
      const shifted = { ...station, point: [station.point[0] + station.dir[0] * slide(index, row), station.point[1] + station.dir[1] * slide(index, row)] };
      const frame = frameAt(shifted, back + hash(index, row + 9) * BEACH.parasol.backJitter);
      if (hash(index, row + 11) < BEACH.parasol.share && onSand(...frame.origin)) pushParasol(buffers, frame, index * 3 + row);
    });
    if (index % BEACH.hut.every === 0 && onSand(...spot(BEACH.hut.back)) && onSand(...spot(BEACH.hut.back + BEACH.hut.depth))) pushHut(buffers, frameAt(station, BEACH.hut.back), index);
    if (index % BEACH.tower.every === BEACH.tower.offset && onSand(...spot(BEACH.tower.back))) pushTower(buffers, frameAt(station, BEACH.tower.back));
  });
  const mesh = detailMesh(buffers, new THREE.MeshStandardMaterial({ vertexColors: true, roughness: BEACH.roughness }));
  mesh.castShadow = true;
  return mesh;
}
