import * as THREE from "three";
import { NAME_TAGS } from "./netConfig.js";

const DEPTH_ORDER = 100000;

export function createNameTags(layer) {
  const tags = new Map();
  const spot = new THREE.Vector3();

  function tagFor(id) {
    if (!tags.has(id)) {
      const tag = document.createElement("span");
      tag.className = "name-tag";
      layer.append(tag);
      tags.set(id, tag);
    }
    return tags.get(id);
  }

  function place(tag, camera, at) {
    const { lift, reachMeters, fadeFromMeters, shrinkFromMeters, smallest } = NAME_TAGS;
    spot.copy(at).setY(at.y + lift);
    const away = camera.position.distanceTo(spot);
    const ahead = -spot.clone().applyMatrix4(camera.matrixWorldInverse).z;
    tag.hidden = ahead <= camera.near || away > reachMeters;
    if (tag.hidden) return;
    spot.project(camera);
    const [x, y] = [(spot.x * 0.5 + 0.5) * window.innerWidth, (0.5 - spot.y * 0.5) * window.innerHeight];
    const size = THREE.MathUtils.clamp(shrinkFromMeters / away, smallest, 1);
    tag.style.transform = `translate(${x.toFixed(1)}px, ${y.toFixed(1)}px) translate(-50%, -100%) scale(${size.toFixed(3)})`;
    tag.style.opacity = THREE.MathUtils.clamp((reachMeters - away) / (reachMeters - fadeFromMeters), 0, 1).toFixed(2);
    tag.style.zIndex = String(Math.round(DEPTH_ORDER - away * 10));
  }

  return function show(camera, people) {
    [...tags.keys()].filter((id) => !people.some((one) => one.id === id)).forEach((id) => {
      tags.get(id).remove();
      tags.delete(id);
    });
    people.forEach(({ id, name, at, self }) => {
      const tag = tagFor(id);
      if (tag.textContent !== name) tag.textContent = name;
      tag.classList.toggle("self", self);
      place(tag, camera, at);
    });
  };
}
