import * as THREE from "three";
import { plaqueMap } from "../city/landmarkText.js";
import { muralMaterial } from "./standMural.js";
import { DIGITS, digitsMaterial } from "./scoreDigits.js";
import { chainLinkMaterial } from "./chainLink.js";
import { FENCE, FLAG, NETTING, PALM, STANDS, VENUE_LOOK } from "./venueKitConfig.js";

export const TITLE = "title:";
export const PAINT = "paint:";
export const MESH = "mesh:";
export const WIRE = "wire:";
const COLOR_BASE = 16;

function plain({ tint, roughness, metalness, glow = 0 }) {
  return new THREE.MeshStandardMaterial({ color: tint, roughness, metalness, emissive: glow > 0 ? tint : 0x000000, emissiveIntensity: glow });
}

function textured(textures, { texture, tint, meters }) {
  const material = new THREE.MeshStandardMaterial({ ...textures.set(texture), color: tint });
  material.userData.meters = meters;
  return material;
}

const see = (color, opacity) => new THREE.MeshStandardMaterial({ color, transparent: true, opacity, side: THREE.DoubleSide, depthWrite: false, roughness: 1 });

function special(key) {
  if (key.startsWith(TITLE)) return new THREE.MeshStandardMaterial({ map: plaqueMap({ text: key.slice(TITLE.length), ...STANDS.title, upright: false }), roughness: 0.7 });
  if (key.startsWith(PAINT)) return plain({ tint: Number.parseInt(key.slice(PAINT.length), COLOR_BASE), roughness: 0.85, metalness: 0 });
  if (key.startsWith(MESH)) return see(Number.parseInt(key.slice(MESH.length), COLOR_BASE), FENCE.opacity);
  if (key.startsWith(DIGITS)) return digitsMaterial(key);
  if (key.startsWith(WIRE)) return chainLinkMaterial(Number.parseInt(key.slice(WIRE.length), COLOR_BASE));
  return null;
}

export const paintKey = (color) => `${PAINT}${color.toString(COLOR_BASE)}`;
export const meshKey = (color) => `${MESH}${color.toString(COLOR_BASE)}`;
export const wireKey = (color) => `${WIRE}${color.toString(COLOR_BASE)}`;

const netted = (name) => chainLinkMaterial(NETTING[name].color, NETTING[name], `venue-net-${name}`);
const NETTED = Object.freeze({ net: "goal", cageNet: "cage", railBars: "rail", ladderRungs: "rungs" });

export function quietNets(group) {
  group.children.filter((mesh) => mesh.material.transparent).forEach((mesh) => {
    mesh.castShadow = false;
  });
  return group;
}

export function createVenueMaterials(textures, pieces) {
  const shared = Object.entries(VENUE_LOOK).map(([key, look]) => [key, look.texture ? textured(textures, look) : plain(look)]);
  const extra = [...new Set(pieces.map((item) => item.material))].map((key) => [key, special(key)]).filter(([, material]) => material);
  const frond = new THREE.MeshStandardMaterial({ color: PALM.crown.color, roughness: 0.75, side: THREE.DoubleSide });
  const flagMap = new THREE.TextureLoader().load(FLAG.url);
  flagMap.colorSpace = THREE.SRGBColorSpace;
  const flag = new THREE.MeshStandardMaterial({ map: flagMap, roughness: 0.85 });
  return Object.fromEntries([...shared, ...Object.entries(NETTED).map(([key, name]) => [key, netted(name)]), ["frond", frond], ["flag", flag], ["mural", muralMaterial()], ...extra]);
}
