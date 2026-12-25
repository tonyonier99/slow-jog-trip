import * as THREE from "three";
import { afterScene, openAfterScene } from "../afterScene.js";
import { AVATAR, FIRST_PERSON, GAIT, LEARNING, LOADING, PEOPLE, SCENE } from "../config.js";
import { eyeHeightFor } from "../gait.js";
import { createComposer } from "../street/post.js";
import { createPaceMeter } from "../street/paceMeter.js";
import { createResolutionGovernor } from "../street/resolutionGovernor.js";
import { createTierLearner } from "../street/tierLearner.js";
import { SKY, TEXTURES } from "../street/streetConfig.js";
import { applyTime, skyOf } from "../street/timeOfDay.js";
import { findStart } from "./cityCollision.js";
import { ACTIVE_CITY, CITY } from "./cityConfig.js";
import { buildLandmarks } from "./landmarkModels.js";
import { buildBuildings } from "./buildingGeometry.js";
import { buildGround, groundSide } from "./cityGeometry.js";
import { tileBigMeshes } from "./bigTiles.js";
import { farShadowCull } from "./shadowFarCull.js";
import { createShadowCache } from "./shadowCache.js";
import { freezeStill } from "./stillParts.js";
import { createSunAim, shadowPixels, shadowReach } from "./sunAim.js";
import { createPitMask, cutMeshes } from "./pitMask.js";
import { buildRiverbank } from "./riverbank.js";
import { buildTerraces } from "./riverTerraces.js";
import { buildReedBeds } from "./reedBeds.js";
import { createFacadeMaterials } from "./facadeMaterial.js";
import { buildShopSigns } from "./shopSigns.js";
import { localeFor } from "../street/locale.js";
import { TIMES } from "../street/timeOfDay.js";
import { createCityLamps } from "./cityLamps.js";
import { gateGlows, gatePads } from "../venue/campusGatePlan.js";
import { schoolLampGlows } from "../venue/schoolStreetPlan.js";
import { createPaving, tintedCopy } from "./paving.js";
import { withRoadTracks, wornGround } from "./groundWear.js";
import { scannedRoad } from "./roadScan.js";
import { withHillAsphalt } from "./hillAsphalt.js";
import { hillFloorCover } from "./hillFloor.js";
import { treeTexturesReady } from "./treeKit.js";
import { buildRoads } from "./roadGeometry.js";
import { buildFurniture } from "./streetFurniture.js";
import { buildTreeGround } from "./treeGround.js";
import { createGroundMaterials } from "../street/materials.js";
import { createTextureBank, warmTextureLoader } from "../street/textureBank.js";
import { texturesInUse } from "../street/texturesInUse.js";
import { campusFloors } from "./campusFloors.js";
import { withDressFinishes } from "./campusFinishes.js";
import { withHallSkins } from "./campusSkins.js";
import { mergeSceneLines } from "../venue/lineMerge.js";
import { buildClutter } from "./streetClutter.js";
import { buildZonedBackdrop } from "./backdropZones.js";
import { createAvatar } from "../avatar.js";
import { facingFor, portraitCamera } from "../closet/portrait.js";
import { castFor, loadCast, squadFor, wardrobeFor } from "../people/cast.js";
import { loadPieces } from "../people/dollCast.js";
import { createNameTags } from "../net/nameTags.js";
import { createRemoteRunners } from "../net/remoteRunners.js";
import { createPedestrians } from "./pedestrians.js";
import { createDressStore } from "./houseParts/dressStore.js";
import { createHouseParts } from "./houseParts/houseParts.js";
import { houseDressOf } from "../venue/houseDress.js";
import { createTrafficScene } from "../traffic/trafficScene.js";
import { drawOneByOne } from "../traffic/oneByOne.js";
import { buildBeach } from "./beach.js";
import { buildSiteExtras, extraGlows } from "./qijiaochuanExtras.js";
import { buildCanals } from "./canals.js";
import { buildCanopies } from "./canopies.js";
import { createMarketCrowd } from "./marketCrowd.js";
import { createPeopleSight } from "../people/peopleSight.js";
import { buildNightMarket } from "./nightMarket.js";
import { shopGlows, stallGlows } from "./nightMarketPlan.js";
import { createDetailCells } from "./detailCells.js";
import { loadModels } from "./models.js";
import { loadPlantKits } from "./plantAssets.js";
import { loadTerrain as loadTerrainData } from "./terrainRing.js";
import { buildRoadside } from "./roadsideKit.js";
import { buildCars } from "./parkedCars.js";
import { warmVehicles } from "./vehicleKit.js";
import { ringRefresher } from "./instances.js";
import { viewPlants } from "./plantView.js";
import { createDetailMaterial, startFacadeDetail } from "./facadeDetail.js";
import { createRoofMaterials } from "./roofTiles.js";
import { createLabelAtlas } from "./labels.js";
import { prepareCity } from "./cityPlan.js";
import { buildPoles } from "./utilityPoles.js";
import { buildPoleLamps, hillLampGlows } from "./hillLamps.js";
import { buildShoreline } from "./shoreline.js";
import { createAreaLook } from "./areaMaterial.js";
import { createWater } from "./water.js";
import { createRiceField } from "./riceField.js";
import { createMinimap } from "./minimap.js";
import { frameOf } from "./planFrame.js";
import { createPromenadeMaterials } from "./promenadeMaterials.js";
import { createBakedShade } from "./bakedShade.js";
import { installSunShade } from "./sunShade.js";
import { createVenue } from "../venue/venueScene.js";
import { lowFarCull } from "../venue/farCull.js";
import { routeFrom } from "../session/tourRoute.js";
import { createHouseMaterial, loadHouseKit } from "./houseKit.js";
import { createSignAtlas } from "./signAtlas.js";
import { SIGN_ATLAS } from "./signConfig.js";
import { QUALITY } from "../quality.js";
import { footingAt, groundActive, groundAt, pavedAt, useFooting, useStepPads } from "./groundHeight.js";
import { footingOf } from "./footing.js";
import { GROUND } from "./groundConfig.js";

