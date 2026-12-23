import * as THREE from "three";
import { GLTFLoader } from "three/addons/loaders/GLTFLoader.js";
import { PEOPLE } from "../config.js";
import { QUALITY, smallerPath } from "../quality.js";
import { CARRY, HELD, HOLD_MANNER, ODDS, SEATED_SKIPS, WALKING, WORN, tonesOf } from "./carryConfig.js";
import { strapParts } from "./carryStrap.js";
import { DOLL } from "./dollConfig.js";

const DEG = Math.PI / 180;
const ACROSS = new THREE.Vector3(1, 0, 0);
const ALLOWED = CARRY.tiers[QUALITY.id];
const allowed = (item) => ALLOWED === null || ALLOWED.includes(item);
const boneName = (name) => THREE.PropertyBinding.sanitizeNodeName(name);
const one = (items, roll) => items[Math.floor(roll * items.length)];
let kit = null;

async function readFits() {
  const response = await fetch(PEOPLE.folder + CARRY.fits).catch((error) => {
    throw new Error(`配件尺寸表連不上（${error.message}）`);
  });
  if (!response.ok) throw new Error(`配件尺寸表讀取失敗（${response.status}）`);
  return response.json().catch(() => {
    throw new Error("配件尺寸表不是合法的 JSON");
  });
}

async function readModel() {
  const gltf = await new GLTFLoader().loadAsync(smallerPath(PEOPLE.folder + CARRY.model, "people")).catch(() => {
    throw new Error("配件模型載入失敗");
  });
  const shapes = new Map();
  gltf.scene.traverse((node) => { if (node.isMesh) shapes.set(node.name, node); });
  const material = [...shapes.values()][0].material.clone();
  material.vertexColors = true;
  material.roughness = CARRY.roughness;
  material.envMapIntensity = PEOPLE.envMapIntensity;
  return { shapes: new Map([...shapes].map(([name, node]) => [name, node.geometry])), material };
}

export const loadCarry = () => (ALLOWED?.length === 0 ? Promise.resolve(null) : loadGear());

export function loadGear() {
  kit ??= Promise.all([readModel(), readFits()]).then(([model, fits]) => Object.freeze({ ...model, fits })).catch((error) => {
    kit = null;
    throw error;
  });
  return kit;
}

const OF_HEAD = Object.freeze(["cap", "bucket", "glasses"]);

function bodyFit(carry, { body, top, frame }) {
  const fit = carry.fits[DOLL.body + (top ?? body)];
  const under = carry.fits[DOLL.body + frame];
  if (!top || !fit || !under) return top ? undefined : fit;
  const rise = under.skull[1] - fit.skull[1];
  const raised = (item) => ({ ...item, y: item.y + rise });
  return { ...fit, skull: under.skull, pack: raised(fit.pack), tote: raised(fit.tote), straps: fit.straps.map((strap) => ({ ...strap, at: strap.at.map(([x, y, z]) => [x, y + rise, z]) })) };
}

function fitsOf(carry, { id, doll }) {
  if (!doll) return carry.fits[id];
  const [body, face] = [bodyFit(carry, doll), carry.fits[DOLL.face + doll.face]];
  if (!body || !face) return undefined;
  const [, y, z] = body.skull.map((value, axis) => value - face.skull[axis]);
  const moved = OF_HEAD.filter((item) => face[item]).map((item) => [item, { ...face[item], y: face[item].y + y, z: face[item].z + z }]);
  return { ...body, ...Object.fromEntries(moved) };
}

const NOTHING = Object.freeze({ worn: Object.freeze([]), held: null, manner: null });

function handsFor(odds, kind, random) {
  if (!WALKING.includes(kind)) return null;
  const roll = random();
  if (allowed("cup") && roll < odds.cup) return "cup";
  return allowed("umbrella") && roll < odds.cup + odds.umbrella ? "umbrella" : null;
}

export function loadoutFor(carry, entry, kind, random = Math.random) {
  const fit = carry && fitsOf(carry, entry);
  const odds = ODDS[entry.gender]?.[entry.look];
  if (!fit || !odds) return NOTHING;
  const wants = (item) => allowed(item) && Boolean(fit[item]) && !(kind === "sit" && SEATED_SKIPS.includes(item)) && random() < odds[item];
  const held = handsFor(odds, kind, random);
  const bag = wants("pack") ? "pack" : !held && WALKING.includes(kind) && wants("tote") ? "tote" : null;
  const hat = held === "umbrella" ? null : wants("cap") ? "cap" : wants("bucket") ? "bucket" : null;
  const worn = [bag, hat, wants("glasses") ? "glasses" : null].filter(Boolean).map((item) => Object.freeze({ item, tone: one(tonesOf(item), random()) }));
  return Object.freeze({ worn: Object.freeze(worn), held: held && Object.freeze({ item: held, tone: one(tonesOf(held), random()) }), manner: HOLD_MANNER[held ?? (bag === "tote" ? "tote" : "")] ?? null });
}

