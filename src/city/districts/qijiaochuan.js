import * as THREE from "three";
import { hash, openRing, ringArea, ringCenter } from "../planMath.js";
import { pushTownhouse, pushFarmhouse } from "./chishang_farm.js";
import { pushBarn } from "./chishang_shed.js";

const PLAN = Object.freeze({
  tallBarnMinArea: 170,
  townhouseShare: 0.55,
  redRoofShare: 0.35,
  seedScale: Object.freeze([7.3, 13.1]),
  salts: Object.freeze({ townhouse: 611, roof: 612 }),
  homes: Object.freeze(["residential", "house", "detached", "apartments"]),
});

const ROOFS = Object.freeze({ blue: 0x3f6f9e, red: 0x9b3f32 });
const TIN = Object.freeze({ blue: Object.freeze({ roofTint: 0x5f86ac }), red: Object.freeze({ roofTint: 0xa8584a }) });
const RISE = Object.freeze({ farmhouse: 1.5, barn: 1.0 });
const NO_WINDOWS = Object.freeze({ windows: false, windowWide: Object.freeze([0.01, 0.01]), windowTall: Object.freeze([0.01, 0.01]) });
const NO_DETAIL = Object.freeze({ balcony: 0, cage: 0, juliet: 0, shutter: 0, awning: 0, laundry: 0, tank: false });
const ALL = Object.freeze({ all: true });
const gable = (rise) => Object.freeze({ gable: true, inset: 0.5, rise });

const areaOf = (source) => ringArea(openRing(source.ring));
function roll(source, salt) {
  const [x, z] = ringCenter(openRing(source.ring));
  return hash(Math.abs(Math.round(x * PLAN.seedScale[0] + z * PLAN.seedScale[1])), salt);
}
const isShed = (source) => !source.name && !PLAN.homes.includes(source.use) && areaOf(source) >= PLAN.tallBarnMinArea;
const isTownhouse = (source) => roll(source, PLAN.salts.townhouse) < PLAN.townhouseShare;
const isRedRoof = (source) => roll(source, PLAN.salts.roof) < PLAN.redRoofShare;

const townLook = Object.freeze({
  match: ALL,
  roofKit: false,
  signs: false,
  shopFront: false,
  windows: false,
  levels: Object.freeze([2, 3]),
  wallTextures: Object.freeze(["white_stucco_02"]),
  tones: Object.freeze([0xffffff, 0xf7f3ea, 0xf3ead8, 0xe8ecee, 0xf4e8d4]),
  windowWide: Object.freeze([0.45, 0.65]),
  windowTall: Object.freeze([0.4, 0.5]),
  pitchedRoof: null,
  detail: NO_DETAIL,
});
const farmLook = Object.freeze({ ...townLook, levels: Object.freeze([1, 2]), pitchedRoof: gable(RISE.farmhouse) });
const shedLook = Object.freeze({
  ...NO_WINDOWS,
  match: ALL,
  roofKit: false,
  signs: false,
  levels: Object.freeze([1, 2]),
  wallTextures: Object.freeze(["corrugated_iron"]),
  tones: Object.freeze([0xffffff, 0xe6eef4, 0xdfe8ee, 0xf2ece0, 0xd2e0ec]),
  pitchedRoof: gable(RISE.barn),
  detail: NO_DETAIL,
});

const HANDLER = new Map();
function define(look, handler) {
  const district = Object.freeze(look);
  HANDLER.set(district, handler);
  return district;
}
const townhouse = (buffers, building) => pushTownhouse(buffers, building, { board: false });

const DISTRICTS = Object.freeze([
  define({ ...shedLook, id: "shed-red", only: (source) => isShed(source) && isRedRoof(source), roofColor: ROOFS.red, ...TIN.red }, pushBarn),
  define({ ...shedLook, id: "shed-blue", only: isShed, roofColor: ROOFS.blue, ...TIN.blue }, pushBarn),
  define({ ...townLook, id: "townhouse", only: isTownhouse }, townhouse),
  define({ ...farmLook, id: "farmhouse-red", only: isRedRoof, roofColor: ROOFS.red, ...TIN.red }, pushFarmhouse),
  define({ ...farmLook, id: "farmhouse-blue", roofColor: ROOFS.blue, ...TIN.blue }, pushFarmhouse),
]);

const LOOKS = new Map(DISTRICTS.map((district) => [district, Object.freeze({ rise: district.pitchedRoof?.rise ?? 0, color: new THREE.Color(district.roofColor ?? ROOFS.blue) })]));

function pushExtras(buffers, building) {
  const handler = HANDLER.get(building.district);
  if (!handler) return false;
  handler(buffers, building, LOOKS.get(building.district));
  return true;
}

export default Object.freeze({ districts: DISTRICTS, pushExtras });
