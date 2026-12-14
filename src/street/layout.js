import * as THREE from "three";
import { createBuilding } from "./building.js";
import { dropWires, gutterCovers } from "./extras.js";
import { localeFor } from "./locale.js";
import { box, createRandom } from "./mesh.js";
import { bakedChunk } from "./occlusion.js";
import { roadMarkings, trafficMirror, utilityPole, wiresBetween } from "./props.js";
import { STREET } from "./streetConfig.js";

const STYLES = Object.freeze(["traditional", "shutter", "glass", "glass", "shutter"]);
const END_WALL = Object.freeze({ floors: 4, depth: 10 });
const CHUNK_LENGTH = 26;
const SETBACKS = Object.freeze([0, 0, 0, 0.25, 0.5]);
const GROUND_PAD = Object.freeze({ width: 60, drop: 0.02 });

const frontX = STREET.roadWidth / 2 + STREET.gutterWidth;

function ground(mats, random) {
  const group = new THREE.Group();
  const totalLength = STREET.length + STREET.endPadding * 4;
  const centerZ = -STREET.length / 2;
  group.add(box(mats.asphalt, [STREET.roadWidth, STREET.roadThickness, totalLength], [0, -STREET.roadThickness / 2, centerZ]));
  [-1, 1].forEach((side) => {
    const x = side * (STREET.roadWidth / 2 + STREET.gutterWidth / 2);
    group.add(gutterCovers(mats, random, x, centerZ + totalLength / 2, centerZ - totalLength / 2));
  });
  return group;
}

function groundPad(mats) {
  const totalLength = STREET.length + STREET.endPadding * 4;
  return box(mats.concrete, [GROUND_PAD.width, STREET.roadThickness, totalLength], [0, -STREET.roadThickness / 2 - GROUND_PAD.drop, -STREET.length / 2]);
}

function randomSpec(mats, random, locale) {
  const style = random.pick(STYLES);
  const planksWall = mats.walls[mats.walls.length - 1];
  return {
    style,
    width: random.range(STREET.lot.minWidth, STREET.lot.maxWidth),
    depth: random.range(STREET.lot.minDepth, STREET.lot.maxDepth),
    floors: style === "traditional" ? 2 : Math.floor(random.range(2, 5)),
    wall: style === "traditional" ? random.pick([planksWall, mats.walls[0], mats.walls[2]]) : random.pick(mats.walls.slice(0, -1)),
    shop: random.pick(locale.shops),
    locale,
    clutter: true,
  };
}

function buildingRow(mats, random, side, locale) {
  const rowId = side < 0 ? "left" : "right";
  const row = new THREE.Group();
  let group = new THREE.Group();
  let chunkStart = STREET.endPadding;
  let cursor = STREET.endPadding;
  while (cursor > -(STREET.length + STREET.endPadding)) {
    const spec = randomSpec(mats, random, locale);
    const building = createBuilding(spec, mats, random);
    building.position.set(side * (frontX + random.pick(SETBACKS)), 0, cursor - spec.width / 2);
    building.rotation.y = (-side * Math.PI) / 2;
    group.add(building);
    cursor -= spec.width + random.range(STREET.lot.minGap, STREET.lot.maxGap);
    if (chunkStart - cursor > CHUNK_LENGTH) {
      row.add(bakedChunk(group, `${rowId}_${row.children.length}`));
      group = new THREE.Group();
      chunkStart = cursor;
    }
  }
  row.add(bakedChunk(group, `${rowId}_${row.children.length}`));
  return row;
}

function poles(mats) {
  const group = new THREE.Group();
  const x = -(STREET.roadWidth / 2 - STREET.poleInset);
  const positions = [];
  for (let z = -6; z > -STREET.length; z -= STREET.poleSpacing) positions.push({ x, z });
  positions.forEach((position, index) => {
    const pole = utilityPole(mats, index % 2 === 0);
    pole.position.set(position.x, 0, position.z);
    group.add(pole);
    if (index > 0) group.add(wiresBetween(mats, positions[index - 1], position));
    group.add(dropWires(mats, position, frontX));
  });
  return group;
}

function endWall(mats, random, z, facing, locale) {
  const spec = { style: "glass", width: STREET.roadWidth * 5, depth: END_WALL.depth, floors: END_WALL.floors, wall: mats.walls[4], shop: random.pick(locale.shops), locale, clutter: false };
  const wall = createBuilding(spec, mats, random);
  wall.position.set(0, 0, z);
  wall.rotation.y = facing;
  return wall;
}

export function buildStreet(mats) {
  const random = createRandom(STREET.seed);
  const locale = localeFor(STREET.country);
  const street = new THREE.Group();
  street.add(groundPad(mats), bakedChunk(ground(mats, random), "ground"), roadMarkings(mats, locale), bakedChunk(poles(mats), "poles"));
  street.add(buildingRow(mats, random, -1, locale), buildingRow(mats, random, 1, locale));
  street.add(bakedChunk(endWall(mats, random, -(STREET.length + STREET.endPadding * 1.5), 0, locale), "end_far"));
  street.add(bakedChunk(endWall(mats, random, STREET.endPadding * 1.5, Math.PI, locale), "end_near"));

  const mirror = trafficMirror(mats);
  mirror.position.set(STREET.roadWidth / 2 - 0.1, 0, -STREET.length / 2 + 3);
  mirror.rotation.y = -Math.PI / 3;
  street.add(mirror);
  return street;
}
