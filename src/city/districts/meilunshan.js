// 規則見 docs/技術規範.md 第 9 節第 75、78、81、87、92、126 條：新興路南側照街景是鐵皮廠房與低矮民宅（沿用七腳川溪、池上的鐵皮屋與街屋零件），沿線看得到的幾棟逐棟指定（SOUTH.picks），其他房子照原本。
import * as THREE from "three";
import { hash, insideRing, openRing } from "../planMath.js";
import { pushTownhouse } from "./chishang_farm.js";
import { pushBarn } from "./chishang_shed.js";
import { pushFrontAwning, pushHouseDress, pushHouseYard } from "./qijiaochuan_home.js";
import { hinted } from "../houseKitParts.js";
import { HOUSE_KIT } from "../houseKitConfig.js";
import { COTTAGE_WINDOWS as WIN, XINXING_SOUTH as SOUTH } from "../meilunshanLook.js";
import { frameOf, pushBox } from "../detailBuffers.js";
import { SHRINE_ANNEX as ANNEX } from "../meilunshanShrine.js";
import { QUALITY } from "../../quality.js";

const NO_WINDOWS = Object.freeze({ windows: false, windowWide: Object.freeze([0.01, 0.01]), windowTall: Object.freeze([0.01, 0.01]) });
const NO_DETAIL = Object.freeze({ balcony: 0, cage: 0, juliet: 0, shutter: 0, awning: 0, laundry: 0, tank: false });
const gable = (rise) => Object.freeze({ gable: true, inset: 0.5, rise });

function centreOf(source) {
  const ring = openRing(source.ring);
  const xs = ring.map(([x]) => x);
  const zs = ring.map(([, z]) => z);
  return [(Math.min(...xs) + Math.max(...xs)) / 2, (Math.min(...zs) + Math.max(...zs)) / 2];
}

const inSouth = (source) => insideRing(...centreOf(source), SOUTH.ring);
const keyOf = (source) => Math.round(centreOf(source).reduce((sum, value, axis) => sum + value * SOUTH.keyScale[axis], 0));
const isShed = (source) => hash(keyOf(source), SOUTH.salt) < SOUTH.shedShare;

const HANDLER = new Map();
function define(look, handler) {
  const district = Object.freeze(look);
  HANDLER.set(district, handler);
  return district;
}

// SOUTH.yard：見 docs/技術規範.md 第 9 節第 161 條。
function pushYardItems(buffers, building) {
  if (SOUTH.yard.items) pushHouseYard(buffers, building);
}

function home(buffers, building) {
  pushTownhouse(buffers, building, { arcade: false, board: false, windows: false, ...SOUTH.yard.townhouse });
  hinted(buffers, HOUSE_KIT.shed.wallTile, () => pushFrontAwning(buffers, building));
  pushHouseDress(buffers, building, SOUTH.yard.dress);
  pushYardItems(buffers, building);
}

const WIN_FRAME = new THREE.Color(WIN.frame);
const WIN_LOUVER = new THREE.Color(WIN.louver);

function pushCottageWindow(buffers, frame, middle, size = WIN) {
  const { bar, proud, pane } = WIN;
  const { width, sill, height } = size;
  const [left, right, top] = [middle - width / 2, middle + width / 2, sill + height];
  pushBox(buffers, frame, [left, right], [sill, top], [0, pane], WIN_LOUVER);
  [[left, left + bar], [right - bar, right], [middle - bar / 2, middle + bar / 2]].forEach((span) => pushBox(buffers, frame, span, [sill, top], [0, proud], WIN_FRAME));
  [[sill, sill + bar], [top - bar, top]].forEach((rise) => pushBox(buffers, frame, [left, right], rise, [0, proud], WIN_FRAME));
}

// WIN.bank：夠長的牆面改放一排相連的大窗（照 E1 臨路那面四扇百葉鋁窗連成一排）；見 docs/技術規範.md 第 9 節第 140 條。
function pushWindowBank(buffers, frame, edge, bank) {
  const start = edge.length * bank.at - ((bank.count - 1) * bank.pitch) / 2;
  for (let index = 0; index < bank.count; index += 1) pushCottageWindow(buffers, frame, start + index * bank.pitch, bank);
}

function pushCottageWindows(buffers, building, win = WIN) {
  building.edges.filter((edge) => edge.length >= win.minEdge).forEach((edge) => {
    const frame = frameOf(edge);
    if (win.bank && edge.length >= win.bank.minEdge) return pushWindowBank(buffers, frame, edge, win.bank);
    const count = Math.max(1, Math.floor(edge.length / win.bay));
    for (let index = 0; index < count; index += 1) pushCottageWindow(buffers, frame, ((index + 0.5) * edge.length) / count, win);
  });
}

// 附屬建物的窗比照 C28 民宅的實體鋁窗（推測）：見 docs/技術規範.md 第 9 節第 161 條。
function annex(buffers, building) {
  pushCottageWindows(buffers, building, ANNEX.cottage);
}

