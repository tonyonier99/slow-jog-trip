import { QUALITY } from "./quality.js";
const POSE_MODELS = Object.freeze({
  full: "https://storage.googleapis.com/mediapipe-models/pose_landmarker/pose_landmarker_full/float16/1/pose_landmarker_full.task",
  lite: "https://storage.googleapis.com/mediapipe-models/pose_landmarker/pose_landmarker_lite/float16/1/pose_landmarker_lite.task",
});

export const POSE = Object.freeze({
  wasmUrl: "https://cdn.jsdelivr.net/npm/@mediapipe/tasks-vision@1.4.0/wasm",
  modelUrl: POSE_MODELS[QUALITY.pose],
  cameraWidth: 640,
  cameraHeight: 480,
  minVisibility: 0.5,
  minShoulderWidth: 0.07,
  landmark: Object.freeze({ nose: 0, leftShoulder: 11, rightShoulder: 12, leftWrist: 15, rightWrist: 16, leftKnee: 25, rightKnee: 26 }),
});

export const DETECTION = Object.freeze({
  queryKey: "detect",
  choices: Object.freeze({
    worker: Object.freeze({ where: "worker", inWorker: true, delegate: "CPU" }),
    gpu: Object.freeze({ where: "gpu", inWorker: true, delegate: "GPU" }),
    main: Object.freeze({ where: "main", inWorker: false }),
  }),
  defaultChoice: "worker",
  mainGapMs: 60,
});

export const HANDS = Object.freeze({
  modelUrl: "https://storage.googleapis.com/mediapipe-models/hand_landmarker/hand_landmarker/float16/1/hand_landmarker.task",
  cropPixels: 256,
  reach: 2.6,
  minShoulderShare: 0.7,
  points: Object.freeze({
    left: Object.freeze({ wrist: 15, pinky: 17, index: 19 }),
    right: Object.freeze({ wrist: 16, pinky: 18, index: 20 }),
  }),
  shoulders: Object.freeze([11, 12]),
});

export const SMOOTHING = Object.freeze({
  centerYPerSecond: 15,
  scalePerSecond: 0.5,
  settleMs: 500,
  lostGraceMs: 250,
});

export const OVERLAY = Object.freeze({
  pointColor: "#7fd4ff",
  pointRadius: 3,
  shoulderColor: "#ffb454",
  shoulderRadius: 6,
});

export const CADENCE = Object.freeze({
  sampleMs: 33,
  staleMs: 500,
  minOverlapMs: 1000,
  maxGapMs: 250,
  fadeShare: 0.35,
  halfPeriodShare: 0.7,
  peakTolerance: 0.6,
});

export const ACTIVITY = Object.freeze({
  channels: Object.freeze({
    arms: Object.freeze({ windowMs: 2400, minWindowMs: 1300, minPerMinute: 25, maxPerMinute: 110, minRms: 0.08, minPeriodicity: 0.5, alternating: true, stepsPerCycle: 2, wristsTogetherBelow: -0.4 }),
    tilt: Object.freeze({ windowMs: 2400, minWindowMs: 1300, minPerMinute: 25, maxPerMinute: 110, minRms: 0.045, sureRms: 0.09, minPeriodicity: 0.55, alternating: true, stepsPerCycle: 2 }),
    legs: Object.freeze({ windowMs: 2400, minWindowMs: 1300, minPerMinute: 25, maxPerMinute: 110, minRms: 0.1, minPeriodicity: 0.55, alternating: true, stepsPerCycle: 2 }),
    bounce: Object.freeze({ windowMs: 2000, minWindowMs: 1500, minPerMinute: 90, maxPerMinute: 240, minRms: 0.04, minPeriodicity: 0.5, alternating: false, stepsPerCycle: 1 }),
  }),
  priority: Object.freeze(["arms", "tilt", "legs", "bounce"]),
  pace: Object.freeze({ jogFrom: 130, slack: 8 }),
  steady: Object.freeze({ holdMs: 900, coastMs: 3000, confirmMs: 400, unsureConfirmMs: 900, smoothingPerSecond: 3 }),
  hands: Object.freeze({ holdMs: 1200, lowHoldMs: 600, nameAfterMs: 2800, spanMs: 300, windowMs: 2400, smoothingPerSecond: 2.5, steadyPerSecond: 0.8, raisedBelow: 0.5, raisedShare: 0.7, raisedSpeed: 0.7, lowSpeed: 1, lowFloorSpeed: 0.5, togetherFrom: 0.5, stepsPerSpeed: 55, maxSteps: 150 }),
  labels: Object.freeze({ jog: "慢跑", walk: "散步", swing: "擺手", punch: "手部運動", move: "", idle: "" }),
});

export const STEERING = Object.freeze({
  deadZoneDeg: 4,
  fullTurnDeg: 14,
  responsePower: 1.5,
  maxTurnDegPerSecond: 45,
  turnSmoothingPerSecond: 4,
  modes: Object.freeze(["jog", "walk", "swing", "move"]),
  average: Object.freeze({ defaultMs: 700, minMs: 500, maxMs: 1600, taperUpToMs: 800, historyMs: 3500 }),
  neutral: Object.freeze({ sampleMs: 200, minSamples: 4, withinDeg: 12, capacity: 100, recentreAfter: 40, restandAfter: 300, deliberateDeg: 10, strayForgiveness: 4, briefSamples: 7, turningEvery: 4 }),
  standing: Object.freeze({ engageDeg: 8, engageGuard: 1.5, engageMs: 400, fullTurnDeg: 10 }),
  noise: Object.freeze({ windowMs: 3000, minWobbles: 20, assumedFrameDeg: 6, colour: 3.4, priorWeight: 15, guard: 2.2, neutralDoubt: 8 }),
});

