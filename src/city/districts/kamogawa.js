import { hash, openRing, ringArea } from "../planMath.js";
import { machiyaFronts, pushMachiyaFront } from "./kamogawa_machiya.js";
import { pushAvenue, pushTownHouse } from "./kamogawa_street.js";
import { isRiverside, pushYuka } from "./kamogawa_yuka.js";
import { ZONES, inZone } from "./kamogawa_zones.js";

const RULES = Object.freeze({
  sacredUses: Object.freeze(["temple", "shrine", "place_of_worship", "religious", "church", "roof", "gatehouse"]),
  sacredName: /寺|神社|院/,
  houseUses: Object.freeze(["yes", "house", "detached", "residential", "terrace"]),
  machiyaMaxArea: 700,
  houseMaxArea: 120,
  houseMaxLevels: 3,
  houseShare: 0.62,
  pontochoTallShare: 0.3,
  keepTagged: 10,
});

const LANES = Object.freeze(["宮川町通", "西石垣通", "石塀小路", "ねねの小径"]);
const AVENUES = Object.freeze(["四条通", "河原町通", "御池通", "三条通", "東大路通", "川端通", "寺町通", "新京極通", "三条名店街", "三条通三条小橋"]);

const areaOf = (source) => ringArea(openRing(source.ring));
const isOrdinary = (source) => !RULES.sacredUses.includes(source.use) && !RULES.sacredName.test(source.name ?? "");
const rollOf = ([[x, z]]) => hash(Math.round(x * 10) + Math.round(z * 7) * 3, 409);
const isMachiyaLot = (source) => isOrdinary(source) && areaOf(source) <= RULES.machiyaMaxArea;
const inPontocho = (source) => isMachiyaLot(source) && inZone(source, ZONES.pontocho);
const NO_CLUTTER = Object.freeze({ balcony: 0, cage: 0, juliet: 0, shutter: 0, cooler: 0, awning: 0, laundry: 0, tank: false });
const EVERYWHERE = Object.freeze({ all: true });

const MACHIYA_LOOK = Object.freeze({
  match: EVERYWHERE,
  levels: Object.freeze([2, 2]),
  keepLevelsUpTo: 3,
  windowWide: Object.freeze([0.3, 0.42]),
  windowTall: Object.freeze([0.3, 0.38]),
  pitchedRoof: Object.freeze({ gable: true, inset: 0, rise: 1.6 }),
  roofColor: 0x3e4246,
  signs: false,
  calm: true,
  roofKit: false,
  windows: false,
  detail: NO_CLUTTER,
});

const PONTOCHO_LOOK = Object.freeze({
  ...MACHIYA_LOOK,
  id: "pontocho",
  wallTextures: Object.freeze(["dark_wooden_planks", "white_stucco_02"]),
  tones: Object.freeze([0x8a6a52, 0x6e5442, 0xd9cdb4, 0xc8b89a, 0x9b5a44]),
});

const pontochoTall = Object.freeze({ ...PONTOCHO_LOOK, only: (source) => inPontocho(source) && rollOf(source.ring) < RULES.pontochoTallShare, levels: Object.freeze([3, 3]) });
const pontocho = Object.freeze({ ...PONTOCHO_LOOK, only: inPontocho });

const GION_LOOK = Object.freeze({
  ...MACHIYA_LOOK,
  id: "gion",
  wallTextures: Object.freeze(["dark_wooden_planks", "white_stucco_02", "beige_wall_001"]),
  tones: Object.freeze([0x7a5a46, 0x8e3b2c, 0xa04a35, 0xd8cbb0, 0xc9b693, 0x6a503e]),
});

const gion = Object.freeze({ ...GION_LOOK, only: (source) => isMachiyaLot(source) && inZone(source, ZONES.gionNorth, ZONES.gionSouth) });
const gionLanes = Object.freeze({ ...GION_LOOK, match: Object.freeze({ streets: LANES, within: 13 }), only: isMachiyaLot });
const MACHIYA_DISTRICTS = Object.freeze([pontochoTall, pontocho, gion, gionLanes]);
const RIVER_DISTRICTS = Object.freeze([pontochoTall, pontocho]);

