import * as THREE from "three";
import { hash, openRing, ringArea, ringCenter } from "../planMath.js";
import { pushTownhouse, pushFarmhouse } from "./chishang_farm.js";
import { pushBarn, pushMill } from "./chishang_shed.js";
import { pushShrine } from "./chishang_shrine.js";
import { pushGuesthouse } from "./chishang_lodge.js";
import { pushRentalShop } from "./chishang_shop.js";

const PLAN = Object.freeze({
  millMinArea: 600,
  tallBarnMinArea: 170,
  townhouseShare: 0.5,
  redRoofShare: 0.4,
  seedScale: Object.freeze([7.3, 13.1]),
  salts: Object.freeze({ townhouse: 601, roof: 602 }),
  names: Object.freeze({ shrine: /福德|土地|伯公|宮|廟|祠/, rental: /單車|自行車|腳踏車|租車/, lodging: /民宿|院|宿|旅|景/ }),
});

const ROOFS = Object.freeze({ blue: 0x3f6f9e, red: 0x9b3f32, shrine: 0xa2432f, lodge: 0x4b5157 });
const TIN = Object.freeze({ blue: Object.freeze({ roofTint: 0x5f86ac }), red: Object.freeze({ roofTint: 0xa8584a }) });
const TILED = Object.freeze({ shrine: Object.freeze({ roofTexture: "clay_roof_tiles_02", roofTint: 0xb0623c }), lodge: Object.freeze({ roofTexture: "grey_roof_01", roofTint: 0x8c9198 }) });
const RISE = Object.freeze({ farmhouse: 1.5, barn: 1.0, mill: 1.6, shrine: 1.1, lodge: 1.6 });
const NO_WINDOWS = Object.freeze({ windows: false, windowWide: Object.freeze([0.01, 0.01]), windowTall: Object.freeze([0.01, 0.01]) });
const NO_DETAIL = Object.freeze({ balcony: 0, cage: 0, juliet: 0, shutter: 0, awning: 0, laundry: 0, tank: false });

const areaOf = (source) => ringArea(openRing(source.ring));
const named = (source, pattern) => pattern.test(source.name ?? "");
function seedOf(source) {
  const [x, z] = ringCenter(openRing(source.ring));
  return Math.abs(Math.round(x * PLAN.seedScale[0] + z * PLAN.seedScale[1]));
}
const roll = (source, salt) => hash(seedOf(source), salt);
const isShrine = (source) => source.use === "place_of_worship" || named(source, PLAN.names.shrine);
const isRental = (source) => source.use === "bicycle_rental" || named(source, PLAN.names.rental);
const isLodging = (source) => named(source, PLAN.names.lodging) || ["guest_house", "hotel", "commercial", "retail"].includes(source.use);
const isShed = (source) => !source.name && !["residential", "house", "detached"].includes(source.use);
const isTownhouse = (source) => roll(source, PLAN.salts.townhouse) < PLAN.townhouseShare;
const isRedRoof = (source) => roll(source, PLAN.salts.roof) < PLAN.redRoofShare;

const ALL = Object.freeze({ all: true });
const gable = (rise) => Object.freeze({ gable: true, inset: 0.5, rise });

const townLook = Object.freeze({
  match: ALL,
  roofKit: false,
  signs: false,
  shopFront: false,
  windows: false,
  levels: Object.freeze([2, 3]),
  wallTextures: Object.freeze(["white_stucco_02"]),
  tones: Object.freeze([0xffffff, 0xf7f3ea, 0xfff0d0, 0xe8ecee, 0xf4e8d4]),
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
  levels: Object.freeze([1, 1]),
  wallTextures: Object.freeze(["corrugated_iron"]),
  tones: Object.freeze([0xffffff, 0xe6eef4, 0xdfe8ee, 0xf2ece0, 0xd2e0ec, 0xebb4a0]),
  pitchedRoof: gable(RISE.barn),
  detail: NO_DETAIL,
});

const HANDLER = new Map();
function define(look, handler) {
  const district = Object.freeze(look);
  HANDLER.set(district, handler);
  return district;
}

const DISTRICTS = Object.freeze([
  define({
    ...shedLook, id: "shrine", only: isShrine, wallTextures: Object.freeze(["white_stucco_02"]), tones: Object.freeze([0xfff2e8, 0xf8e8dc]),
    pitchedRoof: gable(RISE.shrine), roofColor: ROOFS.shrine, ...TILED.shrine,
  }, pushShrine),
  define({ ...townLook, id: "rental", only: isRental, levels: Object.freeze([2, 2]), shopFront: true }, pushRentalShop),
  define({
    ...townLook, id: "lodging", only: isLodging, levels: Object.freeze([2, 2]), tones: Object.freeze([0xfbf6ec, 0xf3ead8, 0xe9e2d4]),
    pitchedRoof: gable(RISE.lodge), roofColor: ROOFS.lodge, ...TILED.lodge,
  }, pushGuesthouse),
  define({ ...shedLook, id: "mill", only: (source) => !source.name && areaOf(source) >= PLAN.millMinArea, levels: Object.freeze([2, 2]), pitchedRoof: gable(RISE.mill), roofColor: ROOFS.blue, ...TIN.blue }, pushMill),
  define({ ...shedLook, id: "warehouse", only: (source) => isShed(source) && areaOf(source) >= PLAN.tallBarnMinArea, levels: Object.freeze([2, 2]), roofColor: ROOFS.blue, ...TIN.blue }, pushBarn),
  define({ ...shedLook, id: "shed-red", only: (source) => isShed(source) && isRedRoof(source), roofColor: ROOFS.red, ...TIN.red }, pushBarn),
  define({ ...shedLook, id: "shed-blue", only: isShed, roofColor: ROOFS.blue, ...TIN.blue }, pushBarn),
  define({ ...townLook, id: "townhouse", only: isTownhouse }, pushTownhouse),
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
