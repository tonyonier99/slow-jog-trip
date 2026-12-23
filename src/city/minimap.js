import { CITY, MINIMAP } from "./cityConfig.js";

const RAD_TO_DEG = 180 / Math.PI;

function dotsIn(frame) {
  const dots = [];
  return (spots) => {
    while (dots.length < spots.length) {
      const dot = document.createElement("span");
      dot.className = "map-dot";
      frame.append(dot);
      dots.push(dot);
    }
    dots.forEach((dot, index) => {
      dot.hidden = index >= spots.length;
      if (!dot.hidden) dot.style.transform = `translate(${spots[index][0]}px, ${spots[index][1]}px)`;
    });
  };
}

const SVG = "http://www.w3.org/2000/svg";

// 見 docs/技術規範.md 第 9 節第 200 條「小地圖」。
function drawRoute(map, route, side, toMap) {
  if (!route) return [];
  const layer = document.createElementNS(SVG, "svg");
  layer.id = "minimap-route";
  layer.setAttribute("width", side);
  layer.setAttribute("height", side);
  const points = route.points.map(([x, z]) => toMap(x, z).join(",")).join(" ");
  layer.append(...["route-edge", "route-line"].map((name) => {
    const line = document.createElementNS(SVG, "polygon");
    line.setAttribute("class", name);
    line.setAttribute("points", points);
    return line;
  }));
  map.after(layer);
  return [layer];
}

export function createMinimap({ size: planSize, centre: [cx, cz] }, route) {
  const box = document.getElementById("minimap");
  const map = document.getElementById("minimap-map");
  const arrow = document.getElementById("minimap-arrow");
  const street = document.getElementById("minimap-street");
  const side = planSize * MINIMAP.pixelsPerMeter;
  map.src = CITY.mapUrl;
  map.style.width = `${side}px`;
  map.style.height = `${side}px`;
  document.getElementById("minimap-credit").textContent = CITY.attribution;
  box.hidden = false;
  const toMap = (x, z) => [(x - cx + planSize / 2) * MINIMAP.pixelsPerMeter, (z - cz + planSize / 2) * MINIMAP.pixelsPerMeter];
  const sheets = [map, ...drawRoute(map, route, side, toMap)];
  const showDots = dotsIn(map.parentElement);
  return {
    update(player, streetName, others) {
      const [x, y] = toMap(player.x, player.z);
      sheets.forEach((sheet) => { sheet.style.transform = `translate(${-x}px, ${-y}px)`; });
      arrow.style.transform = `translate(-50%, -50%) rotate(${-player.yaw * RAD_TO_DEG}deg)`;
      street.textContent = streetName;
      showDots(others.map((other) => [(other.x - player.x) * MINIMAP.pixelsPerMeter, (other.z - player.z) * MINIMAP.pixelsPerMeter]));
    },
  };
}
