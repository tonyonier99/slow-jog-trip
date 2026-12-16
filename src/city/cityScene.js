import * as THREE from "three";
import { AVATAR, FIRST_PERSON, GAIT, PEOPLE, SCENE } from "../config.js";
import { eyeHeightFor } from "../gait.js";
import { createComposer } from "../street/post.js";
import { createResolutionGovernor } from "../street/resolutionGovernor.js";
import { SKY } from "../street/streetConfig.js";
import { applyTime } from "../street/timeOfDay.js";
import { findStart } from "./cityCollision.js";
import { ACTIVE_CITY, CITY } from "./cityConfig.js";
import { buildLandmarks } from "./landmarkModels.js";
import { buildBuildings } from "./buildingGeometry.js";
import { buildGround, groundSide } from "./cityGeometry.js";
import { createPitMask, cutMeshes } from "./pitMask.js";
import { buildRiverbank } from "./riverbank.js";
import { buildTerraces } from "./riverTerraces.js";
import { buildReedBeds } from "./reedBeds.js";
import { createFacadeMaterials } from "./facadeMaterial.js";
import { buildShopSigns } from "./shopSigns.js";
import { localeFor } from "../street/locale.js";
import { TIMES } from "../street/timeOfDay.js";
import { createCityLamps } from "./cityLamps.js";
import { gateGlows } from "../venue/campusGatePlan.js";
import { createPaving, tintedCopy } from "./paving.js";
import { wornGround } from "./groundWear.js";
import { treeTexturesReady } from "./treeKit.js";
import { buildRoads } from "./roadGeometry.js";
import { buildFurniture } from "./streetFurniture.js";
import { createGroundMaterials } from "../street/materials.js";
import { createTextureBank } from "../street/textureBank.js";
import { buildClutter } from "./streetClutter.js";
import { buildBackdrop } from "./backdrop.js";
import { createAvatar } from "../avatar.js";
import { castFor, loadCast, troupeFor, wardrobeFor } from "../people/cast.js";
import { createNameTags } from "../net/nameTags.js";
import { createRemoteRunners } from "../net/remoteRunners.js";
import { createPedestrians } from "./pedestrians.js";
import { buildBeach } from "./beach.js";
import { buildSiteExtras, extraGlows } from "./qijiaochuanExtras.js";
import { buildCanals } from "./canals.js";
import { buildCanopies } from "./canopies.js";
import { createDetailCells } from "./detailCells.js";
import { loadModels } from "./models.js";
import { loadPlantKits } from "./plantAssets.js";
import { buildCars } from "./parkedCars.js";
import { ringRefresher } from "./instances.js";
import { createDetailMaterial, startFacadeDetail } from "./facadeDetail.js";
import { createRoofMaterials } from "./roofTiles.js";
import { createLabelAtlas } from "./labels.js";
import { prepareCity } from "./cityPlan.js";
import { buildPoles } from "./utilityPoles.js";
import { buildShoreline } from "./shoreline.js";
import { createAreaLook } from "./areaMaterial.js";
import { createWater } from "./water.js";
import { createRiceField } from "./riceField.js";
import { createMinimap } from "./minimap.js";
import { createVenue } from "../venue/venueScene.js";

const MS_PER_SECOND = 1000;
const PLAN_LISTS = Object.freeze(["roads", "buildings", "areas", "points"]);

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
  const renderer = new THREE.WebGLRenderer({ antialias: false });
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
  sun.shadow.mapSize.set(SKY.shadowMapSize, SKY.shadowMapSize);
  sun.shadow.bias = SKY.shadowBias;
  const view = sun.shadow.camera;
  [view.left, view.right, view.top, view.bottom, view.far] = [-SKY.shadowRange, SKY.shadowRange, SKY.shadowRange, -SKY.shadowRange, SKY.shadowFar];
  return sun;
}

