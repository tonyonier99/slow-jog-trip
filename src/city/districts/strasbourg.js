import { hash } from "../planMath.js";
import { pushColombage } from "./strasbourg_colombage.js";
import { STONE_KITS } from "./strasbourg_kits.js";
import { pushStone } from "./strasbourg_stone.js";
import { STREETS, inCathedralQuarter, inGrandeIle, inNeustadt, inPetiteFrance, isHouse, isKammerzell, isOrdinary, narrowFront, rollOf } from "./strasbourg_zones.js";

const SHARE = Object.freeze({ cathedralTimber: 0.3, gableFront: 0.55, quaiTimber: 0.45, laneTimber: 0.4, faubourgTimber: 0.12, mansard: 0.45, sandstoneTones: 2, neustadtBlocks: 0.5 });
const ALL = Object.freeze({ all: true });
const near = (streets, within) => Object.freeze({ streets, within });
const district = (id, match, only, look) => Object.freeze({ id, match, only, signs: false, roofKit: false, ...look });

const PLASTER = Object.freeze([0xfbf8f0, 0xf6cf6a, 0xf7aaa0, 0xbfdca2, 0xb2d3e8, 0xf8e07a, 0xf7b585, 0xfbf3dc, 0xe9a6c0, 0xcfe6b8]);
const RENDER = Object.freeze([0xf4e6c8, 0xf0d09a, 0xe8c8b4, 0xe6b8a2, 0xeee0c2, 0xdcd4c2, 0xf2cc92, 0xe2d6c4]);
const QUAI_RENDER = Object.freeze([0xf6d48a, 0xf0b2a0, 0xd2e2bc, 0xc8dce8, 0xf6ead0, 0xf0b088, 0xf2d2a2]);
const GRES = Object.freeze([0xffe4d8, 0xffd6c6, 0xf6e4c2, 0xf2d29a, 0xefcbb6, 0xebdcc6, 0xf4d8ae]);
const NEUSTADT = Object.freeze([0xfff4e4, 0xf6ead6, 0xeadcc2, 0xffe0d0, 0xdcd2bf, 0xe8d6b8]);
const toneIndex = (tones, index) => Math.floor(hash(index, 2) * tones.length);

const TIMBER_LOOK = Object.freeze({
  calm: true,
  kit: "colombage",
  levels: Object.freeze([3, 4]),
  keepLevelsUpTo: 4,
  wallTextures: Object.freeze(["white_stucco_02"]),
  tones: PLASTER,
  windowWide: Object.freeze([0.3, 0.38]),
  windowTall: Object.freeze([0.4, 0.46]),
  pitchedRoof: Object.freeze({ gable: true, inset: 1, rise: 6.5 }),
  roofColor: 0xa04a30,
  windows: false,
  detail: Object.freeze({ balcony: 0, cage: 0, juliet: 0, shutter: 0, cooler: 0, awning: 0.15, laundry: 0 }),
});
const OWN_GABLE = Object.freeze({ ...TIMBER_LOOK, pitchedRoof: null, ownGable: true });

const RENDER_LOOK = Object.freeze({
  levels: Object.freeze([3, 5]),
  keepLevelsUpTo: 6,
  wallTextures: Object.freeze(["white_stucco_02", "beige_wall_001"]),
  windowWide: Object.freeze([0.34, 0.42]),
  windowTall: Object.freeze([0.5, 0.58]),
  pitchedRoof: Object.freeze({ inset: 0.62, rise: 5.4 }),
  roofColor: 0x9a4a34,
});

const GRES_LOOK = Object.freeze({
  calm: true,
  levels: Object.freeze([4, 5]),
  keepLevelsUpTo: 6,
  wallTextures: Object.freeze(["red_sandstone_wall", "white_stucco_02"]),
  wallFor: (building, index) => (toneIndex(GRES, index) < SHARE.sandstoneTones ? "red_sandstone_wall" : "white_stucco_02"),
  tones: GRES,
  windowWide: Object.freeze([0.36, 0.44]),
  windowTall: Object.freeze([0.56, 0.64]),
  detail: Object.freeze({ balcony: 0, cage: 0, juliet: 0.45, shutter: 0.45, cooler: 0, awning: 0, laundry: 0 }),
});
const MANSARD = Object.freeze({ ...GRES_LOOK, shopFront: true, kit: "gres", pitchedRoof: Object.freeze({ inset: 0.26, rise: 3.6 }), roofColor: 0x55504e, roofTexture: "grey_roof_tiles", roofTint: 0x8a8f99 });
const STEEP = Object.freeze({ ...GRES_LOOK, shopFront: true, kit: "gresSteep", pitchedRoof: Object.freeze({ inset: 0.6, rise: 5.8 }), roofColor: 0x9a4a34 });
const isMansard = (source) => rollOf(source) < SHARE.mansard;
const gresZone = (source) => isOrdinary(source) && inCathedralQuarter(source);

