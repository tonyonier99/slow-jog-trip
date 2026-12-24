import * as THREE from "three";
import { placeInstances } from "../city/instances.js";
import { posed } from "../city/landmarkParts.js";
import { buildClutter } from "../city/streetClutter.js";
import { PINE } from "./perimeterConfig.js";
import { treeParts } from "../city/treeKit.js";
import { PLANT_SIZES, TREE_LOD } from "../city/treeConfig.js";
import { plantHedges, plantShrubs } from "../city/plantPlanting.js";
import { gatePieces, rackPieces, shedPieces } from "./perimeterParts.js";
import { hedgeBodies } from "./hedgeBody.js";

const set = (pieces, { x, z, yaw }) => pieces.map((item) => posed(item, { yaw, at: [x, 0, z] }));

export function perimeterPieces(perimeter) {
  if (!perimeter) return [];
  return [
    ...perimeter.gates.flatMap((gate) => set(gatePieces(gate), gate)),
    ...(perimeter.shed ? set(shedPieces(), perimeter.shed) : []),
    ...perimeter.racks.flatMap((rack) => set(rackPieces(rack.slots), rack)),
  ];
}

export function buildPerimeterPlants(perimeter, plants) {
  const group = new THREE.Group();
  if (!perimeter) return group;
  const planted = [...plantShrubs(plants, perimeter.shrubs, PLANT_SIZES.gateShrubScale), ...plantHedges(plants, perimeter.hedges)];
  if (planted.length > 0) group.add(...planted);
  const bodies = hedgeBodies(perimeter.hedges);
  if (bodies) group.add(bodies);
  if (perimeter.bikes.length > 0) group.add(buildClutter({ bicycle: perimeter.bikes }, {}));
  if (perimeter.pines.length > 0) {
    const { far, near } = treeParts(PINE.kit);
    group.add(placeInstances(far, perimeter.pines, { castShadow: true }), placeInstances(near, perimeter.pines, { castShadow: true, range: TREE_LOD.cardRange }));
  }
  return group;
}