export const GESTURE = Object.freeze({
  handsUpHoldMs: 1500,
});

export const VIEWS = Object.freeze([Object.freeze({ id: "first", label: "第一人稱" }), Object.freeze({ id: "third", label: "第三人稱" })]);

export const FIRST_PERSON = Object.freeze({
  bodies: Object.freeze([Object.freeze({ id: "shown", label: "露出" }), Object.freeze({ id: "hidden", label: "不露出" })]),
  hiddenBones: Object.freeze(["DEF-head", "DEF-neck", "DEF-shoulder.L", "DEF-shoulder.R", "DEF-upper_arm.L", "DEF-upper_arm.R"]),
  hiddenShare: 0.5,
  nearCut: 0.2,
  eyeAboveHead: 0.1,
  eyeAhead: 0.105,
  bodyLift: 0.12,
  bodyAhead: 0.12,
  handMargin: 0.35,
  swing: Object.freeze({ lift: 0.34, ahead: 0.18, lowDrop: 0.4, highDrop: 0.2, perSecond: 6 }),
});

export const CREDITS = Object.freeze([
  Object.freeze({ item: "地圖資料", author: "OpenStreetMap contributors", license: "ODbL", url: "https://www.openstreetmap.org/copyright" }),
  Object.freeze({ item: "逢甲周邊建物外框與樓層數（臺中市建物GIS圖資，114年版本）", author: "臺中市政府數位發展局", license: "政府資料開放授權條款第1版", url: "https://data.gov.tw/license" }),
  Object.freeze({ item: "美崙與七腳川溪沿岸補充建物外框（Overture Maps 建物主題 2026-11-18 版）", author: "Overture Maps Foundation", license: "ODbL", url: "https://docs.overturemaps.org/attribution/" }),
  Object.freeze({ item: "美崙與七腳川溪沿岸補充建物外框的原始資料 A First High-quality Vector Data of Buildings in East Asian Countries（doi:10.5281/zenodo.8174931）", author: "Qian Shi 等", license: "CC BY 4.0", url: "https://creativecommons.org/licenses/by/4.0/" }),
  Object.freeze({ item: "角色與動作 Universal Animation Library", author: "Quaternius", license: "CC0", url: "https://quaternius.com/packs/universalanimationlibrary.html" }),
  Object.freeze({ item: "街道物件模型、材質與天空", author: "Poly Haven", license: "CC0", url: "https://polyhaven.com/license" }),
  Object.freeze({ item: "逢甲春雨塘花圃花朵與葉片：Periwinkle Plant 漫射貼圖 periwinkle_plant_diff_1k.jpg（2026-12-19 取用，只切花朵與葉片做圖集）", author: "Amal Kumar（Poly Haven）", license: "CC0", url: "https://polyhaven.com/a/periwinkle_plant" }),
  Object.freeze({ item: "逢甲春雨塘花圃花朵：Gazania 漫射貼圖 flower_gazania_diff_1k.jpg（2026-12-19 取用，只切花朵做圖集）", author: "James Ray Cock、Jenelle van Heerden（Poly Haven）", license: "CC0", url: "https://polyhaven.com/a/flower_gazania" }),
  Object.freeze({ item: "逢甲校內長椅 Modular Street Seating（2026-12-18 取用，只留單腳、扶手、椅背支架、座板與椅背板並減面）", author: "Stuart Attenborrow（Poly Haven）", license: "CC0", url: "https://polyhaven.com/a/modular_street_seating" }),
  Object.freeze({ item: "操場與七腳川溪的材質（橡膠跑道、草地、泥土、鍍鋅鋼、漆面金屬、塑膠、擋風布、落葉、樹皮）", author: "ambientCG", license: "CC0", url: "https://ambientcg.com/license" }),
  Object.freeze({ item: "樹葉、針葉、灌木、綠籬與爬藤的葉片 LeafSet002、004、019、022、023、024（2026-12-23 取用 2K 掃描圖，用 Blender 排成帶小枝的葉叢再拍成貼圖）", author: "ambientCG", license: "CC0", url: "https://ambientcg.com/list?q=leafset" }),
  Object.freeze({ item: "蒲葵與椰子的葉面 LeafSet013、LeafSet030（2026-12-23 取用 2K 掃描圖，貼在自製的裂片幾何上再拍成貼圖）", author: "ambientCG", license: "CC0", url: "https://ambientcg.com/list?q=leafset" }),
  Object.freeze({ item: "蒲葵與椰子的樹幹 palm_bark、palm_tree_bark（2026-12-23 取用 2K 漫射與法線，裁成一圈寬並排）", author: "Charlotte Baglioni、Dimitrios Savva、Rico Cilliers（Poly Haven）", license: "CC0", url: "https://polyhaven.com/textures/bark" }),
  Object.freeze({ item: "柏油、浪板、屋瓦 Asphalt021、Asphalt031、CorrugatedSteel005、CorrugatedSteel007A、RoofingTiles012A（2026-12-23 取用 1K，重新排版合成）", author: "ambientCG", license: "CC0", url: "https://ambientcg.com/license" }),
  Object.freeze({ item: "柏油明暗、鏽與舊鐵皮 asphalt_04、rusted_shutter、rusty_corrugated_iron（2026-12-23 取用 1K，重新排版合成）", author: "Poly Haven", license: "CC0", url: "https://polyhaven.com/license" }),
  Object.freeze({ item: "逢甲校內牆面與地磚 gravel_embedded_concrete、painted_plaster_wall、concrete_wall_009、gravel_concrete、granite_tile_03、plastered_wall_03（2026-12-23 取用 1K，重新排版合成）", author: "Poly Haven", license: "CC0", url: "https://polyhaven.com/license" }),
  Object.freeze({ item: "逢甲校內牆面水漬 Leaking012A、Leaking017A（2026-12-23 取用 1K，重新排版合成）", author: "ambientCG", license: "CC0", url: "https://ambientcg.com/license" }),
  Object.freeze({ item: "備用車輛模型 Car Kit（目前畫面上沒有用）", author: "Kenney", license: "CC0", url: "https://kenney.nl/assets/car-kit" }),
  Object.freeze({ item: "轎車與掀背車：Generic passenger car pack（2026-12-23 取用，只用 sedan 與 hatchback，拆開車漆與貼圖、換車牌、減面並烘成貼圖，原檔 11,761,956 B）", author: "comrade1280", license: "CC BY 4.0", url: "https://sketchfab.com/3d-models/generic-passenger-car-pack-20f9af9b8a404d5cb022ac6fe87f21f5" }),
  Object.freeze({ item: "休旅車：2015 Hyundai Tucson（2026-12-23 取用，去掉標誌與字樣、換材質與車牌、減面並烘成貼圖，原檔 1,152,688 B）", author: "razor24", license: "CC BY 4.0", url: "https://sketchfab.com/3d-models/2015-hyundai-tucson-7674a3bd168a451daf73fc0a33d39589" }),
  Object.freeze({ item: "一般 125 速克達：honda-smart-dio-z4-2006-1（2026-12-23 取用，分件上色、加車燈、排氣管與車牌、減面並烘成貼圖，原檔 1,033,128 B）", author: "AlexanderChen394", license: "CC BY 4.0", url: "https://sketchfab.com/3d-models/honda-smart-dio-z4-2006-1-ef6060608fe04cacbf6d4c817f494d6c" }),
  Object.freeze({ item: "淑女腳踏車：Bike（2026-12-23 取用，去掉車架上的字、換材質、減面，輪子與車籃自製，原檔 5,760,832 B）", author: "krichwow", license: "CC BY 4.0", url: "https://sketchfab.com/3d-models/bike-f256203558c24ea09385a861b917c75a" }),
  Object.freeze({ item: "通勤腳踏車：family bike（2026-12-23 取用，去掉兒童座、換材質、減面，輪子與車籃自製，原檔 1,374,384 B）", author: "kreems", license: "CC BY 4.0", url: "https://sketchfab.com/3d-models/family-bike-692d4d1536f647acb6c7f652a99ecca7" }),
  Object.freeze({ item: "復古圓燈速克達：vroom..vroom..（2026-12-23 取用，換材質、減面並加上車牌）", author: "AK（skaf13）", license: "CC BY 4.0", url: "https://sketchfab.com/3d-models/vroomvroom-4210c0c20788480e9fe0d95643c386b4" }),
  Object.freeze({ item: "小貨車的駕駛室與底盤：suzuki carry 2019（2026-12-23 取用，去掉標誌、換材質、減面並拉長後段，貨斗自製）", author: "Designuel", license: "CC BY 4.0", url: "https://sketchfab.com/3d-models/suzuki-carry-2019-b0b1956002d04f06ad972151ef82a13c" }),
  Object.freeze({ item: "路人的書包：Backpack Scan - Free Game assets（2026-12-23 取用，掃描模型，抹掉壓字、改成可換色、重新貼圖並減面）", author: "Sebastian.BA", license: "CC BY 4.0", url: "https://sketchfab.com/3d-models/backpack-scan-free-game-assets-708a2854348b46c7aa0fd9af55fe76a5" }),
  Object.freeze({ item: "路人的棒球帽：Baseball Cap（2026-12-23 取用，壓低帽身、改成可換色、減面）", author: "vanart", license: "CC BY 4.0", url: "https://sketchfab.com/3d-models/baseball-cap-1c1d34d73fd94e6b9e8f82b1eb7194a0" }),
  Object.freeze({ item: "路人的漁夫帽：Bucket Hat（2026-12-23 取用，改成可換色、減面）", author: "tikoavp", license: "CC BY 4.0", url: "https://sketchfab.com/3d-models/bucket-hat-83573f8bbf824ba2ba2966cfa0e7423b" }),
  Object.freeze({ item: "路人的帆布袋：Songket Denim Tote Bag（2026-12-23 取用，改成可換色、減面）", author: "eeelabvisual", license: "CC BY 4.0", url: "https://sketchfab.com/3d-models/songket-denim-tote-bag-26778a5111bc479a961cb0f1c1860e62" }),
  Object.freeze({ item: "路人的眼鏡：Glasses low-poly model \"download\"（2026-12-23 取用，去掉鏡片、換材質、減面）", author: "pervertex", license: "CC BY 4.0", url: "https://sketchfab.com/3d-models/glasses-low-poly-model-download-bab93acb3990415783b9b6d9b2e178ba" }),
  Object.freeze({ item: "路人的手搖飲料：Boba Tea Cup（2026-12-23 取用，改形狀與顏色、減面）", author: "xonibunnyx", license: "CC BY 4.0", url: "https://sketchfab.com/3d-models/boba-tea-cup-3693fa4414f64a41b04be4aa70e35448" }),
  Object.freeze({ item: "路人的陽傘：umbrella（2026-12-23 取用，只留外層傘面與傘柄、改成可換色、減面）", author: "kowbassen", license: "CC BY 4.0", url: "https://sketchfab.com/3d-models/umbrella-99ab368be9eb474d9db3fa84ae68960e" }),
  Object.freeze({ item: "音樂 Surf Shimmy（已轉檔，播放速度隨步頻調整）", author: "Kevin MacLeod（incompetech.com）", license: "CC BY 4.0", url: "https://creativecommons.org/licenses/by/4.0/" }),
  Object.freeze({ item: "環境音（已裁剪、調整音量與轉檔）：Forest、Forest and Stream #1、Countryside、Birds in the City #2、Small waves and beach #2、Campaign Morning、Street and Roads、Pedestrian Place、Scooter Passage", author: "Joseph SARDIN（BigSoundBank.com）", license: "CC0", url: "https://bigsoundbank.com/licenses.html" }),
  Object.freeze({ item: "車聲（已裁剪、整平音量、接成循環與轉檔）：Scooter Passage、Car passing 50km/h #3", author: "Joseph SARDIN（BigSoundBank.com）", license: "CC0 1.0", url: "https://bigsoundbank.com/licenses.html" }),
  Object.freeze({ item: "人物模型 Microsoft Rocketbox Avatar Library", author: "Microsoft", license: "MIT", url: "https://github.com/microsoft/Microsoft-Rocketbox" }),
  Object.freeze({ item: "人體與手部偵測模型 MediaPipe", author: "Google", license: "Apache-2.0", url: "https://ai.google.dev/edge/mediapipe/solutions/guide" }),
  Object.freeze({ item: "中華民國國旗圖檔", author: "Wikimedia Commons", license: "公有領域", url: "https://commons.wikimedia.org/wiki/File:Flag_of_the_Republic_of_China.svg" }),
  Object.freeze({ item: "遠山地形高程 Terrain Tiles（AWS 開放資料，2026-12-16 取用自 https://registry.opendata.aws/terrain-tiles）：SRTM 與 GMTED2010 地形資料由 U.S. Geological Survey 提供；ETOPO1 地形資料來自 U.S. National Oceanic and Atmospheric Administration", author: "Mapzen／Tilezen（joerd）", license: "依各資料來源標示", url: "https://github.com/tilezen/joerd/blob/master/docs/attribution.md" }),
  Object.freeze({ item: "花蓮迪士尼（美崙山）近處地面高程：20公尺網格數值地形模型資料（政府資料開放平臺資料集 35430，花蓮縣圖幅 97204004、97204005）", author: "內政部", license: "政府資料開放授權條款第1版", url: "https://data.gov.tw/dataset/35430" }),
  Object.freeze({ item: "椰子樹與檳榔的羽狀葉貼圖 Free palm treeZ v3", author: "Nobiax（Yughues）", license: "CC0", url: "https://opengameart.org/node/6731" }),
  Object.freeze({ item: "花蓮迪士尼牌坊前灌木上的花 FlowerSet001（2026-12-19 取用，1K 色彩與透明度合成一張再染成橘紅；第十三輪起改用下一項，檔案還在專案裡）", author: "ambientCG", license: "CC0", url: "https://ambientcg.com/view?id=FlowerSet001" }),
  Object.freeze({ item: "花蓮迪士尼主殿左側灌木上的花：Periwinkle Plant 漫射貼圖 periwinkle_plant_diff_2k.jpg（2026-12-19 取用，只切兩朵五瓣花、黑底去背、染成橘色做圖集）", author: "Amal Kumar（Poly Haven）", license: "CC0", url: "https://polyhaven.com/a/periwinkle_plant" }),
  Object.freeze({ item: "花蓮迪士尼坡腳灌木上的仙丹花：Wikimedia Commons「File:Ixora coccinea 3.jpg」（2026-12-19 取用，只依顏色去背、切成一簇花球做圖集）", author: "Stickpen", license: "CC0", url: "https://commons.wikimedia.org/wiki/File:Ixora_coccinea_3.jpg" }),
  Object.freeze({ item: "花蓮迪士尼沿路灌木、蕨類、枯枝與落葉 searsia_lucida、pine_sapling_small、anthurium_botany_01、pachira_aquatica_01、nettle_plant、weed_plant_02、shrub_01、shrub_04、fern_02、grass_medium_02、dry_branches_medium_01、rock_moss_set_01（2026-12-23 取用 2K 模型，重新烘成圖集）", author: "Poly Haven", license: "CC0", url: "https://polyhaven.com/license" }),
  Object.freeze({ item: "花蓮迪士尼流暢版近處樹的高解析貼片圖：Island Tree 01／02、Jacaranda Tree、Tree Small 02 等原本的樹模型重新烘成每格 512 再縮成 384（2026-12-19 取用 1K 模型）", author: "Poly Haven", license: "CC0", url: "https://polyhaven.com/models/trees" }),
  Object.freeze({ item: "香蕉葉貼圖 Tropical Environment Pack v2.0", author: "3 Tier Digital Studios（Ron Kapaun）", license: "CC0", url: "https://opengameart.org/content/3td-tropical-environment-pack-v20" }),
  Object.freeze({ item: "招牌字型 Noto Sans TC（粗細 900、700）（assets/signs/black.woff2、plain.woff2，2026-12-22 取用，只收用得到的字）", author: "Google（Adobe 思源黑體）", license: "SIL OFL 1.1", url: "https://fonts.google.com/specimen/Noto+Sans+TC" }),
  Object.freeze({ item: "招牌字型 Noto Serif TC（粗細 900）（assets/signs/song.woff2，2026-12-22 取用，只收用得到的字）", author: "Google（Adobe 思源宋體）", license: "SIL OFL 1.1", url: "https://fonts.google.com/specimen/Noto+Serif+TC" }),
  Object.freeze({ item: "招牌字型 LXGW WenKai TC 霞鶩文楷（assets/signs/kai.woff2，2026-12-22 取用，只收用得到的字）", author: "LXGW", license: "SIL OFL 1.1", url: "https://fonts.google.com/specimen/LXGW+WenKai+TC" }),
  Object.freeze({ item: "招牌字型 Chiron GoRound TC 昭源環方（assets/signs/round.woff2，2026-12-22 取用，只收用得到的字）", author: "Tamcy", license: "SIL OFL 1.1", url: "https://fonts.google.com/specimen/Chiron+GoRound+TC" }),
  Object.freeze({ item: "招牌字型 Huninn 粉圓體（assets/signs/soft.woff2，2026-12-22 取用，只收用得到的字）", author: "justfont", license: "SIL OFL 1.1", url: "https://fonts.google.com/specimen/Huninn" }),
  Object.freeze({ item: "招牌字型 Iansui 芫荽（assets/signs/hand.woff2，2026-12-22 取用，只收用得到的字）", author: "But Ko", license: "SIL OFL 1.1", url: "https://fonts.google.com/specimen/Iansui" }),
  Object.freeze({ item: "招牌字型 WDXL Lubrifont TC（assets/signs/retro.woff2，2026-12-22 取用，只收用得到的字）", author: "NightFurySL2001", license: "SIL OFL 1.1", url: "https://fonts.google.com/specimen/WDXL+Lubrifont+TC" }),
  Object.freeze({ item: "招牌字型 LXGW Marker Gothic（assets/signs/marker.woff2，2026-12-22 取用，只收用得到的字）", author: "LXGW", license: "SIL OFL 1.1", url: "https://fonts.google.com/specimen/LXGW+Marker+Gothic" }),
  Object.freeze({ item: "招牌字型 Dela Gothic One（assets/signs/heavy.woff2，2026-12-22 取用，只收用得到的字）", author: "artakana", license: "SIL OFL 1.1", url: "https://fonts.google.com/specimen/Dela+Gothic+One" }),
  Object.freeze({ item: "招牌字型 Yuji Boku（assets/signs/brush.woff2，2026-12-22 取用，只收用得到的字）", author: "Kinuta Font Factory", license: "SIL OFL 1.1", url: "https://fonts.google.com/specimen/Yuji+Boku" }),
  Object.freeze({ item: "招牌字型 Potta One（assets/signs/pop.woff2，2026-12-22 取用，只收用得到的字）", author: "Font Zone 108", license: "SIL OFL 1.1", url: "https://fonts.google.com/specimen/Potta+One" }),
  Object.freeze({ item: "招牌字型 Reggae One（assets/signs/rough.woff2，2026-12-22 取用，只收用得到的字）", author: "Fontworks Inc.", license: "SIL OFL 1.1", url: "https://fonts.google.com/specimen/Reggae+One" }),
  Object.freeze({ item: "招牌字型 Bebas Neue（assets/signs/latin.woff2，2026-12-22 取用，只收用得到的字）", author: "Ryoichi Tsunekawa", license: "SIL OFL 1.1", url: "https://fonts.google.com/specimen/Bebas+Neue" }),
  Object.freeze({ item: "招牌字型 Pacifico（assets/signs/script.woff2，2026-12-22 取用，只收用得到的字）", author: "Vernon Adams、Jacques Le Bailly、Botjo Nikoltchev、Ani Petrova", license: "SIL OFL 1.1", url: "https://fonts.google.com/specimen/Pacifico" }),
  Object.freeze({ item: "招牌菜單上的食物照片：Wikimedia Commons「File:Korean fried chicken 240206.jpg」（assets/signs/food.jpg 其中一格，2026-12-22 取用，裁成正方形縮小）", author: "Startandstar", license: "CC0", url: "https://commons.wikimedia.org/wiki/File:Korean_fried_chicken_240206.jpg" }),
  Object.freeze({ item: "招牌菜單上的食物照片：Wikimedia Commons「File:Beef Noodle Soup (braised beef shank, mustard greens, baby bok choy) July 2023.JPG」（assets/signs/food.jpg 其中一格，2026-12-22 取用，裁成正方形縮小）", author: "Benoît Prieur", license: "CC0", url: "https://commons.wikimedia.org/wiki/File:Beef_Noodle_Soup_(braised_beef_shank,_mustard_greens,_baby_bok_choy)_July_2023.JPG" }),
  Object.freeze({ item: "招牌菜單上的食物照片：Wikimedia Commons「File:Thai style peanut fried rice.jpg」（assets/signs/food.jpg 其中一格，2026-12-22 取用，裁成正方形縮小）", author: "Mvolz", license: "公有領域", url: "https://commons.wikimedia.org/wiki/File:Thai_style_peanut_fried_rice.jpg" }),
  Object.freeze({ item: "招牌菜單上的食物照片：Wikimedia Commons「File:半筋半肉麵.jpg」（assets/signs/food.jpg 其中一格，2026-12-22 取用，裁成正方形縮小）", author: "Onthewings", license: "CC0", url: "https://commons.wikimedia.org/wiki/File:%E5%8D%8A%E7%AD%8B%E5%8D%8A%E8%82%89%E9%BA%B5.jpg" }),
  Object.freeze({ item: "招牌菜單上的食物照片：Wikimedia Commons「File:Iced latte - Trading Post Coffee Roasters 2024-06-21.jpg」（assets/signs/food.jpg 其中一格，2026-12-22 取用，裁成正方形縮小）", author: "Onthewings", license: "CC0", url: "https://commons.wikimedia.org/wiki/File:Iced_latte_-_Trading_Post_Coffee_Roasters_2024-06-21.jpg" }),
  Object.freeze({ item: "招牌菜單上的食物照片：Wikimedia Commons「File:Neary Khmer, 2018-01-02 (012).jpg」（assets/signs/food.jpg 其中一格，2026-12-22 取用，裁成正方形縮小）", author: "Khanomsotsai", license: "CC0", url: "https://commons.wikimedia.org/wiki/File:Neary_Khmer,_2018-01-02_(012).jpg" }),
]);