const MS_PER_SECOND = 1000;
const PLAN_LISTS = Object.freeze(["roads", "buildings", "areas", "points"]);

async function loadRiverIndex() {
  if (!CITY.river) return null;
  const response = await fetch(CITY.river.index);
  if (!response.ok) throw new Error(`溪流分段索引下載失敗（${response.status}）`);
  const index = await response.json().catch(() => {
    throw new Error("溪流分段索引讀不出來（不是合法的 JSON）");
  });
  if (!index?.base?.own || !Array.isArray(index.segments)) throw new Error("溪流分段索引缺少出海口段範圍或分段清單");
  return index;
}

async function loadTourRoute(report) {
  if (!CITY.tourRoute) return null;
  try {
    const response = await fetch(CITY.tourRoute);
    if (!response.ok) throw new Error(`下載失敗（${response.status}）`);
    return routeFrom(await response.json());
  } catch (error) {
    report(`首頁演示路線載入失敗，角色改成站著環視（${error.message}）`);
    return null;
  }
}

function loadTerrain(report) {
  if (!CITY.terrain) return Promise.resolve(null);
  return loadTerrainData(CITY.terrain).catch((error) => {
    report(error.message);
    return null;
  });
}

const FLAT = Object.freeze({ grid: null, prepareGround: (_grid, prepared) => prepared, dressGround: () => null });

async function loadGroundKit(report) {
  if (!CITY.ground) return FLAT;
  const { loadGround, prepareGround, dressGround } = await import("./cityGround.js");
  return { grid: await loadGround(report), prepareGround, dressGround };
}