const NO_HANDS = Object.freeze({ left: false, right: false });
const NO_ONE = Object.freeze([]);
const NO_BODY = Object.freeze({ dt: 0, view: "first", body: "hidden", arms: null, mode: "idle", cadence: 0, swivel: 0, others: NO_ONE, name: "" });
const OWN_TAG = "self";
const QUIET_FIELD = Object.freeze({ blows: Object.freeze([]), bumps: 0 });

function clearBack(probe, player) {
  const { back, steps } = AVATAR.camera;
  const reaches = Array.from({ length: steps }, (_, index) => (back * (index + 1)) / steps);
  const blockedAt = reaches.findIndex((reach) => {
    const x = player.x + Math.sin(player.yaw) * reach;
    const z = player.z + Math.cos(player.yaw) * reach;
    return probe.inBuilding(x, z) || probe.inWater(x, z);
  });
  return blockedAt < 0 ? back : blockedAt === 0 ? 0 : reaches[blockedAt - 1];
}

function preferredStart(collision) {
  if (!CITY.start) return null;
  const [x, z, yawDeg] = CITY.start;
  return collision.isWalkable({ x, z }) ? { x, z, yaw: (yawDeg * Math.PI) / 180 } : null;
}

function buildWorld(prepared, loaded, renderer, troupe) {
  const { plan, buildings, clutter, placed, parked, landmarks, collision, live, canopies, waterside } = prepared;
  const textures = createTextureBank(renderer.capabilities.getMaxAnisotropy(), renderer);
  const mats = { ...wornGround(createGroundMaterials(textures), tintedCopy), paving: createPaving(textures) };
  const facade = createFacadeMaterials(textures);
  const lamps = createCityLamps(placed.lamps, [...placed.glows, ...gateGlows(CITY.venue), ...extraGlows(plan)], prepared.venue?.glows ?? []);
  const water = createWater();
  const look = createAreaLook(textures);
  const extras = buildSiteExtras(plan, { probe: collision.probe, textures, look });
  const detailMaterial = createDetailMaterial();
  const roofs = createRoofMaterials(textures);
  const locale = localeFor(CITY.country);
  const labels = createLabelAtlas(locale);
  const details = createDetailCells(buildings, (nearby) => startFacadeDetail(nearby, detailMaterial, labels, collision.probe, roofs), live);
  const backdrop = buildBackdrop(CITY.backdrop);
  const rice = createRiceField(plan);
  const pits = createPitMask(waterside, groundSide(plan));
  const venue = prepared.venue ? createVenue(prepared.venue, textures, troupe, plan, loaded.plants) : null;
  const parts = [
    ...(venue?.parts ?? []),
    rice.group,
    lamps.group,
    buildGround(plan, water.material, waterside, pits, CITY.groundSetts ? mats.paving : mats.concrete, look),
    buildRiverbank(waterside, buildings, collision.probe, { side: groundSide(plan), textures, trim: detailMaterial, look }),
    buildTerraces(plan, look),
    buildReedBeds(plan),
    cutMeshes(buildRoads(plan, collision.probe, mats), pits, "road"),
    buildFurniture(plan, placed, loaded),
    buildPoles(placed.poles, placed.wires),
    buildClutter(clutter.byKind, loaded),
    buildCars(parked.cars),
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
  ];
  return { parts, facade, lamps, water, details, backdrop, rice, venue, extras };
}

const castTroupe = () => loadCast().then((list) => troupeFor(castFor(list, ACTIVE_CITY, CITY.people), PEOPLE.troupe, Math.random));