export const LOADING = Object.freeze({ refreshMs: 500, askMs: 30, expectedMB: Object.freeze({ low: 15, high: 44 }), maxPercent: 99, estimateFromShare: 0.1, estimateAfterSeconds: 3, roundAbove: 10, roundTo: 5 });

export const PEOPLE = Object.freeze({
  folder: "assets/people/",
  castFile: "cast.json",
  hips: "DEF-hips",
  head: "DEF-head",
  toes: Object.freeze(["DEF-toe.L", "DEF-toe.R"]),
  arm: Object.freeze({
    suffix: Object.freeze({ left: ".L", right: ".R" }),
    shoulder: "DEF-shoulder",
    upper: "DEF-upper_arm",
    fore: "DEF-forearm",
    hand: "DEF-hand",
    thumb: "DEF-thumb",
    fingers: Object.freeze({ index: "DEF-f_index", middle: "DEF-f_middle", ring: "DEF-f_ring", pinky: "DEF-f_pinky" }),
    segments: Object.freeze([".01", ".02", ".03"]),
    forearmTwistShare: 0.6,
  }),
  envMapIntensity: 0.6,
  cullSphereScale: 2,
  cullMinRadius: 1.2,
  lookOrder: Object.freeze(["local", "sport", "swim", "casual", "party", "business", "work"]),
  playerLooks: Object.freeze(["local", "sport", "swim", "casual", "party"]),
  wardrobeSize: 12,
  wardrobeSkips: Object.freeze(["local_m_09", "local_m_10", "local_f_10", "local_f_11"]),
  troupe: 10,
  runners: 4,
  runnerLooks: Object.freeze(["sport"]),
  coolBoost: 2,
  coolShorts: 0.3,
  tint: Object.freeze({
    material: "body",
    parts: Object.freeze(["top", "bottom", "shoes"]),
    labels: Object.freeze({ top: "上衣", bottom: "下身", shoes: "鞋子" }),
    original: "原色",
    maxShade: 2.5,
    darkest: 0.02,
    recolored: 0.6,
    colors: Object.freeze({
      top: Object.freeze(["#f1efe9", "#1d1d1f", "#24324f", "#8a8d91", "#b3343b", "#d1a23a", "#6b7245", "#7fa8d1", "#e3a6b4", "#2f5d46", "#d9682b", "#a99bc9"]),
      bottom: Object.freeze(["#1c1c1e", "#2f3e5c", "#7d93ad", "#b9a47c", "#5b6042", "#6f7276", "#e9e6df", "#5a4634"]),
      shoes: Object.freeze(["#efefef", "#18181a", "#8d8f92", "#1e2a44", "#a8323a", "#b08a5b"]),
    }),
    names: Object.freeze({
      "#f1efe9": "米白", "#1d1d1f": "黑", "#24324f": "深藍", "#8a8d91": "灰", "#b3343b": "紅", "#d1a23a": "芥末黃",
      "#6b7245": "橄欖綠", "#7fa8d1": "天藍", "#e3a6b4": "粉紅", "#2f5d46": "墨綠", "#d9682b": "橘", "#a99bc9": "薰衣草紫",
      "#1c1c1e": "黑", "#2f3e5c": "深藍丹寧", "#7d93ad": "淺藍丹寧", "#b9a47c": "卡其", "#5b6042": "軍綠", "#6f7276": "灰", "#e9e6df": "米白", "#5a4634": "咖啡",
      "#efefef": "白", "#18181a": "黑", "#8d8f92": "灰", "#1e2a44": "深藍", "#a8323a": "紅", "#b08a5b": "駝色",
    }),
  }),
});