async function loadPlan() {
  const response = await fetch(CITY.planUrl);
  if (!response.ok) throw new Error(`城市平面圖下載失敗（${response.status}）`);
  const plan = await response.json().catch(() => {
    throw new Error("城市平面圖讀不出來（不是合法的 JSON）");
  });
  if (!Number.isFinite(plan?.size) || plan.size <= 0) throw new Error("城市平面圖缺少地圖大小（size）");
  PLAN_LISTS.forEach((field) => {
    if (!Array.isArray(plan[field])) throw new Error(`城市平面圖缺少「${field}」清單`);
  });
  return plan;
}

function createRenderer(container) {
  const renderer = drawOneByOne(new THREE.WebGLRenderer({ antialias: false }));
  renderer.setPixelRatio(Math.min(window.devicePixelRatio, SCENE.maxPixelRatio));
  renderer.setSize(window.innerWidth, window.innerHeight);
  renderer.shadowMap.enabled = SKY.shadows;
  renderer.shadowMap.type = THREE.PCFSoftShadowMap;
  renderer.toneMapping = THREE.AgXToneMapping;
  container.appendChild(renderer.domElement);
  return renderer;
}

function createSun() {
  const sun = new THREE.DirectionalLight();
  sun.castShadow = SKY.shadows;
  sun.shadow.mapSize.setScalar(shadowPixels);
  sun.shadow.bias = SKY.shadowBias;
  const view = sun.shadow.camera;
  [view.left, view.right, view.top, view.bottom, view.far] = [-shadowReach, shadowReach, shadowReach, -shadowReach, SKY.shadowFar];
  return sun;
}

const NO_HANDS = Object.freeze({ left: false, right: false });
const NO_ONE = Object.freeze([]);
const NO_BODY = Object.freeze({ dt: 0, view: "first", body: "hidden", arms: null, mode: "idle", cadence: 0, swivel: 0, lookPitch: 0, others: NO_ONE, name: "" });
const OWN_TAG = "self";
const QUIET_FIELD = Object.freeze({ blows: Object.freeze([]), bumps: 0 });

function clearBack(probe, player) {
  const { back, steps } = AVATAR.camera;
  const reaches = Array.from({ length: steps }, (_, index) => (back * (index + 1)) / steps);
  const blockedAt = reaches.findIndex((reach) => {
    const x = player.x + Math.sin(player.yaw) * reach;
    const z = player.z + Math.cos(player.yaw) * reach;
    return probe.inBuilding(x, z) || probe.inWater(x, z) || (probe.inTrunk ? probe.inTrunk(x, z) : false);
  });
  return blockedAt < 0 ? back : blockedAt === 0 ? 0 : reaches[blockedAt - 1];
}

function preferredStart(collision) {
  if (!CITY.start) return null;
  const [x, z, yawDeg] = CITY.start;
  return collision.isWalkable({ x, z }) ? { x, z, yaw: (yawDeg * Math.PI) / 180 } : null;
}

export function createKit(textures, loaded) {
  const ground = wornGround(createGroundMaterials(textures), tintedCopy);
  const worn = { ...ground, concrete: campusFloors(textures, "ground")(ground.concrete) };
  const tracked = CITY.roadTracks ? withRoadTracks(worn.asphalt) : worn.asphalt;
  const hilled = CITY.hillAsphalt ? withHillAsphalt(tracked, CITY.hillAsphalt, textures) : tracked;
  const mats = { ...worn, asphalt: scannedRoad(campusFloors(textures, "road")(hilled), textures), paving: campusFloors(textures, "paving")(createPaving(textures)) };
  const locale = localeFor(CITY.country);
  const kit = { textures, mats, loaded, locale, facade: withHallSkins(withDressFinishes(createFacadeMaterials(textures), textures), textures), water: createWater(), look: createAreaLook(textures), detailMaterial: createDetailMaterial(), roofs: createRoofMaterials(textures), labels: createLabelAtlas(locale), promenade: CITY.river ? createPromenadeMaterials(mats.concrete) : null };
  const signs = loaded.house ? createSignAtlas(SIGN_ATLAS.size[QUALITY.id] ?? SIGN_ATLAS.size.high) : null;
  const house = loaded.house ? { ...loaded.house, signs: signs.cells, material: createHouseMaterial(textures, loaded.house, signs.texture) } : null;
  return { ...kit, house, groundSurface: CITY.groundSetts ? mats.paving : mats.concrete };
}

