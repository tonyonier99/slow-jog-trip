import { CITY } from "../cityConfig.js";
import { frameOf, pushBox } from "../detailBuffers.js";
import { hash, openRing, ringArea, ringCenter } from "../planMath.js";
import { hasArcade, pushArcadeFront } from "./dadaocheng_arcade.js";
import { pushCrown, pushUpper } from "./dadaocheng_facades.js";
import { planLots, wallFor } from "./dadaocheng_lots.js";
import { PALETTE } from "./dadaocheng_palette.js";
import { pushCanopies, pushFloorBands, pushParapets, pushRooftop } from "./dadaocheng_rooftop.js";
import { pushTowerSigns } from "./dadaocheng_signs.js";
import { pushStorefront } from "./dadaocheng_storefront.js";

const STREETS = Object.freeze({
  dihua: Object.freeze(["迪化街一段"]),
  old: Object.freeze(["貴德街", "民樂街", "安西街", "歸綏街", "涼州街", "保安街", "甘州街", "西寧北路"]),
  avenue: Object.freeze(["重慶北路一段", "重慶北路二段", "重慶北路三段", "承德路一段", "承德路二段", "環河北路一段", "市民大道高架道路"]),
  main: Object.freeze(["延平北路一段", "延平北路二段", "延平北路三段", "民權西路", "民生西路", "南京西路", "長安西路", "鄭州路", "塔城街", "環河南路"]),
});

const KEEP = Object.freeze({ shophouse: 4, oldlane: 5, surveyed: 60 });

const PLAN = Object.freeze({
  oldTown: Object.freeze({ maxX: 110, minZ: -770, maxZ: 330 }),
  oldCrownShare: 0.5,
  shophouseMaxArea: 900,
  blockMinArea: 700,
});

const SHOP = Object.freeze({ minFront: 2.6, budget: 1000, fullCost: 650, liteCost: 320, plainParapet: 0.6, plainBack: 0.2, nudge: 0.02, floatsPerTriangle: 9 });
const TOWER = Object.freeze({ budget: 800, rowCost: 10, minFront: 4 });
const SALTS = Object.freeze({ oldCrown: 122 });

const areaOf = (source) => ringArea(openRing(source.ring));
const tagged = (source) => source.use !== "infill" && Number.isFinite(source.levels);
function inOldTown(source) {
  const [x, z] = ringCenter(openRing(source.ring));
  const { maxX, minZ, maxZ } = PLAN.oldTown;
  return x <= maxX && z >= minZ && z <= maxZ;
}

const STYLE_OF = new Map();

function variants(style, look, { keepTagged, only = () => true }) {
  const surveyed = Object.freeze({ ...look, id: `${style}-tagged`, keepLevelsUpTo: keepTagged, only: (source) => tagged(source) && source.levels <= keepTagged && only(source) });
  const rolled = Object.freeze({ ...look, id: style, keepLevelsUpTo: 0, only: (source) => !tagged(source) && only(source) });
  [surveyed, rolled].forEach((district) => STYLE_OF.set(district, style));
  return [surveyed, rolled];
}

const shophouseLook = Object.freeze({
  match: Object.freeze({ streets: STREETS.dihua, within: 44 }),
  shopFront: true,
  signs: false,
  calm: true,
  roofKit: false,
  windows: false,
  levels: Object.freeze([2, 3]),
  wallTextures: Object.freeze(["brick_wall_001", "church_bricks_03", "beige_wall_001", "concrete_floor_01"]),
  wallFor,
  tones: Object.freeze([0xf2e8dc, 0xe8dccb, 0xfff6ea, 0xe0d4c0, 0xf5efe4]),
  windowWide: Object.freeze([0.01, 0.01]),
  windowTall: Object.freeze([0.01, 0.01]),
  pitchedRoof: null,
  detail: Object.freeze({ balcony: 0, cage: 0, juliet: 0, shutter: 0, awning: 0, tank: false }),
});

const oldLook = Object.freeze({
  match: Object.freeze({ streets: STREETS.old, within: 16 }),
  levels: Object.freeze([2, 4]),
  wallTextures: Object.freeze(["beige_wall_001", "concrete_floor_01", "church_bricks_03", "concrete_tile_facade", "exterior_wall_cladding"]),
  tones: shophouseLook.tones,
  windowWide: Object.freeze([0.34, 0.5]),
  windowTall: Object.freeze([0.48, 0.56]),
  pitchedRoof: null,
  detail: Object.freeze({ balcony: 0.1, cage: 0.45, juliet: 0, shutter: 0 }),
});

const townLook = Object.freeze({
  match: Object.freeze({ all: true }),
  levels: Object.freeze([3, 5]),
  wallTextures: Object.freeze(["concrete_tile_facade", "exterior_wall_cladding", "painted_concrete", "concrete_floor_01"]),
  tones: Object.freeze([0xf0ebe2, 0xd9d2c4, 0xe4e8e0, 0xe9ddd0, 0xc9c6bd, 0xf4efe6]),
  windowWide: Object.freeze([0.5, 0.78]),
  windowTall: Object.freeze([0.42, 0.56]),
  pitchedRoof: null,
  detail: Object.freeze({ balcony: 0.2, cage: 0.75, juliet: 0, shutter: 0 }),
});