export const PEOPLE_FAR = Object.freeze({ tiers: Object.freeze(["high"]), fade: Object.freeze([26, 31]), always: Object.freeze([-3, -2]), margin: 1, cell: 0.035, uvCell: 0.08, alphaTest: 0.35, height: 1.9, bodyRadius: 1.2, seenRadius: 2.4, lift: 0.9 });

export const PEDESTRIANS = Object.freeze({ count: 14, pace: Object.freeze([0.95, 1.45]), spawnNear: 18, spawnFar: 75, despawn: 95, tries: 12, minSegment: 12, edgeInset: 0.7, lookSeconds: 1, shadowWithin: 45, shadowBehind: 8 });

export const AVATAR = Object.freeze({
  url: "assets/characters/mannequin/mannequin_slim.glb",
  idleBelow: 0.15,
  blendSeconds: 0.25,
  clips: Object.freeze({
    idle: Object.freeze({ clip: "Idle_Loop" }),
    walk: Object.freeze({ clip: "Walk_Loop", stepsPerCycle: 2, upright: true }),
    jog: Object.freeze({
      clip: "Jog_Fwd_Loop",
      stepsPerCycle: 2,
      posture: Object.freeze({
        like: "Walk_Loop",
        parts: Object.freeze([
          Object.freeze({ share: 0.75, bones: Object.freeze(["DEF-spine.001", "DEF-spine.002", "DEF-spine.003", "DEF-neck", "DEF-head"]) }),
          Object.freeze({ share: 0.85, bones: Object.freeze(["DEF-shoulder.L", "DEF-shoulder.R", "DEF-upper_arm.L", "DEF-upper_arm.R"]) }),
        ]),
      }),
    }),
    punch: Object.freeze({ clip: "Punch_Jab" }),
    sprint: Object.freeze({ clip: "Sprint_Loop", stepsPerCycle: 2 }),
  }),
  camera: Object.freeze({ back: 3.4, height: 2.1, tilt: -0.14, steps: 8, pullInPerSecond: 12, easeOutPerSecond: 2.5 }),
});