function keptMaterials(parts, kit) {
  const keep = new Set([kit.detailMaterial, kit.water.material, ...(kit.house ? [kit.house.material] : []), ...(kit.promenade?.list ?? [])]);
  parts.forEach((part) => part.traverse((node) => [node.material].flat().filter(Boolean).forEach((material) => keep.add(material))));
  return keep;
}

function buildWorld(prepared, kit, squad) {
  const { plan, buildings, clutter, placed, parked, landmarks, collision, live, canopies, waterside } = prepared;
  const { textures, mats, facade, water, look, detailMaterial, roofs, locale, labels, loaded, house } = kit;
  const lamps = createCityLamps(placed.lamps, [...placed.glows, ...gateGlows(CITY.venue), ...schoolLampGlows(CITY.venue), ...hillLampGlows(prepared), ...extraGlows(plan), ...stallGlows(prepared.market.stalls), ...shopGlows(prepared.market.fronts)], prepared.venue?.glows ?? []);
  const market = buildNightMarket(prepared, kit);
  const extras = buildSiteExtras(plan, { probe: collision.probe, textures, look });
  const dress = createDressStore();
  const details = createDetailCells(buildings, (nearby) => startFacadeDetail(nearby, detailMaterial, labels, collision.probe, roofs, house), live, dress);
  const backdrop = buildZonedBackdrop(CITY.backdrop, CITY.backdropZone ?? null, prepared.venue ? null : loaded.terrain);
  const rice = createRiceField(plan);
  const pits = createPitMask(waterside, groundSide(plan), frameOf(plan).centre);
  water.aim({ buildings, trees: placed.trees, plants: loaded.plants });
  const venue = prepared.venue ? createVenue(prepared.venue, textures, squad, plan, loaded.plants, loaded.terrain) : null;
  const ground = buildGround(plan, water.material, waterside, pits, kit.groundSurface, look, CITY.groundCover ? hillFloorCover(CITY.groundCover, textures) : null);
  const banks = [buildRiverbank(waterside, buildings, collision.probe, { side: groundSide(plan), textures, trim: detailMaterial, look }), buildTerraces(plan, look), buildReedBeds(plan)];
  const roads = cutMeshes(buildRoads(plan, collision.probe, mats, placed.manholes), pits, "road");
  roads.userData.footing = true;
  const furniture = buildFurniture(plan, placed, loaded);
  const poles = buildPoles(placed.poles, placed.wires);
  const parts = [
    ...(venue?.parts ?? []),
    rice.group,
    lamps.group,
    ...(CITY.poleLamps ? [buildPoleLamps(prepared)] : []),
    ground,
    ...banks,
    roads,
    furniture,
    ...(CITY.treeGround ? [buildTreeGround(placed.trees)] : []),
    poles,
    buildClutter(clutter.byKind, loaded, textures),
    buildRoadside(prepared.roadside),
    buildCars(parked.cars, textures),
    buildBuildings(buildings, facade.materials, roofs),
    buildShopSigns(buildings, locale),
    buildLandmarks(landmarks.found, textures),
    buildBeach(plan, collision.probe),
    extras.group,
    buildShoreline(plan, water.time),
    buildCanals(plan, water.material),
    buildCanopies(canopies, plan.roads, labels),
    details.group,
    backdrop.group,
    ...(market ? [market.group] : []),
  ];
  return { parts, bigTiled: [ground, roads, poles], facade, lamps, water, details, dress, backdrop, rice, venue, extras, market, kit: { ...kit, keep: keptMaterials(parts, kit) } };
}

