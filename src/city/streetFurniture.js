import * as THREE from "three";
import { CITY, FURNITURE, INSTANCES, TREE_LOOK, VENDING_LOOK } from "./cityConfig.js";
import { part, placeInstances } from "./instances.js";
import { segmentsOf } from "./planMath.js";
import { CURVED_LAMP, EXPRESSWAY_LOOK, FURNITURE_METAL, LAMP_SHAPE, SIGNAL_SHAPE, VENDING_SHAPE } from "./furnitureConfig.js";
import { PLANT_SIZES, TREE_LOD } from "./treeConfig.js";
import { litterParts } from "./treeKit.js";
import { plantGrandTrees, plantShrubs, plantStreetTrees } from "./plantPlanting.js";
import { createStrip } from "./ribbon.js";
import { offsetPieces } from "./roadProfile.js";

const metal = new THREE.MeshStandardMaterial({ ...FURNITURE_METAL.metal });
const darkMetal = new THREE.MeshStandardMaterial({ ...FURNITURE_METAL.darkMetal });
const glow = (color, intensity) => new THREE.MeshStandardMaterial({ color, emissive: color, emissiveIntensity: intensity, roughness: FURNITURE_METAL.glowRoughness });

// 見 docs/技術規範.md 第 9 節第 127 條：CITY.lampHeight 個別城市的路燈高；沒設定照舊。
function lampParts() {
  const { lampArm: arm } = FURNITURE;
  const height = CITY.lampHeight ?? FURNITURE.lampHeight;
  const { pole, arm: thick, armDrop, head, headBack, headDrop, light, lightGlow } = LAMP_SHAPE;
  return [
    part(new THREE.CylinderGeometry(pole.top, pole.base, height, pole.sides), metal, [0, height / 2, 0]),
    part(new THREE.BoxGeometry(arm, thick, thick), metal, [arm / 2, height - armDrop, 0]),
    part(new THREE.BoxGeometry(...head), glow(light, lightGlow), [arm - headBack, height - headDrop, 0]),
  ];
}

function armSegment([ax, ay], [bx, by], thick) {
  const length = Math.hypot(bx - ax, by - ay);
  return part(new THREE.BoxGeometry(length, thick, thick).rotateZ(Math.atan2(by - ay, bx - ax)), metal, [(ax + bx) / 2, (ay + by) / 2, 0]);
}

// 見 docs/技術規範.md 第 9 節第 176 條「193 縣道路燈」：桿子到彎臂起點，彎臂四分之一圓往外，燈頭在臂尾。
function curvedLampParts() {
  const height = CITY.lampHeight ?? FURNITURE.lampHeight;
  const { pole, arm: thick, light, lightGlow } = LAMP_SHAPE;
  const { radius, segments, head, headTilt } = CURVED_LAMP;
  const foot = height - radius;
  const joint = (index) => {
    const angle = (index / segments) * (Math.PI / 2);
    return [radius * (1 - Math.cos(angle)), foot + radius * Math.sin(angle)];
  };
  const joints = Array.from({ length: segments + 1 }, (_, index) => joint(index));
  const [tipX, tipY] = joints[segments];
  return [
    part(new THREE.CylinderGeometry(pole.top, pole.base, foot, pole.sides), metal, [0, foot / 2, 0]),
    ...joints.slice(1).map((point, index) => armSegment(joints[index], point, thick)),
    part(new THREE.BoxGeometry(...head).rotateZ(-headTilt), glow(light, lightGlow), [tipX + head[0] / 2, tipY - head[1] / 2, 0]),
  ];
}

// 見 docs/技術規範.md 第 9 節第 94 條：CITY.signalTwoSided 讓號誌燈箱前後兩面都有燈（背面不再是空白黑牌）；沒設定照舊。
function signalParts() {
  const height = FURNITURE.signalHeight;
  const { lens, pole, arm, housing, lamps } = SIGNAL_SHAPE;
  const faces = CITY.signalTwoSided ? [lens.front, -lens.front] : [lens.front];
  const lamp = ({ color, glow: intensity, at }) => faces.map((front) => part(new THREE.CylinderGeometry(lens.radius, lens.radius, lens.depth, lens.sides).rotateX(Math.PI / 2), glow(color, intensity), [at, height, front]));
  return [
    part(new THREE.CylinderGeometry(pole.top, pole.base, height + pole.extra, pole.sides), metal, [0, (height + pole.extra) / 2, 0]),
    part(new THREE.BoxGeometry(arm.length, arm.thick, arm.thick), metal, [arm.length / 2, height + arm.rise, 0]),
    part(new THREE.BoxGeometry(...housing.size), darkMetal, [housing.at, height, 0]),
    ...lamps.flatMap(lamp),
  ];
}

const average = ([low, high]) => (low + high) / 2;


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

function sunk(parts) {
  return parts.map((piece) => {
    const geometry = piece.geometry.clone();
    geometry.computeBoundingBox();
    return { ...piece, geometry: geometry.translate(0, FURNITURE.manholeLift - geometry.boundingBox.max.y + FURNITURE.manholeProud, 0) };
  });
}

// 見 docs/技術規範.md 第 9 節第 145 條「樹穴」：城市設 pitLitter 為 false 時，有樹穴的樹不鋪落葉圓盤；沒設照舊。
const littered = (tree) => CITY.pitLitter !== false || !tree.look?.pit;

// 見 docs/技術規範.md 第 9 節第 154 條「落葉圓盤」：城市設 treeLitter 為 false 時整城不鋪落葉圓盤；沒設照舊。
function litter(placements, crown) {
  if (CITY.treeLitter === false) return [];
  const parts = litterParts(crown);
  return parts.length > 0 && placements.length > 0 ? [placeInstances(parts, placements, { range: TREE_LOD.litterRange })] : [];
}

export function buildFurniture(plan, placed, loaded) {
  const group = new THREE.Group();
  group.add(
    placeInstances(lampParts(), placed.lamps.filter((lamp) => !lamp.curve)),
    placeInstances(curvedLampParts(), placed.lamps.filter((lamp) => lamp.curve)),
    placeInstances(signalParts(), placed.signals),
    ...plantStreetTrees(loaded.plants, placed.trees),
    ...litter(placed.trees.filter(littered), average(FURNITURE.treeCrown)),
    ...plantGrandTrees(loaded.plants, placed.grandTrees),
    ...litter(placed.grandTrees, TREE_LOOK.grand.crown),
    placeInstances(vendingParts(), placed.vendings, { castShadow: true }),
    ...(loaded.manhole ? [placeInstances(sunk(loaded.manhole), placed.manholes, { range: INSTANCES.groundRange })] : []),
    ...plantShrubs(loaded.plants, placed.bushes, PLANT_SIZES.bushScale),
    expressway(plan, placed.pillars),
  );
  return group;
}
