import { hash } from "../planMath.js";

const shop = (title, short) => Object.freeze({ title, short });
const tagged = (text, board) => Object.freeze({ text, board });

export const NAKAMISE_SHOPS = Object.freeze([
  shop("人形焼 松月堂", "人形焼"),
  shop("雷おこし 福寿屋", "雷おこし"),
  shop("扇子 京扇舎", "扇子"),
  shop("提灯 江戸灯屋", "提灯"),
  shop("手ぬぐい 染の蔵", "手ぬぐい"),
  shop("手焼煎餅 浅美屋", "煎餅"),
  shop("きびだんご 花むら", "だんご"),
  shop("揚まんじゅう 菊乃", "まんじゅう"),
  shop("和傘 雨月堂", "和傘"),
  shop("千代紙 彩文堂", "千代紙"),
  shop("かんざし 結香", "かんざし"),
  shop("江戸玩具 こま吉", "玩具"),
  shop("あんみつ 吾妻庵", "あんみつ"),
  shop("御守袋 錦屋", "錦袋"),
]);

export const MACHIYA_SHOPS = Object.freeze([
  shop("御履物 花川屋", "履物"),
  shop("天麩羅 いせ吉", "天ぷら"),
  shop("手打そば 弁天庵", "蕎麦"),
  shop("江戸小物 粋や", "小物"),
  shop("べっ甲 鶴亀堂", "べっ甲"),
  shop("刃物 研秀", "刃物"),
  shop("古美術 隅田堂", "古美術"),
  shop("鮨 吾妻", "鮨"),
  shop("和菓子 雷月", "和菓子"),
  shop("千社札 江戸文字", "千社札"),
  shop("甘味処 浅茅", "甘味"),
  shop("うなぎ 竹乃家", "うなぎ"),
]);

export const HOPPY_SHOPS = Object.freeze([
  shop("煮込み 三吉", "煮込み"),
  shop("もつ焼 たぬき", "もつ焼"),
  shop("大衆酒場 浅八", "酒場"),
  shop("やきとり 鳥平", "やきとり"),
  shop("酒処 ひさご", "酒処"),
  shop("居酒屋 えびす", "居酒屋"),
  shop("馬肉 さくら亭", "馬肉"),
  shop("おでん 千代", "おでん"),
]);

export const TATE_SIGNS = Object.freeze([
  tagged("演芸場", 0),
  tagged("大衆劇場", 2),
  tagged("やきとり", 1),
  tagged("もつ煮込", 4),
  tagged("焼肉", 0),
  tagged("カラオケ", 5),
  tagged("ゲーム", 3),
  tagged("ラーメン", 1),
  tagged("とんかつ", 6),
  tagged("寿司", 2),
  tagged("喫茶", 6),
  tagged("旅館", 3),
]);

export const NOBORI_FLAGS = Object.freeze([
  tagged("営業中", 0),
  tagged("生ビール", 1),
  tagged("名物煮込", 4),
  tagged("ランチ", 2),
  tagged("大衆演劇", 5),
]);

export const TENANT_SIGNS = Object.freeze([
  tagged("スナック", 5),
  tagged("居酒屋", 0),
  tagged("歯科", 2),
  tagged("麻雀", 4),
  tagged("整骨院", 3),
  tagged("美容室", 3),
  tagged("不動産", 1),
  tagged("中華料理", 0),
  tagged("学習塾", 2),
  tagged("質", 3),
  tagged("焼肉", 0),
  tagged("喫茶", 4),
]);

export const LANTERN_WORDS = Object.freeze({ nakamise: "仲見世", tavern: "やきとり", stew: "煮込み" });

export const pickName = (list, seed, salt) => list[Math.floor(hash(seed, salt) * list.length) % list.length];