const kammerzell = district("kammerzell", ALL, isKammerzell, { ...OWN_GABLE, levels: Object.freeze([5, 5]), keepLevelsUpTo: 0 });
const pfGable = district("petiteFrance", ALL, (source) => isHouse(source) && inPetiteFrance(source) && narrowFront(source) && rollOf(source) < SHARE.gableFront, OWN_GABLE);
const pfEave = district("petiteFrance", ALL, (source) => isOrdinary(source) && inPetiteFrance(source), TIMBER_LOOK);
const cathedralTimber = district("cathedralTimber", ALL, (source) => isHouse(source) && inCathedralQuarter(source) && rollOf(source) < SHARE.cathedralTimber, TIMBER_LOOK);
const gresMansardZone = district("gres", ALL, (source) => gresZone(source) && isMansard(source), MANSARD);
const gresSteepZone = district("gres", ALL, gresZone, STEEP);
const quaiTimber = district("quai", near(STREETS.quai, 35), (source) => isHouse(source) && rollOf(source) < SHARE.quaiTimber, TIMBER_LOOK);
const quaiRender = district("quai", near(STREETS.quai, 35), isOrdinary, {
  ...RENDER_LOOK,
  kit: "quai",
  tones: QUAI_RENDER,
  detail: Object.freeze({ balcony: 0, cage: 0, juliet: 0.2, shutter: 0.85, cooler: 0, awning: 0.1, laundry: 0 }),
});
const gresMansard = district("gres", near(STREETS.grandeRue, 25), (source) => isOrdinary(source) && isMansard(source), MANSARD);
const gresSteep = district("gres", near(STREETS.grandeRue, 25), isOrdinary, STEEP);
const neustadt = district("neustadt", ALL, (source) => isOrdinary(source) && inNeustadt(source), {
  kit: "neustadt",
  signs: true,
  levels: Object.freeze([4, 5]),
  keepLevelsUpTo: 6,
  wallTextures: Object.freeze(["large_sandstone_blocks", "beige_wall_001"]),
  wallFor: (building, index) => (hash(index, 361) < SHARE.neustadtBlocks ? "large_sandstone_blocks" : "beige_wall_001"),
  tones: NEUSTADT,
  windowWide: Object.freeze([0.38, 0.46]),
  windowTall: Object.freeze([0.56, 0.66]),
  pitchedRoof: Object.freeze({ inset: 0.5, rise: 4.6 }),
  roofColor: 0x4c4f56,
  roofTexture: "grey_roof_tiles",
  roofTint: 0x8a8f99,
  detail: Object.freeze({ balcony: 0, cage: 0, juliet: 0.3, shutter: 0.2, cooler: 0, awning: 0.2, laundry: 0 }),
});
const laneTimber = district("laneTimber", ALL, (source) => isHouse(source) && rollOf(source) < (inGrandeIle(source) ? SHARE.laneTimber : SHARE.faubourgTimber), TIMBER_LOOK);
const faubourg = district("faubourg", ALL, isOrdinary, {
  ...RENDER_LOOK,
  kit: "render",
  tones: RENDER,
  detail: Object.freeze({ balcony: 0, cage: 0, juliet: 0.3, shutter: 0.75, cooler: 0, awning: 0.25, laundry: 0 }),
});

const DISTRICTS = Object.freeze([kammerzell, pfGable, pfEave, cathedralTimber, gresMansardZone, gresSteepZone, quaiTimber, quaiRender, gresMansard, gresSteep, neustadt, laneTimber, faubourg]);
const OURS = new Set(DISTRICTS);

function pushExtras(buffers, building) {
  if (!OURS.has(building.district)) return false;
  if (building.district.kit === "colombage") pushColombage(buffers, building);
  else pushStone(buffers, building, STONE_KITS[building.district.kit]);
  return true;
}

export default Object.freeze({ districts: DISTRICTS, pushExtras });
