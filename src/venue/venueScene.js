import { veilInside } from "./schoolFine.js";
import { SCHOOL_FINE } from "./schoolFrontConfig.js";
import { assemble, posed } from "../city/landmarkParts.js";
import { buildVenueGround } from "./venueGround.js";
import { kitPieces } from "./venueKit.js";
import { createFists } from "./athleteHits.js";
import { createAthletes } from "./athletes.js";
import { bendOf, nameAt } from "./trackGuide.js";
import { freeStartOf, startOf } from "./venueLayout.js";
import { createFloods } from "./venueFloods.js";
import { createVenueMaterials, quietNets } from "./venueMaterials.js";
import { buildPalms, createPalmGrove } from "./palmLod.js";
import { arcPieces, standPieces } from "./venueStands.js";
import { landmarkPieces } from "./campusLandmarks.js";
import { buildLandmarkGreens } from "./landmarkGreens.js";
import { buildSurrounds, wallPieces } from "./venueSurrounds.js";
import { propPieces } from "./fieldProps.js";
import { kerbPieces, trackDetail } from "./trackDetail.js";
import { createGrabbables, shelfPieces } from "./grabbables.js";
import { buildGroundLook } from "./groundLook.js";
import { createStandGrime } from "./standGrime.js";
import { buildVista } from "./venueVista.js";
import { contactShade } from "./contactShade.js";
import { CITY } from "../city/cityConfig.js";
import { buildFlowerBeds, hasFlowerBeds } from "./flowerBeds.js";
import { lidePieces } from "./fieldYard.js";
import { edgePieces } from "./edgeParts.js";
import { buildEdgeGround } from "./edgeBuild.js";
import { buildCampusGates } from "./campusGates.js";
import { LOW_MATERIALS } from "./edgeConfig.js";
import { QUALITY } from "../quality.js";
import { withShadowProxy } from "../city/shadowProxy.js";
import { sightScreens } from "./sightScreens.js";
import { screenCull } from "./screenCull.js";
import { buildStandChairs } from "./standChairs.js";

const set = (pieces, { x, z, yaw }) => pieces.map((item) => posed(item, { yaw, at: [x, 0, z] }));

const groundedPieces = (layout) => [
  ...layout.kit.flatMap((item) => set(kitPieces(item), item)),
  ...layout.props.flatMap((item) => set(propPieces(item), item)),
  ...layout.things.shelves.flatMap((shelf) => set(shelfPieces(), shelf)),
];

function structures(layout, textures, plan, grounded) {
  const pieces = [
    ...plan.landmarks.flatMap(landmarkPieces),
    ...wallPieces(plan),
    ...edgePieces(plan.edge, CITY.venue),
    ...(layout.venue.lide ? lidePieces() : []),
    ...layout.stands.flatMap((stand) => set(standPieces(stand), stand)),
    ...layout.arcs.flatMap((arc) => arcPieces(layout.track, arc)),
    ...grounded,
    ...kerbPieces(layout.track),
  ];
  const kept = QUALITY.id === "low" ? pieces.map((item) => (LOW_MATERIALS[item.material] ? { ...item, material: LOW_MATERIALS[item.material] } : item)) : pieces;
  return veilInside(withShadowProxy(quietNets(assemble(kept, createVenueMaterials(textures, kept))), { tiled: Boolean(CITY.venueShadowTiles) }), SCHOOL_FINE[CITY.venue]?.veil);
}

export function createVenue(layout, textures, squad, plan, plants, terrain = null) {
  const screens = sightScreens(plan, layout.venue.screens, layout.venue.screenHalls);
  const athletes = createAthletes(layout, squad, screens);
  const floods = createFloods(layout.glows, layout.track.world(0, 0));
  const fists = createFists();
  const things = createGrabbables(layout.things);
  const grounded = groundedPieces(layout);
  const built = structures(layout, textures, plan, grounded);
  const hiding = screenCull([built], screens);
  const grove = QUALITY.id === "low" ? { group: buildPalms(layout.palms, layout.coconuts), follow: () => {} } : createPalmGrove(layout.palms, layout.coconuts);

  function update(player, dt, hands, arms, sight) {
    floods.follow(player);
    grove.follow(player);
    hiding.update(sight.eyePoint());
    const { thrown, bumps } = things.update(player, dt, hands, arms);
    const blows = athletes.update(player, dt, [...fists(hands, arms, player, dt), ...thrown], sight);
    things.struck(blows.map((blow) => blow.by).filter(Boolean));
    return { blows: blows.map((blow) => blow.kind), bumps };
  }

  return Object.freeze({
    layout,
    floods,
    parts: [buildVenueGround(layout.venue, layout.track, textures), buildSurrounds(plan, plants, textures), buildEdgeGround(plan.edge, textures, plants), trackDetail(layout), built, contactShade(grounded), buildLandmarkGreens(plan, plants), createStandGrime(layout.stands), buildStandChairs(layout.stands), athletes.group, things.group, floods.group, buildGroundLook(layout, textures, plan), buildVista(CITY.venue, terrain, { plan, textures, walkable: CITY.walkBeyond ?? [] }), grove.group, buildCampusGates(CITY.venue, textures, plants), ...(hasFlowerBeds(CITY.venue) ? [buildFlowerBeds(CITY.venue)] : [])],
    start: startOf(layout),
    freeStart: (taken) => freeStartOf(layout, taken),
    athletes,
    movers: [athletes.group, things.group],
    update,
    bendOf: bendOf(layout.track),
    nameAt: nameAt(layout.track),
  });
}
