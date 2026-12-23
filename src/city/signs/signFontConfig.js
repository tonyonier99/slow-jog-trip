// 規則見 docs/技術規範.md 第 9 節第 201 條（字型：Google Fonts 上 OFL 授權的字，只收用得到的字；載入失敗退回系統字型）。
const SANS = '"PingFang TC", "Heiti TC", "Noto Sans CJK TC", "Microsoft JhengHei", sans-serif';
const SERIF = '"Songti TC", "Noto Serif CJK TC", "PMingLiU", serif';
const KAI = '"BiauKai", "Kaiti TC", "DFKai-SB", serif';
const face = (family, query, fallback, more = {}) => Object.freeze({ family, query, fallback, weight: 400, ...more });

export const SIGN_FONT_FOLDER = "assets/signs";
export const SIGN_FONT_WAIT_MS = 15000;

export const SIGN_FONTS = Object.freeze({
  black: face("Sign Black", "Noto+Sans+TC:wght@900", SANS, { weight: 900 }),
  plain: face("Sign Plain", "Noto+Sans+TC:wght@700", SANS, { weight: 700 }),
  song: face("Sign Song", "Noto+Serif+TC:wght@900", SERIF, { weight: 900 }),
  kai: face("Sign Kai", "LXGW+WenKai+TC:wght@700", KAI, { weight: 700 }),
  round: face("Sign Round", "Chiron+GoRound+TC:wght@900", SANS, { weight: 900 }),
  soft: face("Sign Soft", "Huninn", SANS),
  hand: face("Sign Hand", "Iansui", KAI),
  retro: face("Sign Retro", "WDXL+Lubrifont+TC", SANS),
  marker: face("Sign Marker", "LXGW+Marker+Gothic", SANS),
  heavy: face("Sign Heavy", "Dela+Gothic+One", SANS, { weight: 900 }),
  brush: face("Sign Brush", "Yuji+Boku", KAI),
  pop: face("Sign Pop", "Potta+One", SANS, { weight: 900 }),
  rough: face("Sign Rough", "Reggae+One", SANS, { weight: 900 }),
  pixel: face("Sign Pixel", "Noto+Sans+TC:wght@700", SANS, { weight: 700, same: "plain" }),
  latin: face("Sign Latin", "Bebas+Neue", '"Helvetica Neue", Arial, sans-serif'),
  script: face("Sign Script", "Pacifico", '"Snell Roundhand", cursive'),
});