function createPeople(scene, prepared, troupe, report) {
  const avatar = createAvatar(scene);
  const pedestrians = createPedestrians(prepared.plan, prepared.collision.probe, troupe);
  const remotes = createRemoteRunners(scene, report);
  const remotesReady = loadCast().then((list) => remotes.offer(list, wardrobeFor(list, ACTIVE_CITY, CITY.people)[0]));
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

function createChaseCamera(camera, probe) {
  let cameraBack = 0;
  return (player, body, headRise) => {
    const third = body.view === "third";
    const yaw = player.yaw + body.swivel;
    const wanted = third ? clearBack(probe, { x: player.x, z: player.z, yaw }) : 0;
    const rate = wanted < cameraBack ? AVATAR.camera.pullInPerSecond : AVATAR.camera.easeOutPerSecond;
    cameraBack += (wanted - cameraBack) * Math.min(1, rate * body.dt);
    const back = third ? cameraBack : 0;
    camera.position.set(player.x + Math.sin(yaw) * back, third ? AVATAR.camera.height : eyeHeightFor(headRise), player.z + Math.cos(yaw) * back);
    camera.rotation.set(third ? AVATAR.camera.tilt : 0, yaw, 0);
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

export async function createCity(container, report) {
  const [measured, models, plants] = await Promise.all([loadPlan(), loadModels(), loadPlantKits()]);
  const loaded = { ...models, plants };
  const prepared = prepareCity(measured);
  const { plan, collision } = prepared;
  const { scene, camera, renderer, sun, composer } = createStage(container);
  const troupe = castTroupe();
  const world = buildWorld(prepared, loaded, renderer, troupe);
  scene.add(...world.parts);
  const lighting = { scene, renderer, sun, composer, tune: CITY.timeTune, lamps: world.venue ? { setIntensity: (level, look) => [world.lamps, world.venue.floods].forEach((lights) => lights.setIntensity(level, look)) } : world.lamps };
  let sunOffset = await applyTime(lighting, SKY.defaultTime);
  world.facade.setNight(TIMES[SKY.defaultTime].windows, TIMES[SKY.defaultTime].windowSpill);
  world.extras.night.set(TIMES[SKY.defaultTime].windows);
  const people = createPeople(scene, prepared, troupe, report);
  const showTags = createNameTags(document.getElementById("name-tags"));
  const refreshInstances = ringRefresher(scene);
  const minimap = createMinimap(plan.size);
  const aim = createChaseCamera(camera, collision.probe);
  const keepSmooth = createResolutionGovernor(renderer, composer);

  function render(player, body = NO_BODY) {
    const { headRise, hands, crown } = people.avatar.update({ player, mode: body.mode, cadence: body.cadence, view: body.view, bodyShown: body.body === "shown", arms: body.arms, dt: body.dt });
    aim(player, body, headRise);
    const handsOnScreen = onScreen(camera, hands);
    drawTags(showTags, camera, people.remotes, body, crown);
    people.pedestrians.update(player, body.dt);
    const { blows, bumps } = world.venue?.update(player, body.dt, hands, body.arms) ?? QUIET_FIELD;
    sun.target.position.set(player.x, 0, player.z);
    sun.position.set(player.x + sunOffset[0], sunOffset[1], player.z + sunOffset[2]);
    world.lamps.follow(player);
    world.details.update(player);
    world.backdrop.follow(player);
    const seconds = performance.now() / MS_PER_SECOND;
    world.water.setTime(seconds);
    world.rice.follow(player, seconds);
    refreshInstances(player);
    minimap.update(player, world.venue?.nameAt(player.x, player.z) ?? collision.streetNameAt(player.x, player.z), body.others);
    if (body.live) keepSmooth();
    composer.render();
    return { handsOnScreen, blows, bumps };
  }

  return {
    start: world.venue?.start ?? preferredStart(collision) ?? findStart(plan, collision),
    resolveMove: collision.resolveMove,
    isWalkable: collision.isWalkable,
    render,
    peopleReady: Promise.all([people.pedestrians.ready, world.venue?.athletes.ready, people.remotesReady]),
    freeStart: world.venue?.freeStart,
    bendOf: world.venue?.bendOf,
    sceneryReady: Promise.all([world.rice.ready, treeTexturesReady()]),
    setLook: (entry, colors) => people.avatar.setLook(entry, colors),
    async setTime(timeId) {
      const offset = await applyTime(lighting, timeId);
      if (!offset) return;
      sunOffset = offset;
      world.facade.setNight(TIMES[timeId].windows, TIMES[timeId].windowSpill);
      world.extras.night.set(TIMES[timeId].windows);
    },
  };
}