function painted(geometry, tone) {
  const tint = geometry.getAttribute("_tint");
  const color = new THREE.Color(tone);
  const out = new Float32Array(tint.count * 3);
  for (let vertex = 0; vertex < tint.count; vertex += 1) {
    const share = tint.getX(vertex);
    out.set([1 - share + color.r * share, 1 - share + color.g * share, 1 - share + color.b * share], vertex * 3);
  }
  return out;
}

function placed(geometry, matrix) {
  const turn = new THREE.Matrix3().getNormalMatrix(matrix);
  const [position, normal] = ["position", "normal"].map((name) => geometry.getAttribute(name).clone());
  return { position: position.applyMatrix4(matrix).array, normal: normal.applyNormalMatrix(turn).array };
}

const seatOf = (item, fit) => {
  const { shift } = WORN[item];
  const size = new THREE.Vector3().setScalar(fit.scale ?? 1);
  const turn = new THREE.Quaternion().setFromAxisAngle(ACROSS, (fit.tilt ?? 0) * DEG);
  const place = new THREE.Vector3(...shift).multiply(size).applyQuaternion(turn).add(new THREE.Vector3(fit.x ?? 0, fit.y, fit.z ?? 0));
  return new THREE.Matrix4().compose(place, turn, size);
};

function wornPart(carry, fits, bones, { item, tone }) {
  const geometry = carry.shapes.get(item);
  const count = geometry.getAttribute("position").count;
  const bone = bones.indexOf(boneName(WORN[item].bone));
  const skinIndex = new Uint16Array(count * 4);
  const skinWeight = new Float32Array(count * 4);
  for (let vertex = 0; vertex < count; vertex += 1) {
    skinIndex[vertex * 4] = bone;
    skinWeight[vertex * 4] = 1;
  }
  return { ...placed(geometry, seatOf(item, fits[item])), uv: geometry.getAttribute("uv").array, color: painted(geometry, tone), skinIndex, skinWeight, index: geometry.index.array };
}

const SIZES = Object.freeze({ position: 3, normal: 3, uv: 2, color: 3, skinIndex: 4, skinWeight: 4 });

function merged(parts) {
  const geometry = new THREE.BufferGeometry();
  Object.entries(SIZES).forEach(([name, size]) => {
    const total = parts.reduce((sum, part) => sum + part[name].length, 0);
    const out = name === "skinIndex" ? new Uint16Array(total) : new Float32Array(total);
    parts.reduce((offset, part) => { out.set(part[name], offset); return offset + part[name].length; }, 0);
    geometry.setAttribute(name, new THREE.BufferAttribute(out, size));
  });
  const index = [];
  parts.reduce((base, part) => { part.index.forEach((corner) => index.push(corner + base)); return base + part.position.length / 3; }, 0);
  geometry.setIndex(index);
  return geometry;
}

function firstSkin(model) {
  let found = null;
  model.traverse((node) => { if (!found && node.isSkinnedMesh) found = node; });
  return found;
}

export function wearCarry(carry, model, entry, worn) {
  const fits = fitsOf(carry, entry);
  const fitting = worn.filter(({ item }) => fits?.[item]);
  if (fitting.length === 0) return null;
  const skin = firstSkin(model);
  const bones = skin.skeleton.bones.map((bone) => bone.name);
  const straps = fitting.filter(({ item }) => item === "pack").flatMap(({ tone }) => strapParts(fits.straps, tone));
  const mesh = new THREE.SkinnedMesh(merged([...fitting.map((item) => wornPart(carry, fits, bones, item)), ...straps]), carry.material);
  mesh.bind(skin.skeleton, skin.bindMatrix);
  mesh.boundingSphere = skin.boundingSphere.clone();
  skin.parent.add(mesh);
  return Object.freeze({ mesh, within: CARRY.within.worn, shades: fitting.some(({ item }) => item === "pack" || item === "tote") });
}

export function holdCarry(carry, model, { item, tone }) {
  const { grip, at, tilt, lean } = HELD[item];
  const { hand, suffix } = PEOPLE.arm;
  const palm = model.getObjectByName(boneName(`${hand}${suffix.right}`));
  const source = carry.shapes.get(item);
  const geometry = source.clone();
  geometry.setAttribute("color", new THREE.BufferAttribute(painted(source, tone), 3));
  const mesh = new THREE.Mesh(geometry, carry.material);
  const size = 1 / palm.getWorldScale(new THREE.Vector3()).x;
  const upright = model.getWorldQuaternion(new THREE.Quaternion()).multiply(new THREE.Quaternion().setFromEuler(new THREE.Euler(tilt * DEG, 0, lean * DEG)));
  mesh.quaternion.copy(palm.getWorldQuaternion(new THREE.Quaternion()).invert().multiply(upright));
  mesh.scale.setScalar(size);
  mesh.position.set(0, -grip, 0).applyQuaternion(mesh.quaternion).add(new THREE.Vector3(...at)).multiplyScalar(size);
  palm.add(mesh);
  return Object.freeze({ mesh, within: CARRY.within[item], shades: item === "umbrella" });
}

export function showCarry(items, seen, distance, casts) {
  items.forEach(({ mesh, within, shades }) => {
    mesh.visible = seen && distance < within;
    mesh.castShadow = casts && shades && distance < CARRY.shadowWithin;
  });
}
