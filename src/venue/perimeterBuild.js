import * as THREE from "three";
import { INSTANCES } from "../city/cityConfig.js";
import { createFoliageMaterial, leafBlob } from "../city/foliage.js";
import { part, placeInstances } from "../city/instances.js";
import { posed } from "../city/landmarkParts.js";
import { buildClutter } from "../city/streetClutter.js";
import { HEDGE } from "./perimeterConfig.js";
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

function leafParts() {
  const { width, blob } = HEDGE;
  return [part(leafBlob(width / 2, blob.squash), createFoliageMaterial(), [0, blob.lift, 0], true)];
}

export function buildPerimeterPlants(perimeter) {
  const group = new THREE.Group();
  if (!perimeter) return group;
  group.add(placeInstances(leafParts(), [...perimeter.blobs, ...perimeter.shrubs], { castShadow: true, range: INSTANCES.nearRange }));
  const bodies = hedgeBodies(perimeter.hedges);
  if (bodies) group.add(bodies);
  if (perimeter.bikes.length > 0) group.add(buildClutter({ bicycle: perimeter.bikes }, {}));
  return group;
}