function cottage(buffers, building) {
  pushHouseDress(buffers, building, SOUTH.yard.dress);
  pushCottageWindows(buffers, building);
}

function shed(buffers, building, look) {
  pushBarn(buffers, building, look);
  pushYardItems(buffers, building);
}

const shedLook = (tin, index) => ({ ...NO_WINDOWS, match: Object.freeze({ all: true }), roofKit: false, signs: false, levels: SOUTH.shedLevels, wallTextures: SOUTH.shedWalls, pitchedRoof: gable(SOUTH.shedRise), detail: NO_DETAIL, roofColor: tin.roof, roofTint: tin.tint, tones: tin.tones, id: `shed-${index}`, only: (source) => inSouth(source) && isShed(source) && Math.floor(hash(keyOf(source), SOUTH.salt + 1) * SOUTH.tins.length) === index });

const homeLook = Object.freeze({ match: Object.freeze({ all: true }), roofKit: false, signs: false, shopFront: false, levels: SOUTH.homeLevels, wallTextures: SOUTH.homeWalls, tones: SOUTH.homeTones, windowWide: SOUTH.windowWide, windowTall: SOUTH.windowTall, roofColor: SOUTH.homeRoof, pitchedRoof: null, detail: SOUTH.homeDetail, id: "home", only: inSouth });

const nearAny = (spots) => (source) => spots.some(([x, z]) => Math.hypot(centreOf(source)[0] - x, centreOf(source)[1] - z) < ANNEX.match);
const annexWindows = ANNEX.cottage ? NO_WINDOWS : Object.freeze({ windowWide: ANNEX.windowWide, windowTall: ANNEX.windowTall });
const annexLook = (spots, levels, roofColor, pitchedRoof, id) => Object.freeze({ match: Object.freeze({ all: true }), roofKit: false, signs: false, shopFront: false, levels, wallTextures: ANNEX.walls, tones: ANNEX.tones, ...annexWindows, roofColor, pitchedRoof, detail: Object.freeze({ ...NO_DETAIL, ...ANNEX.detail }), canopies: ANNEX.canopies, id, only: nearAny(spots) });
const annexOf = (look) => (ANNEX.cottage ? define(look, annex) : look);
const ANNEXES = Object.freeze([annexOf(annexLook(ANNEX.halls, ANNEX.hallLevels, ANNEX.roofColor, Object.freeze({ inset: 0.5, rise: ANNEX.roofRise }), "shrine-hall")), annexOf(annexLook(ANNEX.porch, ANNEX.porchLevels, ANNEX.porchRoof, null, "shrine-porch"))]);

const nearLow = (source) => SOUTH.lowHomes.some(([x, z]) => Math.hypot(centreOf(source)[0] - x, centreOf(source)[1] - z) < SOUTH.lowMatch);
const lowHomeLook = Object.freeze({ ...homeLook, levels: Object.freeze([1, 1]), pitchedRoof: gable(SOUTH.lowRise), id: "low-home", only: nearLow });

const nearPick = (pick) => (source) => Math.hypot(centreOf(source)[0] - pick.at[0], centreOf(source)[1] - pick.at[1]) < SOUTH.pickMatch;
const shedPick = (pick, id) => ({ ...shedLook(pick.tin, 0), pitchedRoof: gable(pick.look.rise ?? SOUTH.shedRise), id, only: nearPick(pick) });
const homePick = (pick, id) => Object.freeze({ ...homeLook, ...pick.look, id, only: nearPick(pick) });
const plainPick = (pick, id) => Object.freeze({ ...homePick(pick, id), detail: NO_DETAIL });
const picked = (pick, id) => {
  if (pick.kind === "shed") return define(shedPick(pick, id), shed);
  if (pick.kind === "plain") return plainPick(pick, id);
  if (pick.kind === "cottage") return define(homePick(pick, id), cottage);
  return define(homePick(pick, id), home);
};
const PICKED = Object.freeze((SOUTH.picks ?? []).map((pick, index) => picked(pick, `pick-${index}`)));

const DISTRICTS = Object.freeze([...PICKED, ...ANNEXES, lowHomeLook, ...SOUTH.tins.map((tin, index) => define(shedLook(tin, index), shed)), define(homeLook, home)]);

const LOOKS = new Map(DISTRICTS.map((district) => [district, Object.freeze({ rise: district.pitchedRoof?.rise ?? 0, color: new THREE.Color(district.roofColor), wallRibs: SOUTH.wallRibs })]));

function pushExtras(buffers, building) {
  const handler = HANDLER.get(building.district);
  if (!handler || !SOUTH.dressed.includes(QUALITY.id)) return false;
  handler(buffers, building, LOOKS.get(building.district));
  return true;
}

export default Object.freeze({ districts: DISTRICTS, pushExtras });
