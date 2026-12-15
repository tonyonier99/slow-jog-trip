import * as THREE from "three";
import { pushBox } from "./detailBuffers.js";
import { hash } from "./planMath.js";
import { RAIL_DRESS as R } from "./qijiaochuanLook.js";

const RUST = new THREE.Color(R.rust.color);
const RUST_DARK = new THREE.Color(R.rust.dark);
const FOOT = new THREE.Color(R.foot.color);

function pushFoot(buffers, frame, s, { lift, back, post }) {
  const grow = (R.foot.size - post) / 2;
  const [t0, t1] = [back - grow, back + post + grow];
  pushBox(buffers, frame, [s - grow, s + post + grow], [lift, lift + R.foot.height], [t0, t1], FOOT);
  const { proud, footHeight } = R.rust;
  pushBox(buffers, frame, [s - proud, s + post + proud], [lift + R.foot.height, lift + R.foot.height + footHeight], [back - proud, back + post + proud], RUST_DARK);
}

function pushSpot(buffers, frame, s, y, { back, bar }, seed) {
  const [shortest, longest] = R.rust.spotLength;
  const length = shortest + hash(seed, R.salts.length) * (longest - shortest);
  const { proud } = R.rust;
  pushBox(buffers, frame, [s, s + length], [y - bar - proud, y + proud], [back - proud, back + bar + proud], RUST);
}

export function pushRailDress(buffers, frame, length, rail, seed) {
  const { postStep, height, mid } = rail;
  for (let s = 0, index = 0; s < length; s += postStep, index += 1) {
    pushFoot(buffers, frame, s, rail);
    [height, height * mid].forEach((y, row) => {
      const key = seed * 97 + index * 3 + row;
      if (hash(key, R.salts.spot) < R.rust.spotShare) pushSpot(buffers, frame, s + hash(key, R.salts.place) * Math.max(0, postStep - R.rust.spotLength[1]), y, rail, key);
    });
  }
}
