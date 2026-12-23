import { strainNow } from "../street/strain.js";
import { STRAIN } from "../street/streetConfig.js";

const SPREAD = 0.618034;
const people = new WeakMap();
let enrolled = 0;

export function enroll(model) {
  people.set(model, { order: (enrolled * SPREAD) % 1, benched: false, distance: 0 });
  enrolled += 1;
}

export const present = (model) => !people.get(model)?.benched;

export function attend(model, distance, onScreen) {
  const person = people.get(model);
  if (!person) return true;
  const benched = onScreen ? person.benched : person.order >= strainNow().crowd;
  if (benched !== person.benched || distance !== person.distance) people.set(model, { ...person, benched, distance });
  return !benched;
}

export function waits(model, owed) {
  const { restSeconds } = strainNow();
  return restSeconds > 0 && owed < restSeconds && (people.get(model)?.distance ?? 0) > STRAIN.restBeyond;
}