async function castSquad(report) {
  await afterScene();
  const wardrobe = loadPieces().catch((error) => {
    report(`路人先穿原本的衣服（${error.message}）`);
    return null;
  });
  const [list, pieces] = await Promise.all([loadCast(), wardrobe]);
  return squadFor(castFor(list, ACTIVE_CITY, CITY.people), Math.random, pieces);
}

function createPeople(scene, prepared, troupe, report, { probe, river }) {
  const avatar = createAvatar(scene, report);
  const pedestrians = createPedestrians(prepared.plan, probe, troupe, { always: river });
  const remotes = createRemoteRunners(scene, report);
  const remotesReady = Promise.all([loadCast(), loadPieces().catch(() => null)]).then(([list, pieces]) => remotes.offer({ pieces, wholes: list }, wardrobeFor(list, ACTIVE_CITY, CITY.people)[0].id));
  scene.add(pedestrians.group);
  return { avatar, pedestrians, remotes, remotesReady };
}

function drawTags(showTags, camera, remotes, body, crown) {
  const tags = remotes.update(body.others, body.dt);
  camera.updateMatrixWorld();
  showTags(camera, crown && body.name ? [{ id: OWN_TAG, name: body.name, at: crown, self: true }, ...tags] : tags);
}

function widen(camera, speed) {
  const { widenFrom, widenTo, widenDeg } = GAIT.view;
  const fov = SCENE.fovDegrees + widenDeg * THREE.MathUtils.clamp((speed - widenFrom) / (widenTo - widenFrom), 0, 1);
  if (camera.fov === fov) return;
  camera.fov = fov;
  camera.updateProjectionMatrix();
}

function slopeAhead(player, yaw) {
  const { probe, pitchShare, pitchLimitDeg } = GROUND.view;
  const [dx, dz] = [-Math.sin(yaw) * probe, -Math.cos(yaw) * probe];
  const rise = (groundAt(player.x + dx, player.z + dz) - groundAt(player.x - dx, player.z - dz)) / (2 * probe);
  const limit = (pitchLimitDeg * Math.PI) / 180;
  return Math.max(-limit, Math.min(limit, Math.atan(rise) * pitchShare));
}

function standFor(camera, { x, z }, { facing, shot, area }) {
  const at = portraitCamera({ x, z, facing, floor: footingAt(x, z), shot, area, fovDegrees: SCENE.fovDegrees, aspect: camera.aspect });
  camera.position.set(at.x, Math.max(at.y, groundAt(at.x, at.z) + GROUND.view.cameraClear), at.z);
  camera.rotation.set(at.pitch, at.yaw, 0);
  widen(camera, 0);
}

function createChaseCamera(camera, probe) {
  let cameraBack = 0;
  let pitch = 0;
  return (player, body, headRise) => {
    if (body.portrait) return standFor(camera, player, body.portrait);
    const third = body.view === "third";
    const yaw = player.yaw + body.swivel;
    const wanted = third ? clearBack(probe, { x: player.x, z: player.z, yaw }) : 0;
    const rate = wanted < cameraBack ? AVATAR.camera.pullInPerSecond : AVATAR.camera.easeOutPerSecond;
    cameraBack += (wanted - cameraBack) * Math.min(1, rate * body.dt);
    pitch += (slopeAhead(player, player.yaw) - pitch) * Math.min(1, GROUND.view.ease * body.dt);
    const back = third ? cameraBack : 0;
    const [x, z] = [player.x + Math.sin(yaw) * back, player.z + Math.cos(yaw) * back];
    const height = (third ? AVATAR.camera.height - Math.sin(body.lookPitch) * back : eyeHeightFor(headRise)) + footingAt(player.x, player.z);
    camera.position.set(x, Math.max(height, groundAt(x, z) + GROUND.view.cameraClear), z);
    camera.rotation.set((third ? AVATAR.camera.tilt : 0) + pitch + body.lookPitch, yaw, 0);
    widen(camera, player.speed);
  };
}