const avenueLook = Object.freeze({
  ...townLook,
  match: Object.freeze({ streets: STREETS.avenue, within: 24 }),
  levels: Object.freeze([7, 13]),
  wallTextures: Object.freeze(["concrete_tile_facade", "painted_concrete", "brushed_concrete", "exterior_wall_cladding"]),
  windowWide: Object.freeze([0.55, 0.85]),
  detail: Object.freeze({ balcony: 0.3, cage: 0.3, juliet: 0, shutter: 0 }),
});

const mainLook = Object.freeze({ ...avenueLook, match: Object.freeze({ streets: STREETS.main, within: 18 }), levels: Object.freeze([4, 8]), detail: Object.freeze({ balcony: 0.3, cage: 0.5, juliet: 0, shutter: 0 }) });
const blockLook = Object.freeze({ ...avenueLook, match: Object.freeze({ all: true }), levels: Object.freeze([5, 10]) });

const DISTRICTS = Object.freeze([
  ...variants("shophouse", shophouseLook, { keepTagged: KEEP.shophouse, only: (source) => areaOf(source) <= PLAN.shophouseMaxArea }),
  ...variants("oldlane", oldLook, { keepTagged: KEEP.oldlane, only: inOldTown }),
  ...variants("avenue", avenueLook, { keepTagged: KEEP.surveyed }),
  ...variants("mainroad", mainLook, { keepTagged: KEEP.surveyed }),
  ...variants("block", blockLook, { keepTagged: KEEP.surveyed, only: (source) => areaOf(source) >= PLAN.blockMinArea }),
  ...variants("townhouse", townLook, { keepTagged: KEEP.surveyed }),
]);

function lookOf(building, plan, tier) {
  return {
    ...plan.facade,
    seed: plan.seed,
    tier,
    levels: building.levels,
    roof: building.levels * CITY.levelHeight,
  };
}

function pushLot(buffers, building, edge, plan, tier) {
  const lot = { ...plan.span, ...lookOf(building, plan, tier) };
  const frame = frameOf(edge);
  pushUpper(buffers, frame, lot, plan.facade.type);
  pushStorefront(buffers, frame, lot, hasArcade(edge));
}

function pushPlainParapet(buffers, building, edge) {
  const roof = building.levels * CITY.levelHeight;
  pushBox(buffers, frameOf(edge), [0, edge.length], [roof, roof + SHOP.plainParapet], [-SHOP.plainBack, SHOP.nudge], PALETTE.wash);
}

function byPriority(building) {
  return building.edges.map((edge, edgeIndex) => ({ edge, edgeIndex })).sort((p, q) => Number(q.edge.faces) - Number(p.edge.faces) || q.edge.length - p.edge.length);
}

function meter(buffers) {
  const start = buffers.position.length;
  return () => (buffers.position.length - start) / SHOP.floatsPerTriangle;
}

function tierFor(spent) {
  const left = SHOP.budget - spent;
  return left >= SHOP.fullCost ? "full" : left >= SHOP.liteCost ? "lite" : "bare";
}

function pushShophouse(buffers, building) {
  const spent = meter(buffers);
  byPriority(building).forEach(({ edge, edgeIndex }) => {
    if (!edge.faces || edge.length < SHOP.minFront) {
      pushPlainParapet(buffers, building, edge);
      return;
    }
    const arcade = hasArcade(edge);
    const plans = planLots(building, edge, edgeIndex, arcade);
    plans.forEach((plan) => pushLot(buffers, building, edge, plan, tierFor(spent())));
    if (arcade) pushArcadeFront(buffers, frameOf(edge), edge, plans.map((plan) => plan.facade));
  });
}

function pushFronts(buffers, building, decorate) {
  const spent = meter(buffers);
  pushRooftop(buffers, building);
  pushParapets(buffers, building, building.levels * CITY.levelHeight);
  byPriority(building).forEach(({ edge, edgeIndex }) => {
    const rows = Math.max(1, building.levels - 1);
    if (edge.faces && edge.length >= TOWER.minFront && spent() + rows * TOWER.rowCost <= TOWER.budget) decorate(buffers, building, edge, edgeIndex);
  });
}

const pushTownhouse = (buffers, building) => pushFronts(buffers, building, pushCanopies);

function pushOldLane(buffers, building) {
  pushTownhouse(buffers, building);
  if (hash(building.index, SALTS.oldCrown) >= PLAN.oldCrownShare) return;
  building.edges.forEach((edge, edgeIndex) => {
    if (!edge.faces || edge.length < SHOP.minFront) return;
    planLots(building, edge, edgeIndex, false).forEach((plan) => pushCrown(buffers, frameOf(edge), { ...plan.span, ...lookOf(building, plan, "lite"), parapet: null }));
  });
}
function pushTower(buffers, building) {
  pushFronts(buffers, building, pushFloorBands);
  pushTowerSigns(buffers, building);
}

const HANDLERS = Object.freeze({
  shophouse: pushShophouse,
  oldlane: pushOldLane,
  townhouse: pushTownhouse,
  mainroad: pushTower,
  avenue: pushTower,
  block: pushTower,
});

function pushExtras(buffers, building) {
  const style = STYLE_OF.get(building.district);
  if (!style) return false;
  HANDLERS[style](buffers, building);
  return true;
}

export const styleOf = (district) => STYLE_OF.get(district) ?? null;

export default Object.freeze({ districts: DISTRICTS, pushExtras });
