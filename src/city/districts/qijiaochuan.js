import * as THREE from "three";
import { hash, openRing } from "../planMath.js";
import { pushTownhouse, pushFarmhouse } from "./chishang_farm.js";
import { pushBarn } from "./chishang_shed.js";
import { LOT_REACH, QJC_LOTS } from "./qijiaochuan_lots.js";
import { pushHallDress } from "./qijiaochuan_hall.js";
import { pushFrontAwning, pushHouseDress, pushHouseYard, pushTinCap } from "./qijiaochuan_home.js";
import { REACH_HOUSES } from "../qijiaochuanLook.js";
import { hinted } from "../houseKitParts.js";
import { HOUSE_KIT } from "../houseKitConfig.js";

const RISE = Object.freeze({ farmhouse: 1.5, tin: 1.0, factory: 1.5, hall: 1.9 });
const NO_WINDOWS = Object.freeze({ windows: false, windowWide: Object.freeze([0.01, 0.01]), windowTall: Object.freeze([0.01, 0.01]) });
const NO_DETAIL = Object.freeze({ balcony: 0, cage: 0, juliet: 0, shutter: 0, awning: 0, laundry: 0, tank: false });
const HOME_DETAIL = Object.freeze({ balcony: 0.3, cage: 0.6, cageBays: 0.45, juliet: 0, shutter: 0, cooler: 0.55, awning: 0, laundry: 0.3, tank: false, hood: 0.45 });
const ALL = Object.freeze({ all: true });
const gable = (rise) => Object.freeze({ gable: true, inset: 0.5, rise });
const tin = (roofColor, roofTint, tones) => Object.freeze({ roofColor, roofTint, tones: Object.freeze(tones) });

const TIN = Object.freeze({
  tinBlue: tin(0x3f6f9e, 0x5f86ac, [0xe8edf1, 0xdfe6ec, 0xd9e2ea]),
  tinRust: tin(0x8e4a35, 0xa0583f, [0xd8d0bf, 0xc9bfae, 0xd2c4b0]),
  tinGreyGreen: tin(0x6f8780, 0x8aa098, [0xd2dbd6, 0xc3ccc6, 0xdfe4e0]),
  tinLightGreen: tin(0x93b09a, 0xa9c4ae, [0xdde6dc, 0xe8ece4]),
  tinWhite: tin(0xc8cbc8, 0xd6d8d6, [0xf0f0ec, 0xe4e6e4, 0xdadcd8]),
  tinDark: tin(0x4e5a58, 0x66726f, [0xb9bfc2, 0xaeb4b6, 0xc4c8c6]),
  hut: tin(0x6f8780, 0x8aa098, [0xc3ccc6, 0xb9bfc2, 0xd8d0bf, 0xa9b0ae]),
  factoryGrey: tin(0xa7abad, 0xb7bbbd, [0xe4e6e4, 0xd6dadb, 0xeceae2]),
  factoryCream: tin(0xd4cdb8, 0xe0d9c6, [0xece6d6, 0xe2dccb]),
  factoryWhite: tin(0xdcdedb, 0xe6e8e6, [0xf0f0ec, 0xe6e8e4]),
});

const homeLook = Object.freeze({
  match: ALL,
  roofKit: false,
  signs: false,
  shopFront: false,
  levels: Object.freeze([2, 3]),
  wallTextures: Object.freeze(["rectangular_facade_tiles", "white_stucco_02", "beige_wall_001", "pebble_embedded_concrete", "tw_small_tile"]),
  tones: Object.freeze([0xf2efe6, 0xe8e2d4, 0xd9d6cf, 0xe6d6c2, 0xd8cfc6, 0xcfd4d2]),
  windowWide: Object.freeze([0.42, 0.62]),
  windowTall: Object.freeze([0.42, 0.52]),
  roofColor: 0x9b9a93,
  pitchedRoof: null,
  detail: HOME_DETAIL,
});
const farmLook = Object.freeze({ ...homeLook, levels: Object.freeze([1, 2]), pitchedRoof: gable(RISE.farmhouse) });
const tileLook = Object.freeze({ ...homeLook, wallTextures: REACH_HOUSES.walls, tones: REACH_HOUSES.tones, detail: Object.freeze({ ...HOME_DETAIL, ...REACH_HOUSES.detail }) });
const FARM_ROOFS = Object.freeze({
  farmRed: Object.freeze({ roofColor: 0xa2432f, roofTexture: "clay_roof_tiles_02", roofTint: 0xb0623c }),
  farmDark: Object.freeze({ roofColor: 0x5b4a44, roofTexture: "grey_roof_01", roofTint: 0x6f625c }),
});
const shedLook = Object.freeze({
  ...NO_WINDOWS,
  match: ALL,
  roofKit: false,
  signs: false,
  levels: Object.freeze([1, 1]),
  wallTextures: Object.freeze(["corrugated_iron"]),
  pitchedRoof: gable(RISE.tin),
  detail: NO_DETAIL,
});
const factoryLook = Object.freeze({ ...shedLook, levels: Object.freeze([2, 2]), pitchedRoof: gable(RISE.factory) });
const hallLook = Object.freeze({
  ...NO_WINDOWS,
  match: ALL,
  roofKit: false,
  signs: false,
  levels: Object.freeze([2, 2]),
  wallTextures: Object.freeze(["granite_tile_04"]),
  tones: Object.freeze([0x9a9da0]),
  roofColor: 0x5f6262,
  roofTexture: "grey_roof_01",
  roofTint: 0x7a7c7c,
  pitchedRoof: gable(RISE.hall),
  detail: NO_DETAIL,
});

