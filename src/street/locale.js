const shop = (title, tagline, short) => Object.freeze({ title, tagline, short });

const JAPAN = Object.freeze({
  font: '"Hiragino Sans", "Hiragino Kaku Gothic ProN", "Yu Gothic", "Noto Sans JP", sans-serif',
  verticalSigns: true,
  roadStop: "止まれ",
  standSigns: Object.freeze([["営業中"], ["本日の", "おすすめ"], ["ランチ", "やってます"], ["準備中"], ["生ビール", "冷えてます"]]),
  shops: Object.freeze([
    shop("中華そば 一番軒", "ラーメン・餃子・チャーハン", "ラーメン"),
    shop("居酒屋 とり吉", "やきとり・地酒", "やきとり"),
    shop("純喫茶 みどり", "珈琲・軽食", "珈琲"),
    shop("手打そば 更科", "そば・うどん・丼もの", "そば"),
    shop("寿司 魚政", "すし・仕出し・出前", "寿司"),
    shop("山田薬局", "くすり・処方せん受付", "くすり"),
    shop("理容 サトウ", "カット・パーマ・顔そり", "理容"),
    shop("文栄堂書店", "本・雑誌・文具", "本"),
    shop("三河屋酒店", "酒・たばこ・塩", "酒"),
    shop("クリーニング 白光舎", "即日仕上げ", "クリーニング"),
    shop("駅前不動産", "賃貸・売買・管理", "不動産"),
    shop("青果 丸信", "野菜・くだもの", "青果"),
    shop("肉の大野", "精肉・コロッケ・惣菜", "精肉"),
    shop("コインランドリー", "年中無休 6:00〜24:00", "ランドリー"),
    shop("お好み焼 ふじ", "もんじゃ・鉄板焼", "お好み焼"),
    shop("美容室 ハナ", "カット・カラー・着付", "美容室"),
    shop("中村接骨院", "各種保険取扱", "接骨院"),
    shop("進学塾 あすなろ", "小・中・高 生徒募集", "学習塾"),
    shop("まる福食堂", "日替り定食・丼", "定食"),
    shop("たばこ", "切手・印紙", "たばこ"),
  ]),
});

const FRANCE = Object.freeze({
  font: '"Didot", "Bodoni 72", "Times New Roman", serif',
  verticalSigns: false,
  roadStop: "STOP",
  standSigns: Object.freeze([["Plat du jour"], ["Ouvert"], ["Menu", "midi"], ["Café", "à emporter"]]),
  shops: Object.freeze([
    shop("Boulangerie Pâtisserie", "Pain cuit sur place", "Boulangerie"),
    shop("Café de la Poste", "Bar · Brasserie", "Café"),
    shop("Tabac Presse", "Loto · Journaux", "Tabac"),
    shop("Pharmacie", "Ordonnances · Conseil", "Pharmacie"),
    shop("Librairie du Marais", "Livres anciens et neufs", "Librairie"),
    shop("Fromagerie", "Affineur · Crèmerie", "Fromagerie"),
    shop("Fleuriste", "Bouquets · Plantes", "Fleurs"),
    shop("Boucherie Charcuterie", "Volailles · Traiteur", "Boucherie"),
    shop("Cave à Vins", "Vins fins · Spiritueux", "Cave"),
    shop("Coiffeur", "Hommes · Femmes", "Coiffeur"),
  ]),
});

const TAIWAN = Object.freeze({
  font: '"PingFang TC", "Heiti TC", "Noto Sans TC", sans-serif',
  verticalSigns: true,
  roadStop: "慢",
  standSigns: Object.freeze([["營業中"], ["今日特餐"], ["買一送一"], ["內用", "外帶"]]),
  shops: Object.freeze([
    shop("阿明早餐店", "蛋餅・漢堡・豆漿", "早餐"),
    shop("老張牛肉麵", "紅燒・清燉・小菜", "牛肉麵"),
    shop("順發機車行", "買賣・保養・維修", "機車行"),
    shop("健康藥局", "健保特約・處方箋", "藥局"),
    shop("正宗便當", "排骨・雞腿・素食", "便當"),
    shop("茶水舖", "手搖飲・現泡茶", "飲料"),
    shop("大同五金行", "水電材料・工具", "五金"),
    shop("光明鐘錶眼鏡", "配鏡・驗光・修理", "眼鏡"),
    shop("家鄉自助餐", "現炒・便當", "自助餐"),
    shop("金玉堂文具", "文具・影印・禮品", "文具"),
  ]),
});

const LOCALES = Object.freeze({ japan: JAPAN, france: FRANCE, taiwan: TAIWAN });

export function localeFor(country) {
  const locale = LOCALES[country];
  if (!locale) throw new Error(`沒有「${country}」的在地文字設定`);
  return locale;
}
