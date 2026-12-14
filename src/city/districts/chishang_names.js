import { hash } from "../planMath.js";

const sign = (text, palette) => Object.freeze({ text, palette });

export const RENTAL_SIGNS = Object.freeze([
  sign("阿嬤單車出租", "yellow"),
  sign("稻浪自行車", "blue"),
  sign("大坡單車行", "green"),
  sign("大道租車站", "red"),
  sign("金穗電動車", "yellow"),
]);

export const LODGE_SIGNS = Object.freeze([
  sign("稻香民宿", "wood"),
  sign("田中央民宿", "wood"),
  sign("米倉小棧", "cream"),
  sign("山與田民宿", "wood"),
  sign("稻埕人家", "cream"),
  sign("縱谷小屋", "wood"),
]);

export const SHOP_SIGNS = Object.freeze([
  sign("池上飯包", "red"),
  sign("新興米舖", "white"),
  sign("永豐農機行", "blue"),
  sign("福利雜貨店", "yellow"),
  sign("大埔農藥行", "green"),
  sign("阿美豆花", "white"),
  sign("萬安碾米", "red"),
  sign("池上便當", "yellow"),
]);

export const MILL_SIGNS = Object.freeze([sign("合興碾米工廠", "red"), sign("豐年米廠", "red"), sign("縱谷農會倉庫", "blue")]);

export const SHRINE_TEXT = Object.freeze({
  plaque: sign("福德祠", "plaque"),
  couplets: Object.freeze([sign("福而有德千家敬", "vermilion"), sign("正則為神萬世尊", "vermilion")]),
});

export const pickSign = (list, index, salt) => list[Math.floor(hash(index, salt) * list.length) % list.length];
