import { hash } from "../planMath.js";

const shop = (title, short, palette, terrace = false) => Object.freeze({ title, short, palette, terrace });

const SHOPS = Object.freeze([
  shop("Boulangerie Meyer", "Boulangerie", "cream"),
  shop("Winstub Le Tonnelier", "Winstub", "bordeaux", true),
  shop("Pâtisserie Schaeffer", "Pâtisserie", "gilt", true),
  shop("Librairie des Quais", "Librairie", "navy"),
  shop("Fromagerie Muller", "Fromagerie", "cream"),
  shop("Fleuriste Rosalie", "Fleuriste", "green"),
  shop("Bretzels Klein", "Bretzels", "bordeaux"),
  shop("Brasserie de l'Ill", "Brasserie", "black", true),
  shop("Épicerie Fine Weber", "Épicerie", "gilt"),
  shop("Chocolaterie Fritsch", "Chocolats", "bordeaux"),
  shop("Cave à Vins d'Alsace", "Vins d'Alsace", "gilt"),
  shop("Café du Pont Couvert", "Café", "navy", true),
  shop("Confiserie du Dôme", "Confiserie", "cream"),
  shop("Pain d'Épices Wagner", "Pain d'épices", "bordeaux"),
  shop("Salon de Thé Lucie", "Salon de thé", "green", true),
  shop("Kougelhopf & Cie", "Kougelhopf", "navy"),
]);

export const shopOf = (seed) => SHOPS[Math.floor(hash(seed, 407) * SHOPS.length) % SHOPS.length];