function lotKindOf(source) {
  const ring = openRing(source.ring);
  const xs = ring.map(([x]) => x);
  const zs = ring.map(([, z]) => z);
  const centre = [(Math.min(...xs) + Math.max(...xs)) / 2, (Math.min(...zs) + Math.max(...zs)) / 2];
  return QJC_LOTS.find(({ at }) => Math.hypot(at[0] - centre[0], at[1] - centre[1]) <= LOT_REACH)?.kind ?? "house";
}
const isKind = (kind) => (source) => lotKindOf(source) === kind;

const HANDLER = new Map();
function define(look, handler) {
  const district = Object.freeze(look);
  HANDLER.set(district, handler);
  return district;
}
function home(buffers, building) {
  pushTownhouse(buffers, building, { arcade: false, board: false, windows: false });
  hinted(buffers, HOUSE_KIT.shed.wallTile, () => pushFrontAwning(buffers, building));
  pushHouseDress(buffers, building);
  pushHouseYard(buffers, building);
}
function tileHome(buffers, building) {
  home(buffers, building);
  hinted(buffers, HOUSE_KIT.shed.wallTile, () => pushTinCap(buffers, building));
}
const facadeIs = (facade) => (source) => source.facade === facade;
const shedPick = (kinds) => (source) => source.facade === REACH_HOUSES.bigLook && kinds[Math.floor(hash(source.order ?? 0, REACH_HOUSES.salt) * kinds.length)];
function farm(buffers, building, look) {
  pushFarmhouse(buffers, building, look, { windows: false });
  pushHouseDress(buffers, building);
  pushHouseYard(buffers, building);
}
function shed(buffers, building, look) {
  pushBarn(buffers, building, look);
  pushHouseYard(buffers, building);
}
const shedKinds = ["tinBlue", "tinRust", "tinGreyGreen", "tinLightGreen", "tinWhite", "tinDark", "hut"];
const factoryKinds = ["factoryGrey", "factoryCream", "factoryWhite"];

const DISTRICTS = Object.freeze([
  define({ ...hallLook, id: "hall", only: isKind("hall") }, pushHallDress),
  ...shedKinds.map((kind) => define({ ...shedLook, ...TIN[kind], id: kind, only: isKind(kind) }, shed)),
  ...factoryKinds.map((kind) => define({ ...factoryLook, ...TIN[kind], id: kind, only: isKind(kind) }, pushBarn)),
  ...Object.keys(FARM_ROOFS).map((kind) => define({ ...farmLook, ...FARM_ROOFS[kind], id: kind, only: isKind(kind) }, farm)),
  ...REACH_HOUSES.bigKinds.map((kind) => define({ ...factoryLook, ...TIN[kind], id: `reach-${kind}`, only: (source) => shedPick(REACH_HOUSES.bigKinds)(source) === kind }, pushBarn)),
  define({ ...tileLook, id: "reach-tile", only: facadeIs(REACH_HOUSES.look) }, tileHome),
  define({ ...homeLook, id: "house" }, home),
]);

const LOOKS = new Map(DISTRICTS.map((district) => [district, Object.freeze({ rise: district.pitchedRoof?.rise ?? 0, color: new THREE.Color(district.roofColor) })]));

function pushExtras(buffers, building) {
  const handler = HANDLER.get(building.district);
  if (!handler) return false;
  handler(buffers, building, LOOKS.get(building.district));
  return true;
}

export default Object.freeze({ districts: DISTRICTS, pushExtras });
