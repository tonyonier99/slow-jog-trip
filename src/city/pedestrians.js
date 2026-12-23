import * as THREE from "three";
import { PEDESTRIANS } from "../config.js";
import { loadCharacter, troublesOf } from "../people/character.js";
import { catchUp, placeBody } from "../people/farBody.js";
import { loadCarry, showCarry } from "../people/carry.js";
import { paceOf } from "../people/manner.js";
import { PHONE } from "../people/mannerConfig.js";
import { benchSeats } from "./benchSeats.js";
import { footingAt } from "./groundHeight.js";
import { CITY } from "./cityConfig.js";
import { findRoute, partyKinds, placeOf, spotOf, walked, walkways, waysAround } from "./parties.js";
import { createBody, outfitOf, turnOf } from "./pedestrianBody.js";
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
  const { model, look, mixer, act, prop, carried } = body;
  const reach = seated ? SEAT.forward : 0;
  model.position.set(spot.x + Math.sin(spot.yaw) * reach, footingAt(spot.x, spot.z) + body.lift, spot.z + Math.cos(spot.yaw) * reach);
  model.rotation.y = spot.yaw;
  const casts = castsShadow(model, player);
  const seen = placeBody(look, model, sight, casts);
  showCarry(carried, seen, sight.distanceTo(model.position), casts);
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
  const { player, dt, night, blocks } = setting;
  if (night && party.sunny) return hidden(party);
  const current = gone(party, player) ? findRoute(party, setting) : party.route;
  if (!current) return hidden(party);
  const route = walked(current, party.pace, player, dt, blocks);
  return { ...party, route, bodies: party.bodies.map((body, index) => shown(body, placeOf(party.kind, route, index), Boolean(route.seat), setting)) };
}

const seatsFor = (seats, kinds, index) => {
  if (kinds[index] !== "sit") return [];
  const sitters = kinds.flatMap((kind, at) => (kind === "sit" ? [at] : []));
  return seats.filter((_, at) => at % sitters.length === sitters.indexOf(index));
};

function createParty(kind, seats, characters, group, carry) {
  const outfits = characters.map((character) => outfitOf(character, kind, carry));
  const pace = paceOf(outfits[0].manner, Math.random());
  const turn = turnOf();
  return { kind, seats, pace, route: null, bodies: characters.map((character, index) => createBody(character, group, { kind, pace, outfit: outfits[index], turn: { ...turn, first: index === 0 }, carry })), sunny: outfits.some(({ loadout }) => loadout.held?.item === "umbrella") };
}

async function castParties(troupe, group, seats) {
  const [carried, ...results] = await Promise.allSettled([loadCarry(), ...(await troupe).map(loadCharacter)]);
  const carry = carried.status === "fulfilled" ? carried.value : null;
  const characters = results.filter((result) => result.status === "fulfilled").map((result) => result.value);
  const kinds = characters.length === 0 ? [] : partyKinds(WALKER_COUNT, seats.length > 0);
  const starts = kinds.map((_, index) => kinds.slice(0, index).reduce((sum, kind) => sum + PARTIES.sizes[kind], 0));
  const parties = kinds.map((kind, index) => createParty(kind, seatsFor(seats, kinds, index), Array.from({ length: PARTIES.sizes[kind] }, (_, member) => characters[(starts[index] + member) % characters.length]), group, carry));
  const failed = troublesOf(results);
  const missing = failed.length > 0 ? new Error(`有 ${failed.length} 位路人沒照原樣載入（${failed[0].message}）`) : null;
  return { parties, trouble: missing ?? (carried.status === "rejected" ? carried.reason : null) };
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
  let night = false;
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
    setNight(level) {
      night = level > 0;
    },
    spots: () => parties.flatMap(({ route, bodies }) => (route ? bodies.map(({ model }) => ({ x: model.position.x, z: model.position.z, walker: true })) : [])),
    update(player, dt, sight, { blocks = null, busy = null } = {}) {
      if (parties.length === 0) return;
      sinceLook += dt;
      if (sinceLook >= PEDESTRIANS.lookSeconds) {
        around = waysAround(ways, player, CROWD.spawnFar);
        sinceLook = 0;
      }
      const fresh = parties.every((party) => gone(party, player));
      const setting = { ways: around, player, probe, crowd: CROWD, sight, fresh, dt, night, blocks, busy };
      parties = parties.map((party) => stepped(party, setting));
    },
  };
}
