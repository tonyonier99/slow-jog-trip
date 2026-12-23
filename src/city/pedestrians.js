import * as THREE from "three";
import { PEDESTRIANS } from "../config.js";
import { loadCharacter } from "../people/character.js";
import { catchUp, placeBody } from "../people/farBody.js";
import { paceOf } from "../people/manner.js";
import { PHONE } from "../people/mannerConfig.js";
import { benchSeats } from "./benchSeats.js";
import { footingAt } from "./groundHeight.js";
import { CITY } from "./cityConfig.js";
import { findRoute, partyKinds, placeOf, spotOf, walked, walkways, waysAround } from "./parties.js";
import { createBody, mannerOf, turnOf } from "./pedestrianBody.js";
import { PARTIES, SEAT } from "./partyConfig.js";
import { QUALITY } from "../quality.js";

const CROWD = Object.freeze({ ...PEDESTRIANS, ...(CITY.pedestrianCrowd ?? {}) });
const WALKER_COUNT = Math.ceil((CITY.pedestrianCount?.[QUALITY.id] ?? CROWD.count) * QUALITY.walkers);
const SHADOW = Object.freeze({ within: CITY.pedestrianShadow?.within ?? PEDESTRIANS.shadowWithin, behind: CITY.pedestrianShadow?.behind ?? PEDESTRIANS.shadowBehind });

function castsShadow(model, player) {
  const [dx, dz] = [model.position.x - player.x, model.position.z - player.z];
  const ahead = -dx * Math.sin(player.yaw) - dz * Math.cos(player.yaw);
  return Math.hypot(dx, dz) <= SHADOW.within && ahead > -SHADOW.behind;
}

function hidden(party) {
  party.bodies.forEach(({ model }) => { model.visible = false; });
  return { ...party, route: null };
}

function shown(body, spot, seated, { player, sight, dt }) {
  const { model, look, mixer, act, prop } = body;
  const reach = seated ? SEAT.forward : 0;
  model.position.set(spot.x + Math.sin(spot.yaw) * reach, footingAt(spot.x, spot.z) + body.lift, spot.z + Math.cos(spot.yaw) * reach);
  model.rotation.y = spot.yaw;
  const seen = placeBody(look, model, sight, castsShadow(model, player));
  const seconds = body.seconds + dt;
  if (seen && act) act(seconds);
  if (prop) prop.visible = seen && sight.distanceTo(model.position) < PHONE.within;
  return { ...body, seconds, owed: catchUp(mixer, body.owed + dt, seen) };
}

const gone = ({ route }, player) => {
  if (!route) return true;
  const { x, z } = spotOf(route);
  return Math.hypot(x - player.x, z - player.z) > PEDESTRIANS.despawn;
};

function stepped(party, setting) {
  const { player, dt } = setting;
  const current = gone(party, player) ? findRoute(party, setting) : party.route;
  if (!current) return hidden(party);
  const route = walked(current, party.pace, player, dt);
  return { ...party, route, bodies: party.bodies.map((body, index) => shown(body, placeOf(party.kind, route, index), Boolean(route.seat), setting)) };
}

const seatsFor = (seats, kinds, index) => {
  if (kinds[index] !== "sit") return [];
  const sitters = kinds.flatMap((kind, at) => (kind === "sit" ? [at] : []));
  return seats.filter((_, at) => at % sitters.length === sitters.indexOf(index));
};

function createParty(kind, seats, characters, group) {
  const manners = characters.map(mannerOf);
  const pace = paceOf(manners[0], Math.random());
  const turn = turnOf();
  return { kind, seats, pace, route: null, bodies: characters.map((character, index) => createBody(character, group, { kind, pace, manner: manners[index], turn: { ...turn, first: index === 0 } })) };
}

async function castParties(troupe, group, seats) {
  const results = await Promise.allSettled((await troupe).map(loadCharacter));
  const characters = results.filter((result) => result.status === "fulfilled").map((result) => result.value);
  const kinds = characters.length === 0 ? [] : partyKinds(WALKER_COUNT, seats.length > 0);
  const starts = kinds.map((_, index) => kinds.slice(0, index).reduce((sum, kind) => sum + PARTIES.sizes[kind], 0));
  const parties = kinds.map((kind, index) => createParty(kind, seatsFor(seats, kinds, index), Array.from({ length: PARTIES.sizes[kind] }, (_, member) => characters[(starts[index] + member) % characters.length]), group));
  const failed = results.filter((result) => result.status === "rejected");
  return { parties, trouble: failed.length > 0 ? new Error(`有 ${failed.length} 位路人沒載入（${failed[0].reason.message}）`) : null };
}

export function createPedestrians(plan, probe, troupe, { always = false } = {}) {
  const group = new THREE.Group();
  const own = walkways(plan);
  const seats = benchSeats(plan);
  const extras = new Map();
  let ways = own;
  let parties = [];
  let around = [];
  let sinceLook = Infinity;
  const ready = (ways.length === 0 && !always ? Promise.resolve({ parties: [], trouble: null }) : castParties(troupe, group, seats)).then((cast) => {
    parties = cast.parties;
    if (cast.trouble) throw cast.trouble;
  });
  return {
    group,
    ready,
    setExtra(key, list) {
      if (list && list.length > 0) extras.set(key, list);
      else extras.delete(key);
      ways = [...own, ...[...extras.values()].flat()];
      sinceLook = Infinity;
    },
    update(player, dt, sight) {
      if (parties.length === 0) return;
      sinceLook += dt;
      if (sinceLook >= PEDESTRIANS.lookSeconds) {
        around = waysAround(ways, player, CROWD.spawnFar);
        sinceLook = 0;
      }
      const fresh = parties.every((party) => gone(party, player));
      const setting = { ways: around, player, probe, crowd: CROWD, sight, fresh, dt };
      parties = parties.map((party) => stepped(party, setting));
    },
  };
}
