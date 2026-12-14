const house = (title, short, mark) => Object.freeze({ title, short, mark });
const tagged = (text, board) => Object.freeze({ text, board });

export const GION_HOUSES = Object.freeze([
  house("お茶屋 小萩", "小萩", "お茶屋"),
  house("お茶屋 鈴乃家", "鈴乃家", "お茶屋"),
  house("お茶屋 花竹", "花竹", "お茶屋"),
  house("京料理 藤むら", "藤むら", "京料理"),
  house("京料理 松乃", "松乃", "京料理"),
  house("割烹 しば田", "しば田", "割烹"),
  house("甘味処 うめ香", "うめ香", "甘味"),
  house("懐石 菊の井戸", "菊の井戸", "懐石"),
  house("京菓子 雪華堂", "雪華堂", "京菓子"),
  house("おばんざい 町", "おばんざい", "おばんざい"),
  house("湯葉 清水庵", "清水庵", "湯葉"),
  house("香房 紫苑", "紫苑", "お香"),
]);

export const PONTOCHO_HOUSES = Object.freeze([
  house("割烹 千鳥", "千鳥", "割烹"),
  house("おばんざい 鴨川", "鴨川", "おばんざい"),
  house("京料理 先斗", "先斗", "京料理"),
  house("鉄板焼 三條", "三條", "鉄板焼"),
  house("酒処 ほたる", "ほたる", "酒処"),
  house("お茶屋 月乃", "月乃", "お茶屋"),
  house("天ぷら 川端", "川端", "天ぷら"),
  house("湯豆腐 竹の", "竹の", "湯豆腐"),
  house("串揚げ 水明", "水明", "串揚げ"),
  house("バー 夕凪", "夕凪", "BAR"),
  house("鱧料理 ひろ瀬", "ひろ瀬", "鱧料理"),
  house("和酒 ささ舟", "ささ舟", "和酒"),
]);

export const AVENUE_TATE = Object.freeze([
  tagged("京漬物", 0),
  tagged("八ツ橋", 1),
  tagged("和装小物", 2),
  tagged("抹茶甘味", 3),
  tagged("ドラッグ", 1),
  tagged("居酒屋", 4),
  tagged("書店", 2),
  tagged("珈琲", 0),
  tagged("ホテル", 2),
  tagged("カラオケ", 4),
  tagged("眼鏡", 1),
  tagged("古着", 3),
  tagged("ラーメン", 4),
  tagged("歯科", 1),
]);

export const AVENUE_FASCIA = Object.freeze([
  tagged("京扇子 四条堂", 0),
  tagged("西陣織 綾錦", 1),
  tagged("京菓子 鶴寿庵", 2),
  tagged("ドラッグストア", 3),
  tagged("茶舗 宇治乃園", 1),
  tagged("きもの 染匠", 0),
  tagged("書店 河原町", 3),
  tagged("喫茶 ひだまり", 2),
  tagged("京漬物 錦市", 1),
  tagged("靴 鞄 丸太", 3),
  tagged("和雑貨 こもれび", 0),
  tagged("眼鏡 ひかり堂", 2),
]);