function onScreen(camera, hands) {
  if (!hands) return NO_HANDS;
  camera.updateMatrixWorld();
  const reach = 1 + FIRST_PERSON.handMargin;
  return Object.fromEntries(
    Object.entries(hands).map(([side, at]) => {
      const ahead = at.clone().applyMatrix4(camera.matrixWorldInverse).z < 0;
      const spot = at.clone().project(camera);
      return [side, ahead && Math.abs(spot.x) <= reach && Math.abs(spot.y) <= reach];
    }),
  );
}

function createStage(container) {
  const scene = new THREE.Scene();
  const camera = new THREE.PerspectiveCamera(SCENE.fovDegrees, window.innerWidth / window.innerHeight, SCENE.near, SCENE.far);
  camera.rotation.order = "YXZ";
  const renderer = createRenderer(container);
  scene.fog = new THREE.Fog(0x000000, CITY.fogNear, CITY.fogFar);
  const sun = createSun();
  scene.add(sun, sun.target, camera);
  const composer = createComposer(renderer, scene, camera, { occlusion: CITY.occlusion });
  window.addEventListener("resize", () => {
    camera.aspect = window.innerWidth / window.innerHeight;
    camera.updateProjectionMatrix();
    renderer.setSize(window.innerWidth, window.innerHeight);
    composer.setSize(window.innerWidth, window.innerHeight);
  });
  return { scene, camera, renderer, sun, composer };
}

function createPace(renderer, composer) {
  const governor = createResolutionGovernor(renderer, composer);
  const meter = createPaceMeter(renderer);
  const learner = createTierLearner(meter);
  let warm = 0;
  return Object.freeze({
    begin: meter.begin,
    steer({ live, dt }) {
      warm += dt * MS_PER_SECOND;
      if (!live) return;
      governor.step(dt, meter.latestCost());
      learner.wear(dt, governor.now().struggling);
    },
    end() {
      const { level, load } = governor.now();
      meter.end({ learning: learner.learning() && warm >= LEARNING.warmMs && level + load === 0, checking: governor.slowing() });
      learner.look();
    },
    note() {
      const { level, scale, load, step, why } = governor.now();
      const eased = level + load === 0 ? "沒有調降" : `解析度 ${Math.round(scale * 100)}%${step ? `・減到${step}` : ""}`;
      return `${learner.note()}\n${eased}${why ? `・${why}` : ""}`;
    },
  });
}

function segmentHooks(lamps) {
  const ways = new Map();
  let walkers = null;
  return {
    added(id, world) {
      lamps.setExtra(id, world.lamps);
      ways.set(id, world.ways);
      walkers?.setExtra(id, world.ways);
    },
    removed(id) {
      lamps.setExtra(id, null);
      ways.delete(id);
      walkers?.setExtra(id, null);
    },
    attach(pedestrians) {
      walkers = pedestrians;
      ways.forEach((list, id) => pedestrians.setExtra(id, list));
    },
  };
}

const startPoint = () => (CITY.start ? { x: CITY.start[0], z: CITY.start[1] } : null);

async function askFirst(textures) {
  const ids = [TEXTURES.asphalt.id, TEXTURES.concrete.id, ...CITY.wallTextures];
  textures.start(ids.flatMap((id) => Object.values(textures.set(id))));
  warmVehicles(textures);
  await new Promise((resolve) => { setTimeout(resolve, LOADING.askMs); });
}

async function riverFor(index, { kit, scene, base, report, startHint, warm, hooks }) {
  if (!index) return { river: null, collision: base };
  const { createRiverSegments } = await import("./riverSegments.js");
  const river = createRiverSegments({ index, kit, scene, base, report, reach: CITY.river, warm, hooks });
  if (startHint) await river.prime(startHint);
  return { river, collision: { ...base, ...river.collision, probe: { ...base.probe, ...river.collision.probe } } };
}