const avenue = Object.freeze({
  id: "avenue",
  match: Object.freeze({ streets: AVENUES, within: 20 }),
  only: isOrdinary,
  levels: Object.freeze([5, 8]),
  keepLevelsUpTo: RULES.keepTagged,
  shopFront: true,
  wallTextures: Object.freeze(["concrete_tile_facade", "brushed_concrete", "beige_wall_001", "exterior_wall_cladding"]),
  tones: Object.freeze([0xd8d0c0, 0xc9bfae, 0xb5ab9b, 0xa69885, 0x8f8578, 0xcfc8bc, 0x9e8c76]),
  windowWide: Object.freeze([0.5, 0.78]),
  windowTall: Object.freeze([0.48, 0.6]),
  pitchedRoof: null,
  detail: Object.freeze({ balcony: 0.08, cage: 0, juliet: 0, shutter: 0, cooler: 0.2, awning: 0, laundry: 0 }),
});

const townHouse = Object.freeze({
  id: "townHouse",
  match: Object.freeze({ all: true }),
  only: (source) => isOrdinary(source) && RULES.houseUses.includes(source.use) && areaOf(source) < RULES.houseMaxArea && (source.levels ?? 0) <= RULES.houseMaxLevels && rollOf(source.ring) < RULES.houseShare,
  levels: Object.freeze([2, 3]),
  keepLevelsUpTo: RULES.houseMaxLevels,
  wallTextures: Object.freeze(["white_stucco_02", "beige_wall_001", "exterior_wall_cladding", "dark_wooden_planks"]),
  tones: Object.freeze([0xddd4c2, 0xcbbfa8, 0xb8ad9a, 0x9a8b78, 0x7d6a58, 0xa9a39a]),
  windowWide: Object.freeze([0.36, 0.55]),
  windowTall: Object.freeze([0.38, 0.5]),
  pitchedRoof: Object.freeze({ gable: true, inset: 0, rise: 1.5 }),
  roofColor: 0x45494d,
  shopFront: false,
  detail: Object.freeze({ balcony: 0.2, cage: 0, juliet: 0, shutter: 0, cooler: 0.4, awning: 0, laundry: 0.35 }),
});

const apartment = Object.freeze({
  id: "apartment",
  match: Object.freeze({ all: true }),
  only: isOrdinary,
  levels: Object.freeze([3, 5]),
  keepLevelsUpTo: RULES.keepTagged,
  wallTextures: Object.freeze(["concrete_tile_facade", "brushed_concrete", "exterior_wall_cladding", "beige_wall_001"]),
  tones: Object.freeze([0xd6cebf, 0xc4baa8, 0xb0a796, 0x9d9488, 0xa89582, 0xbdb8b0]),
  windowWide: Object.freeze([0.42, 0.7]),
  windowTall: Object.freeze([0.42, 0.56]),
  pitchedRoof: null,
  detail: Object.freeze({ balcony: 0.35, cage: 0, juliet: 0, shutter: 0, cooler: 0.45, awning: 0.15, laundry: 0.35 }),
});

function pushMachiyaRow(buffers, building) {
  const riverside = RIVER_DISTRICTS.includes(building.district) ? building.edges.filter(isRiverside).sort((x, y) => y.length - x.length).slice(0, 1) : [];
  const { fronts, lot } = machiyaFronts(building, riverside);
  const built = riverside.length > 0 ? fronts.slice(0, 1) : fronts;
  building.edges.forEach((edge, edgeIndex) => {
    if (built.includes(edge)) pushMachiyaFront(buffers, building, edge, edgeIndex, lot);
    if (riverside.includes(edge)) pushYuka(buffers, building, edge, edgeIndex);
  });
}

function pushExtras(buffers, building) {
  if (MACHIYA_DISTRICTS.includes(building.district)) {
    pushMachiyaRow(buffers, building);
    return true;
  }
  switch (building.district) {
    case avenue:
      pushAvenue(buffers, building);
      return false;
    case townHouse:
      pushTownHouse(buffers, building);
      return false;
    default:
      return false;
  }
}

export default Object.freeze({ districts: Object.freeze([...MACHIYA_DISTRICTS, avenue, townHouse, apartment]), pushExtras });
