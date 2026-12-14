import { LANDMARKS } from "../landmarkConfig.js";
import { hash, insideRing, openRing, ringArea, ringCenter } from "../planMath.js";

const RULES = Object.freeze({
  skipUses: Object.freeze(["cathedral", "church", "chapel", "place_of_worship", "religious", "synagogue", "mosque", "shelter", "roof", "shed", "bridge", "houseboat", "kiosk", "hut", "garage", "garages", "parking", "parking_entrance", "ticket", "bicycle", "service"]),
  sacredName: /Cathédrale|Église|Eglise|Temple|Chapelle|Synagogue|Mosquée|Basilique/,
  landmarkNames: Object.freeze(LANDMARKS.strasbourg.map((landmark) => landmark.name)),
  timberMaxArea: 900,
  gableMaxEdge: 13,
  rollSalt: 811,
  grandeIle: Object.freeze([[-800, -250], [-330, -600], [100, -615], [300, -525], [440, -330], [500, -150], [420, -40], [350, 40], [180, 110], [40, 220], [-120, 300], [-260, 315], [-560, 215], [-800, 60]]),
  petiteFrance: Object.freeze([[-830, -60], [-600, -60], [-540, -30], [-440, 0], [-420, 140], [-470, 250], [-650, 250], [-830, 180]]),
  cathedral: Object.freeze([[-185, -185], [205, -185], [205, 165], [-185, 165]]),
  neustadt: Object.freeze({ north: -560, westLimit: -360, east: 380, eastNorth: -380 }),
});

export const STREETS = Object.freeze({
  quai: Object.freeze(["Quai des Bateliers", "Quai Saint-Nicolas", "Quai Saint-Thomas", "Quai Finkwiller", "Quai Charles Frey", "Quai des Pêcheurs", "Quai de Paris", "Quai Desaix", "Quai Kléber", "Quai au Sable", "Quai du Woerthel", "Quai Sainte-Attale", "Quai Schoepflin", "Quai Lezay Marnésia", "Quai de la Petite France", "Quai des Moulins", "Rue du Bain Finkwiller", "Place du Marché aux Poissons", "Rue de la Douane", "Rue des Bateliers", "Place des Bateliers"]),
  grandeRue: Object.freeze(["Place de la Cathédrale", "Rue Mercière", "Rue des Hallebardes", "Grand'Rue", "Rue des Grandes Arcades", "Place Kléber", "Place Gutenberg", "Rue Gutenberg", "Rue du Dôme", "Rue du Vieux Marché aux Poissons", "Rue des Serruriers", "Rue du 22 Novembre", "Place du Temple Neuf", "Rue du Temple Neuf", "Rue de la Mésange", "Place Broglie", "Rue du Vieux Marché aux Vins", "Place du Marché aux Cochons de Lait", "Rue du Maroquin", "Rue des Orfèvres", "Place de l'Homme de Fer", "Rue de la Division Leclerc", "Place Saint-Thomas", "Rue des Juifs", "Rue des Frères", "Place du Château", "Rue de la Nuée Bleue"]),
});

const centerOf = (source) => ringCenter(openRing(source.ring));
const areaOf = (source) => ringArea(openRing(source.ring));
const inside = (ring) => (source) => insideRing(...centerOf(source), ring);

function longestEdge(source) {
  const ring = openRing(source.ring);
  return Math.max(...ring.map(([x, z], index) => Math.hypot(ring[(index + 1) % ring.length][0] - x, ring[(index + 1) % ring.length][1] - z)));
}

export const rollOf = (source) => {
  const [x, z] = centerOf(source);
  return hash(Math.round(x * 10) + Math.round(z * 7) * 3, RULES.rollSalt);
};
export const isOrdinary = (source) => !RULES.skipUses.includes(source.use) && !RULES.sacredName.test(source.name ?? "") && !RULES.landmarkNames.includes(source.name);
export const isHouse = (source) => isOrdinary(source) && areaOf(source) <= RULES.timberMaxArea;
export const narrowFront = (source) => longestEdge(source) <= RULES.gableMaxEdge;
export const inGrandeIle = inside(RULES.grandeIle);
export const inPetiteFrance = inside(RULES.petiteFrance);
export const inCathedralQuarter = inside(RULES.cathedral);
export const isKammerzell = (source) => source.name === "La Maison Kammerzell";

export function inNeustadt(source) {
  const [x, z] = centerOf(source);
  const { north, westLimit, east, eastNorth } = RULES.neustadt;
  return (z < north && x > westLimit) || (x > east && z < eastNorth);
}