export const UPRIGHT = Object.freeze({ less: 0.3, least: 0.07, frames: 32, ankle: 0.09 });

export const GAIT = Object.freeze({
  strides: Object.freeze({
    walk: Object.freeze([Object.freeze([0, 0.65])]),
    jog: Object.freeze([Object.freeze([130, 0.8]), Object.freeze([180, 1]), Object.freeze([220, 1.15])]),
  }),
  handStrideMeters: 0.6,
  minSteps: 40,
  maxSteps: 260,
  amplitudes: Object.freeze([0.2, 0.4, 0.6, 0.8, 1]),
  phases: 32,
  contactShare: 0.12,
  view: Object.freeze({ bobShare: 0.5, widenFrom: 1.5, widenTo: 4.5, widenDeg: 8 }),
});

export const ARM_POSE = Object.freeze({
  sides: Object.freeze({
    left: Object.freeze({ shoulder: 11, elbow: 13, wrist: 15, palmward: 1 }),
    right: Object.freeze({ shoulder: 12, elbow: 14, wrist: 16, palmward: -1 }),
  }),
  followPerSecond: 16,
  trustPerSecond: 6,
  holdSeconds: 0.25,
  hingeFromDeg: 12,
  hand: Object.freeze({
    wrist: 0,
    along: Object.freeze([9, 13]),
    indexSide: 5,
    pinkySide: 17,
    thumb: Object.freeze([1, 2, 3, 4]),
    fingers: Object.freeze({ index: Object.freeze([5, 6, 7, 8]), middle: Object.freeze([9, 10, 11, 12]), ring: Object.freeze([13, 14, 15, 16]), pinky: Object.freeze([17, 18, 19, 20]) }),
    followPerSecond: 20,
    strain: Object.freeze({ twistDeg: 100, bendDeg: 80, backBend: -0.15, steadiness: 0.5, most: 0.6 }),
    limitsDeg: Object.freeze({ knuckle: Object.freeze([-20, 95]), spread: Object.freeze([-25, 25]), middle: Object.freeze([0, 110]), tip: Object.freeze([0, 80]), thumb: Object.freeze([-15, 80]) }),
  }),
});

