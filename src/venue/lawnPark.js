// 規則見 docs/技術規範.md 第 9 節第 199 條：把草坪與人言磚台組成場地（零件、綠籬、碰撞、樹冠）。
import { LAWN_PARK } from "../city/lawnParkConfig.js";
import { parkPieces, plazaBedPieces, potSolids, roseRing, seatLine } from "./lawnParkParts.js";
import { PARK, PLAZA_BEDS } from "./lawnParkSiteConfig.js";
import { DAIS_RISE } from "./renyanYardConfig.js";

const freeze = (items) => Object.freeze(items.map((item) => Object.freeze(item)));

function benchRing({ at: [x, z], yaw }) {
  const [half, deep] = [PARK.bench.size[0] / 2, PARK.bench.size[2] / 2];
  const [cos, sin] = [Math.cos(yaw), Math.sin(yaw)];
  return [[-half, -deep], [half, -deep], [half, deep], [-half, deep]].map(([a, b]) => [x + a * cos + b * sin, z - a * sin + b * cos]);
}

const parkSite = () => ({
  view: PARK.view,
  lawnParks: freeze([{ pieces: parkPieces }]),
  hedges: freeze([...PARK.rose.rows, ...PARK.bushes]),
  edgeStops: freeze(PARK.seats.map(seatLine)),
  solids: freeze([roseRing(), ...PARK.benches.map(benchRing)]),
  stops: freeze(PARK.bushes.flatMap(({ line }) => line)),
});

const plazaSite = () => ({
  view: PLAZA_BEDS.view,
  rise: DAIS_RISE,
  lawnParks: freeze([{ pieces: plazaBedPieces }]),
  hedges: freeze([...PLAZA_BEDS.shrubs, ...PLAZA_BEDS.pots.map(([x, z]) => ({ line: Object.freeze([Object.freeze([x - PLAZA_BEDS.pot.plant.reach, z]), Object.freeze([x + PLAZA_BEDS.pot.plant.reach, z])]), scale: PLAZA_BEDS.pot.plant.scale, lift: PLAZA_BEDS.pot.plant.lift, tint: 0x68753e }))]),
  solids: freeze([...PLAZA_BEDS.beds.map(({ ring }) => ring), ...potSolids()]),
  stops: freeze([PLAZA_BEDS.shrubs[2].line[0], PLAZA_BEDS.shrubs[2].line[1]]),
});

const crownSites = () => LAWN_PARK.crowns.map((crowns) => ({ view: LAWN_PARK.crownView, crowns, stops: freeze(crowns.map(({ at }) => at)) }));

export const lawnParkSites = () => freeze([parkSite(), plazaSite(), ...crownSites()]);
