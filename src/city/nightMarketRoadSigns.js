import * as THREE from "three";
import { pushBox } from "./detailBuffers.js";

// 規則見 docs/技術規範.md 第 9 節第 201 條「路名牌」。
const STEEL = new THREE.Color(0x9a9ea1);
const GREEN = new THREE.Color(0x0f6237);

export function pushRoadSigns(parts, { posts, look }) {
  posts.forEach(({ at, pole, plates }) => {
    const upright = { origin: at, along: [1, 0], out: [0, 1] };
    if (pole) pushBox(parts.body, upright, [-look.post, look.post], [0, pole], [-look.post, look.post], STEEL);
    plates.forEach(({ name, along }, index) => {
      const frame = { origin: at, along: [-along[1], along[0]], out: along };
      const y = [look.low - index * look.step, look.low - index * look.step + look.wide / 2];
      const t = [look.gap, look.gap + look.wide];
      pushBox(parts.body, frame, [-look.thick, look.thick], y, t, GREEN);
      parts.write({ frame, s: 0, y, t, thick: look.thick * 2, cell: parts.signs.road(name), lit: 0 });
    });
  });
}