export const MOTION = Object.freeze({
  speedSmoothingPerSecond: 3,
  eyeHeight: 1.6,
  assist: Object.freeze({ minSpeed: 0.2, freeShare: 0.9, stuckShare: 0.05, turnDegPerSecond: 70, probeDeg: 50, probeMeters: 1.2 }),
});

export const KEYBOARD = Object.freeze({
  simulatedCadence: 180,
  simulatedWalkCadence: 110,
  simulatedOffsetDeg: 13,
});

export const SCENIC = Object.freeze({
  queryKey: "play",
  startKey: "start",
  walk: Object.freeze({ mode: "walk", cadence: 110, label: "散步" }),
  run: Object.freeze({ mode: "jog", cadence: 210, label: "奔跑" }),
  backShare: 0.6,
  keyTurnDegPerSecond: 110,
  keyPitchDegPerSecond: 60,
  mouseDegPerPixel: 0.12,
  stickTurnDegPerSecond: 150,
  stickPitchDegPerSecond: 80,
  pitchLimitDeg: 55,
  stickDeadZone: 0.12,
  faceTurnPerSecond: 9,
  restFaceSpeed: 0.3,
});

export const ACTIVE_SCENE = "city";

const SCENE_PRESETS = Object.freeze({
  city: Object.freeze({
    start: Object.freeze({ x: 0, z: 0, yawDeg: 0 }),
    bounds: Object.freeze({ minX: -750, maxX: 750, minZ: -750, maxZ: 750 }),
  }),
  modeled: Object.freeze({
    start: Object.freeze({ x: 0, z: -4, yawDeg: 0 }),
    bounds: Object.freeze({ minX: -2.2, maxX: 2.2, minZ: -156, maxZ: -2 }),
  }),
});

