import * as THREE from "three";
import { FURNITURE, INSTANCES, PARKS, TREE_LOOK, VENDING_LOOK } from "./cityConfig.js";
import { createFoliageMaterial, leafBlob } from "./foliage.js";
import { part, placeInstances } from "./instances.js";
import { segmentsOf } from "./planMath.js";
import { EXPRESSWAY_LOOK, FURNITURE_METAL, LAMP_SHAPE, SIGNAL_SHAPE, VENDING_SHAPE } from "./furnitureConfig.js";
import { TREE_LOD } from "./treeConfig.js";
import { treeParts } from "./treeKit.js";
import { createStrip } from "./ribbon.js";
import { offsetPieces } from "./roadProfile.js";

const metal = new THREE.MeshStandardMaterial({ ...FURNITURE_METAL.metal });
const darkMetal = new THREE.MeshStandardMaterial({ ...FURNITURE_METAL.darkMetal });
const glow = (color, intensity) => new THREE.MeshStandardMaterial({ color, emissive: color, emissiveIntensity: intensity, roughness: FURNITURE_METAL.glowRoughness });

function lampParts() {
  const { lampHeight: height, lampArm: arm } = FURNITURE;
  const { pole, arm: thick, armDrop, head, headBack, headDrop, light, lightGlow } = LAMP_SHAPE;
  return [
    part(new THREE.CylinderGeometry(pole.top, pole.base, height, pole.sides), metal, [0, height / 2, 0]),
    part(new THREE.BoxGeometry(arm, thick, thick), metal, [arm / 2, height - armDrop, 0]),
    part(new THREE.BoxGeometry(...head), glow(light, lightGlow), [arm - headBack, height - headDrop, 0]),
  ];
}

function signalParts() {
  const height = FURNITURE.signalHeight;
  const { lens, pole, arm, housing, lamps } = SIGNAL_SHAPE;
  const lamp = ({ color, glow: intensity, at }) => part(new THREE.CylinderGeometry(lens.radius, lens.radius, lens.depth, lens.sides).rotateX(Math.PI / 2), glow(color, intensity), [at, height, lens.front]);
  return [
    part(new THREE.CylinderGeometry(pole.top, pole.base, height + pole.extra, pole.sides), metal, [0, (height + pole.extra) / 2, 0]),
    part(new THREE.BoxGeometry(arm.length, arm.thick, arm.thick), metal, [arm.length / 2, height + arm.rise, 0]),
    part(new THREE.BoxGeometry(...housing.size), darkMetal, [housing.at, height, 0]),
    ...lamps.map(lamp),
  ];
}

const average = ([low, high]) => (low + high) / 2;

const streetTree = () => ({ ...TREE_LOOK.street, trunk: average(FURNITURE.treeTrunk), crown: average(FURNITURE.treeCrown) });

function vendingParts() {
  const { width, height, depth, front } = VENDING_LOOK;
  const { shelf: rack, panel, coinSlot, tray, price } = VENDING_SHAPE;
  const dark = new THREE.MeshStandardMaterial({ color: VENDING_LOOK.dark, roughness: VENDING_SHAPE.darkRoughness });
  const face = (spec, material) => part(new THREE.BoxGeometry(width * spec.width, height * spec.height, spec.depth), material, [width * spec.shift, height * spec.at, front]);
  const shelf = (y) => part(new THREE.BoxGeometry(width * rack.width, rack.height, rack.depth), dark, [width * rack.shift, y, front + rack.proud]);
  return [
    part(new THREE.BoxGeometry(width, height, depth), new THREE.MeshStandardMaterial({ ...VENDING_SHAPE.body }), [0, height / 2, 0], true),
    face(panel, glow(VENDING_LOOK.panel, panel.glow)),
    ...VENDING_LOOK.shelves.map((share) => shelf(height * share)),
    face(coinSlot, dark),
    face(tray, dark),
    face(price, glow(VENDING_LOOK.price, price.glow)),
  ];
}

function expressway(plan, pillars) {
  const group = new THREE.Group();
  const lines = plan.roads.filter((road) => road.class === "elevated").map((road) => road.line);
  if (lines.length === 0) return group;
  const { deckHeight: top, deckWidth: width, deckThickness: thick, pillarSpacing } = FURNITURE;
  const strip = createStrip();
  lines.forEach((line) => {
    segmentsOf(line).forEach(([a, b]) => {
      strip.quad(a, b, width, top, EXPRESSWAY_LOOK.laneShare);
      strip.quad(a, b, width, top - thick, EXPRESSWAY_LOOK.laneShare);
    });
    [-1, 1].forEach((side) => offsetPieces(line, (side * width) / 2, pillarSpacing).forEach((piece) => strip.wall(piece.a, piece.b, top - thick, top + EXPRESSWAY_LOOK.parapet)));
  });
  const concrete = new THREE.MeshStandardMaterial({ color: EXPRESSWAY_LOOK.concrete, roughness: EXPRESSWAY_LOOK.roughness, side: THREE.DoubleSide });
  const deck = strip.mesh(concrete);
  deck.castShadow = true;
  const [pillarWidth, pillarLength] = FURNITURE.pillarSize;
  group.add(deck, placeInstances([part(new THREE.BoxGeometry(pillarWidth, top - thick, pillarLength), concrete, [0, (top - thick) / 2, 0])], pillars, { castShadow: true }));
  return group;
}

function bushParts() {
  const leaves = createFoliageMaterial();
  const [wide, tall] = PARKS.bush;
  return [
    part(leafBlob(wide, tall / wide), leaves, [0, tall * 0.8, 0], true),
    part(leafBlob(wide * 0.7, tall / wide), leaves, [wide * 0.6, tall * 0.6, wide * 0.3], true),
    part(leafBlob(wide * 0.6, tall / wide), leaves, [-wide * 0.5, tall * 0.55, -wide * 0.35], true),
  ];
}

function sunk(parts) {
  return parts.map((piece) => {
    const geometry = piece.geometry.clone();
    geometry.computeBoundingBox();
    return { ...piece, geometry: geometry.translate(0, FURNITURE.manholeLift - geometry.boundingBox.max.y + FURNITURE.manholeProud, 0) };
  });
}

function placeTrees(kit, placements) {
  const { far, near, ground } = treeParts(kit);
  const litter = ground.length > 0 ? [placeInstances(ground, placements, { range: TREE_LOD.litterRange })] : [];
  return [placeInstances(far, placements, { castShadow: true }), placeInstances(near, placements, { castShadow: true, range: TREE_LOD.cardRange }), ...litter];
}

export function buildFurniture(plan, placed, loaded) {
  const group = new THREE.Group();
  group.add(
    placeInstances(lampParts(), placed.lamps),
    placeInstances(signalParts(), placed.signals),
    ...placeTrees(streetTree(), placed.trees),
    ...placeTrees(TREE_LOOK.grand, placed.grandTrees),
    placeInstances(vendingParts(), placed.vendings, { castShadow: true }),
    ...(loaded.manhole ? [placeInstances(sunk(loaded.manhole), placed.manholes, { range: INSTANCES.groundRange })] : []),
    placeInstances(bushParts(), placed.bushes, { castShadow: true, range: INSTANCES.nearRange }),
    expressway(plan, placed.pillars),
  );
  return group;
}