export async function createCity(container, report, startHint = null) {
  skyOf(SKY.defaultTime, CITY.timeTune).catch(() => null);
  const [measured, models, plants, riverIndex, terrain, tourRoute, house, groundKit] = await Promise.all([loadPlan(), loadModels(), loadPlantKits(), loadRiverIndex(), loadTerrain(report), loadTourRoute(report), loadHouseKit(), loadGroundKit(report), warmTextureLoader()]);
  const { scene, camera, renderer, sun, composer } = createStage(container);
  const textures = createTextureBank(renderer.capabilities.getMaxAnisotropy(), renderer, { waits: true });
  await askFirst(textures);
  const loaded = { ...models, plants, terrain, house };
  const prepared = groundKit.prepareGround(groundKit.grid, prepareCity(riverIndex ? { ...measured, frame: { ...riverIndex.base, boxed: true } } : measured));
  const sunShade = CITY.sunShade && QUALITY.id === "low" ? installSunShade(CITY.sunShade, SKY.defaultTime, report) : null;
  useStepPads(gatePads(CITY.venue));
  const { plan } = prepared;
  const squad = castSquad(report);
  const troupe = squad.then(({ street }) => street);
  const shade = CITY.bakedShade ? createBakedShade(CITY.bakedShade, report) : null;
  const world = buildWorld(prepared, { ...createKit(textures, loaded), shade }, squad);
  scene.add(...world.parts);
  textures.start(texturesInUse(scene, renderer));
  if (!groundActive()) useFooting(footingOf(world.parts));
  scene.traverse(({ userData }) => userData.settles && userData.settle?.(pavedAt));
  const groundDress = groundKit.dressGround(world, prepared, report);
  if (groundDress) scene.add(groundDress);
  world.bigTiled.forEach(tileBigMeshes);
  mergeSceneLines(scene);
  const farShadows = farShadowCull(scene, CITY.shadowFar);
  if (farShadows) scene.add(farShadows);
  const warm = (group) => composer.compile(group);
  const hooks = segmentHooks(world.lamps);
  const { river, collision } = await riverFor(riverIndex, { kit: world.kit, scene, base: prepared.collision, report, startHint: startHint ?? startPoint(), warm, hooks });
  const lighting = { scene, renderer, sun, composer, tune: CITY.timeTune, lamps: world.venue ? { setIntensity: (level, look) => [world.lamps, world.venue.floods].forEach((lights) => lights.setIntensity(level, look)) } : world.lamps };
  let sunOffset = await applyTime(lighting, SKY.defaultTime);
  world.facade.setNight(TIMES[SKY.defaultTime].windows, TIMES[SKY.defaultTime].windowSpill);
  world.extras.night.set(TIMES[SKY.defaultTime].windows);
  const people = createPeople(scene, prepared, troupe, report, { probe: collision.probe, river: Boolean(river) });
  const crowd = world.market ? createMarketCrowd(world.market.look, world.market.stalls, world.market.ways, collision, troupe, (list) => people.pedestrians.setExtra("market", list)) : null;
  if (crowd) scene.add(crowd.group);
  const sight = createPeopleSight(camera);
  const houseParts = createHouseParts({ dressed: [...houseDressOf(ACTIVE_CITY), ...(world.venue?.parts ?? []).flatMap((part) => part.userData.dress ?? [])], store: world.dress, warm, redraw: () => shadowCache.redraw(), report });
  if (houseParts.group) scene.add(houseParts.group);
  const traffic = createTrafficScene({ scene, plan, collision, textures, sight, warm, report });
  const marketTime = (timeId) => {
    traffic.setNight(TIMES[timeId].windows);
    people.pedestrians.setNight(TIMES[timeId].windows);
    world.market?.setTime(TIMES[timeId].windows);
    crowd?.setOpen(world.market?.isOpen() ?? false);
  };
  marketTime(SKY.defaultTime);
  hooks.attach(people.pedestrians);
  const showTags = createNameTags(document.getElementById("name-tags"));
  if (world.venue) scene.add(lowFarCull(world.venue.parts));
  const refreshInstances = ringRefresher(scene);
  const minimap = createMinimap(riverIndex?.map ?? { size: plan.size, centre: [0, 0] }, tourRoute);
  const aim = createChaseCamera(camera, collision.probe);
  const pace = createPace(renderer, composer);
  const movers = new Set(world.venue?.movers ?? []);
  const still = [...world.parts, ...(houseParts.group ? [houseParts.group] : []), ...(groundDress ? [groundDress] : [])].filter((part) => !movers.has(part));
  const shadowCache = createShadowCache(renderer, scene, still);
  freezeStill(still, [world.lamps.group, world.backdrop.group, ...(world.venue ? [world.venue.floods.group] : [])]);
  const aimSun = createSunAim(sun, shadowCache.redraw);

  textures.start(texturesInUse(scene, renderer));
  await composer.compile();
  textures.start(texturesInUse(scene, renderer));
  await textures.arrived().catch((error) => report(error.message));

  afterScene().then(() => {
    textures.startAll();
    return textures.arrived();
  }).catch((error) => report(error.message));

  function render(player, body = NO_BODY) {
    pace.begin();
    const { headRise, hands, crown } = people.avatar.update({ player, mode: body.mode, cadence: body.cadence, view: body.view, bodyShown: body.body === "shown", arms: body.arms, dt: body.dt });
    aim(player, body, headRise);
    const handsOnScreen = onScreen(camera, hands);
    drawTags(showTags, camera, people.remotes, body, crown);
    const castingSun = sun.castShadow ? sunOffset : null;
    sight.follow(castingSun);
    people.pedestrians.update(player, body.dt, sight, traffic);
    traffic.update(player, body.dt, [player, ...body.others, ...people.pedestrians.spots()]);
    crowd?.update(player, body.dt, sight);
    world.market?.follow(player);
    const { blows, bumps } = world.venue?.update(player, body.dt, hands, body.arms, sight) ?? QUIET_FIELD;
    world.lamps.follow(player);
    world.details.update(player);
    houseParts.follow(player);
    world.backdrop.follow(player);
    const seconds = performance.now() / MS_PER_SECOND;
    world.water.setTime(seconds);
    world.rice.follow(player, seconds);
    aimSun(player, sunOffset, refreshInstances(player));
    river?.update(player);
    minimap.update(player, world.venue?.nameAt(player.x, player.z) ?? collision.streetNameAt(player.x, player.z), body.others);
    viewPlants(camera);
    pace.steer(body);
    composer.render();
    pace.end();
    return { handsOnScreen, blows, bumps, cars: traffic.heard(player) };
  }

  return {
    start: world.venue?.start ?? preferredStart(collision) ?? findStart(plan, collision),
    resolveMove: traffic.resolveMove,
    isWalkable: collision.isWalkable,
    render,
    qualityNote: pace.note,
    peopleReady: Promise.all([people.pedestrians.ready, world.venue?.athletes.ready, people.remotesReady]),
    freeStart: world.venue?.freeStart,
    bendOf: world.venue?.bendOf,
    tourRoute,
    sceneryReady: Promise.all([world.rice.ready, treeTexturesReady()]),
    facingAt: (at) => facingFor(collision.probe, at, sunOffset),
    setLook: (persona, colors) => people.avatar.setLook(persona, colors).finally(openAfterScene),
    async setTime(timeId) {
      const offset = await applyTime(lighting, timeId);
      if (!offset) return;
      sunOffset = offset;
      sunShade?.setTime(timeId);
      world.facade.setNight(TIMES[timeId].windows, TIMES[timeId].windowSpill);
      world.extras.night.set(TIMES[timeId].windows);
      marketTime(timeId);
    },
  };
}
