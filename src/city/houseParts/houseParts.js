import * as THREE from "three";
import { afterScene } from "../../afterScene.js";
import { QUALITY } from "../../quality.js";
import { HOUSE_PARTS_ON, PARTS } from "./partConfig.js";
import { createGrime, grimeBlock } from "./grimeField.js";
import { createPanes, paneBlock } from "./paneField.js";
import { createPartField } from "./partField.js";
import { loadParts } from "./partStock.js";

const NOTHING = Object.freeze({ group: null, follow() {} });
const FIXED = "fixed";

function createSync({ parts, panes, grime }, store) {
  const shown = new Map();
  function next() {
    const gone = [...shown.keys()].find((key) => !store.cells.has(key));
    if (gone !== undefined) {
      parts.remove(shown.get(gone).pieces);
      return shown.delete(gone);
    }
    const [key, cell] = [...store.cells].find(([name]) => !shown.has(name)) ?? [];
    if (key === undefined) return false;
    shown.set(key, { pieces: parts.add(cell.spots), panes: paneBlock(cell.panes), marks: grimeBlock(cell.marks) });
    return true;
  }
  return () => {
    if (!next()) return false;
    const blocks = [...shown.values()];
    panes.show(blocks.map((block) => block.panes));
    grime.show(blocks.map((block) => block.marks));
    return true;
  };
}

async function made(group, store, warm) {
  await afterScene();
  const stock = await loadParts();
  const fields = { parts: createPartField(stock, PARTS.reach[QUALITY.tier] ?? PARTS.reach.high), panes: createPanes(stock.panes), grime: createGrime(stock.grime) };
  const ready = new THREE.Group().add(fields.parts.group, fields.panes.mesh, fields.grime.mesh);
  await warm(ready);
  group.add(...ready.children);
  return { follow: fields.parts.follow, sync: createSync(fields, store) };
}

export function createHouseParts({ dressed, store, warm, redraw, report }) {
  if (dressed.length > 0) store.set(FIXED, dressed);
  if (QUALITY.id === "low" || (dressed.length === 0 && !HOUSE_PARTS_ON)) return NOTHING;
  const group = Object.assign(new THREE.Group(), { name: "house-parts" });
  let live = null;
  made(group, store, warm).then((done) => {
    live = done;
  }).catch((error) => report(`街屋零件沒有出來（${error.message}）`));
  return Object.freeze({
    group,
    follow(eye) {
      if (!live) return;
      if (live.sync()) redraw();
      live.follow(eye);
    },
  });
}