export const SCENE = Object.freeze({
  fovDegrees: 65,
  near: 0.05,
  far: 600,
  maxPixelRatio: QUALITY.pixelRatio,
  ...SCENE_PRESETS[ACTIVE_SCENE],
});

export const RECORDING = Object.freeze({
  durationMs: 20000,
  width: 96,
  height: 72,
  pointPrecision: 1000,
  fileName: "jog-recording.json",
});

export const TOUR = Object.freeze({
  mode: "jog",
  cadence: 180,
  orbitDegPerSecond: 9,
  glanceDeg: 55,
  glanceSeconds: 14,
  follow: Object.freeze({ lookAhead: 1, turnDegPerMeter: 75, joinWithin: 10, window: Object.freeze({ back: 3, ahead: 12 }) }),
  rejoin: Object.freeze({ withinMeters: 3, withinDeg: 50, lookAhead: 4 }),
});

export const SESSION = Object.freeze({
  countdownSeconds: 3,
  autoPauseSeconds: 5,
  autoEndSeconds: 120,
  seriesSeconds: 10,
  minSavedSteps: 1,
  storageKey: "jog.records.v1",
  guideKey: "jog.guide.v1",
  scenes: Object.freeze([
    Object.freeze({ listed: false, id: "asakusa", label: "東京・淺草", code: "JPN", caption: "雷門通、拱廊商店街與隅田川", available: true }),
    Object.freeze({ listed: false, id: "dadaocheng", label: "台北・大稻埕", code: "TWN", caption: "迪化街、廟口與淡水河畔", available: true }),
    Object.freeze({ listed: false, id: "strasbourg", label: "法國・史特拉斯堡", code: "FRA", caption: "大教堂廣場、運河與老城窄巷", available: true }),
    Object.freeze({ listed: false, id: "kamogawa", label: "京都・鴨川", code: "JPN", caption: "河岸步道、先斗町與祇園", available: true }),
    Object.freeze({ listed: false, id: "yuigahama", label: "鎌倉・由比濱", code: "JPN", caption: "沙灘、海岸公路與若宮大路", available: true }),
    Object.freeze({ listed: false, id: "chishang", label: "台東・池上", code: "TWN", caption: "伯朗大道、稻田與縱谷山景", available: true }),
    Object.freeze({ id: "fengchia", label: "台中・逢甲大學", code: "TWN", caption: "操場、學思湖、圖書館與各校門", available: true }),
    Object.freeze({ id: "meilun", label: "花蓮・美崙田徑場", code: "TWN", caption: "標準田徑場、大看台與中央山脈", available: true }),
    Object.freeze({ id: "qijiaochuan", label: "花蓮・七腳川溪", code: "TWN", caption: "吉安溪慶豐段、沿溪人行道與遠山", available: true }),
    Object.freeze({ id: "meilunshan", label: "花蓮迪士尼", code: "TWN", caption: "新興路擋土牆、上坡步道與忠烈祠", available: true }),
  ]),
  times: Object.freeze([
    Object.freeze({ id: "morning", label: "清晨" }),
    Object.freeze({ id: "day", label: "白天" }),
    Object.freeze({ id: "night", label: "夜晚" }),
  ]),
  defaultTime: "day",
  plays: Object.freeze([
    Object.freeze({ id: "jog", label: "超慢跑", startLabel: "開始跑步" }),
    Object.freeze({ id: "scenic", label: "享受風景", startLabel: "出發" }),
  ]),
  scenicGoal: "free",
  goals: Object.freeze([
    Object.freeze({ id: "free", kind: "free", label: "自由跑" }),
    Object.freeze({ id: "time-10", kind: "time", seconds: 600, label: "10 分鐘" }),
    Object.freeze({ id: "time-20", kind: "time", seconds: 1200, label: "20 分鐘" }),
    Object.freeze({ id: "time-30", kind: "time", seconds: 1800, label: "30 分鐘" }),
    Object.freeze({ id: "distance-1", kind: "distance", meters: 1000, label: "1 公里" }),
    Object.freeze({ id: "distance-3", kind: "distance", meters: 3000, label: "3 公里" }),
  ]),
});

export const LEARNING = Object.freeze({
  warmMs: 4000,
  windowMs: 4000,
  stallMs: 250,
  costEvery: 8,
  minCosts: 6,
  idleShare: 0.5,
  slowFps: 50,
  verySlowFps: 25,
  raise: Object.freeze({
    eco: Object.freeze({ fps: 28, workMs: 6, costMs: 12 }),
    low: Object.freeze({ fps: 57, workMs: 4, costMs: 10 }),
    high: Object.freeze({ fps: 57, workMs: 7, costMs: 12 }),
  }),
  avoidMs: 604800000,
  wornSeconds: 30,
});

export const HUD = Object.freeze({
  fpsWindowMs: 1000,
  offsetBarRangeDeg: 30,
  maxNotices: 3,
  detectWhere: Object.freeze({ worker: " 背景", gpu: " 背景GPU", main: " 主線", none: "" }),
});
