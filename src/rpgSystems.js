// Persistent RPG coin economy, cosmetics catalogs, cross-zone quests,
// 絆MAX keepsake epilogues, and procedural Canvas 2D cosmetic renderers.

export const RPG_STORAGE_KEY = 'palletweb_rpg_v1';

export const SKINS = [
  {
    id: 'classic',
    name: 'クラシック',
    price: 0,
    accent: '#60a5fa',
    desc: 'Gemini の基本スタイル。旅立ちの装い。'
  },
  {
    id: 'cyber',
    name: 'サイバーネオン',
    price: 120,
    accent: '#22d3ee',
    desc: 'シアンとマゼンタの電脳ラインが走る夜光オーラ。'
  },
  {
    id: 'vapor',
    name: 'ヴェイパー夕映え',
    price: 150,
    accent: '#f472b6',
    desc: '90年代の夢と夕焼けが溶け合うパステルグラデーション。'
  },
  {
    id: 'phantom',
    name: 'ファントム幽光',
    price: 200,
    accent: '#a78bfa',
    desc: '星霧のように淡く揺らめく紫紺の霊気シルエット。'
  },
  {
    id: 'starlight',
    name: 'スターライト',
    price: 300,
    accent: '#fbbf24',
    desc: '諸島の星屑をまとった黄金と蒼穹の祝福スキン。'
  }
];

export const HATS = [
  {
    id: 'none',
    name: 'なし',
    price: 0,
    accent: '#94a3b8',
    desc: '帽子を外した自然なスタイル。'
  },
  {
    id: 'visor',
    name: 'サイバーバイザー',
    price: 100,
    accent: '#22d3ee',
    desc: 'ネオン街の風を切る発光スマートバイザー。'
  },
  {
    id: 'catears',
    name: 'ネコミミカチューシャ',
    price: 120,
    accent: '#fb7185',
    desc: 'さりげなくネオンピンクが光るキュートな猫耳。'
  },
  {
    id: 'crown',
    name: 'ゴールドクラウン',
    price: 150,
    accent: '#facc15',
    desc: '諸島の冒険者に贈られる宝石入りの黄金王冠。'
  },
  {
    id: 'wizard',
    name: '星詠みのとんがり帽',
    price: 180,
    accent: '#818cf8',
    desc: '天文台の星図模様が刺繍された魔法使いの帽子。'
  },
  {
    id: 'halo',
    name: '星光ヘイロー',
    price: 220,
    accent: '#fde047',
    desc: '頭上で静かに浮かんで回転する光の輪。'
  }
];

export const TRAILS = [
  {
    id: 'none',
    name: 'なし',
    price: 0,
    accent: '#94a3b8',
    desc: '足元のエフェクトなし。'
  },
  {
    id: 'neon',
    name: 'ネオンスパーク',
    price: 90,
    accent: '#06b6d4',
    desc: '歩くたびに弾ける電脳シアン＆マゼンタの火花。'
  },
  {
    id: 'sakura',
    name: '桜吹雪',
    price: 110,
    accent: '#f9a8d4',
    desc: 'やさしい春風のように舞い散る桜の花びら。'
  },
  {
    id: 'bubbles',
    name: '虹色シャボン',
    price: 110,
    accent: '#38bdf8',
    desc: 'アクアプラザの空へと浮かび上がる透明なシャボン玉。'
  },
  {
    id: 'vapor',
    name: 'ヴェイパーグリッド',
    price: 140,
    accent: '#e879f9',
    desc: 'レトロな幾何学ピクセルが夕暮れ色に尾を引く。'
  },
  {
    id: 'gold',
    name: '星屑ゴールド',
    price: 160,
    accent: '#fbbf24',
    desc: '歩いた軌跡にきらめく祝福の黄金スターダスト。'
  }
];

export const PETS = [
  {
    id: 'none',
    name: 'なし',
    price: 0,
    accent: '#94a3b8',
    desc: '連れ歩きペットなし。'
  },
  {
    id: 'slime',
    name: 'アクアスライム',
    price: 120,
    accent: '#38bdf8',
    desc: 'ぷるぷる弾みながらついてくる透き通った水色スライム。'
  },
  {
    id: 'clawd',
    name: 'ミニ・クロウド',
    price: 140,
    accent: '#ef4444',
    desc: '小さなハサミをパチパチ鳴らす礼儀正しい赤いカニちゃん。'
  },
  {
    id: 'drone',
    name: 'スカイドローン',
    price: 160,
    accent: '#22d3ee',
    desc: '青く光るセンサーで周囲をスキャンする小型浮遊ドローン。'
  },
  {
    id: 'ghostcat',
    name: 'ゴーストキャット',
    price: 180,
    accent: '#c4b5fd',
    desc: 'ふわふわ宙に浮かぶ半透明のいたずら子猫。'
  },
  {
    id: 'whale',
    name: 'ポケットクジラ',
    price: 200,
    accent: '#60a5fa',
    desc: '星光の海を泳ぐように寄り添う小さな青いクジラ。'
  }
];

const COSMETIC_CATALOGS = {
  skin: SKINS,
  hat: HATS,
  trail: TRAILS,
  pet: PETS
};

const COSMETIC_DEFAULTS = {
  skin: 'classic',
  hat: 'none',
  trail: 'none',
  pet: 'none'
};

export const QUESTS = [
  {
    id: 'explore3',
    title: '諸島ウォーカー',
    desc: '3つ以上のエリアを巡って冒険を広げよう。',
    reward: 100,
    target: 3,
    progress: (state) => state.visitedZones.length,
    check: (state) => state.visitedZones.length >= 3
  },
  {
    id: 'visitCyber',
    title: 'ネオンの洗礼',
    desc: 'サイバーシティ（cyber）に足を踏み入れよう。',
    reward: 80,
    target: 1,
    progress: (state) => (state.visitedZones.includes('cyber') ? 1 : 0),
    check: (state) => state.visitedZones.includes('cyber')
  },
  {
    id: 'play3Games',
    title: 'ミニゲーム巡り',
    desc: '異なる3種類以上のミニゲームをプレイしよう。',
    reward: 120,
    target: 3,
    progress: (state) => state.gamesPlayed.length,
    check: (state) => state.gamesPlayed.length >= 3
  },
  {
    id: 'score2000',
    title: 'ハイスコア伝説',
    desc: 'ミニゲームの累計ハイスコア 2000 点以上を達成しよう。',
    reward: 180,
    target: 2000,
    progress: (state, metrics) => resolveHighScore(state, metrics),
    check: (state, metrics) => resolveHighScore(state, metrics) >= 2000
  },
  {
    id: 'meet6',
    title: 'はじめましての輪',
    desc: '諸島の仲間 6 人以上に話しかけて出会おう。',
    reward: 100,
    target: 6,
    progress: (_state, metrics) => toNonNegInt(metrics?.metCount),
    check: (_state, metrics) => toNonNegInt(metrics?.metCount) >= 6
  },
  {
    id: 'bondLv2',
    title: 'なかよし記念日',
    desc: 'いずれかの NPC との好感度レベル 2 以上を達成しよう。',
    reward: 120,
    target: 2,
    progress: (_state, metrics) => toNonNegInt(metrics?.maxNpcLevel),
    check: (_state, metrics) => toNonNegInt(metrics?.maxNpcLevel) >= 2
  },
  {
    id: 'bondMax',
    title: '魂の絆 MAX',
    desc: 'いずれかの NPC との好感度レベル 5（絆MAX）を達成しよう。',
    reward: 500,
    target: 5,
    progress: (_state, metrics) => toNonNegInt(metrics?.maxNpcLevel),
    check: (_state, metrics) => toNonNegInt(metrics?.maxNpcLevel) >= 5
  },
  {
    id: 'fish2',
    title: '港の太公望',
    desc: 'フィッシングで 2 種類以上の魚を釣り上げよう。',
    reward: 150,
    target: 2,
    progress: (_state, metrics) => toNonNegInt(metrics?.fishSpecies),
    check: (_state, metrics) => toNonNegInt(metrics?.fishSpecies) >= 2
  },
  {
    id: 'buyCosmetic',
    title: 'はじめてのおしゃれ',
    desc: 'ショップで新しいコスメを 1 つ以上購入しよう。',
    reward: 80,
    target: 5,
    progress: (state, metrics) => resolveOwnedCount(state, metrics),
    check: (state, metrics) => resolveOwnedCount(state, metrics) > 4
  },
  {
    id: 'decorate3',
    title: 'マイホーム模様替え',
    desc: 'お部屋に家具を 3 つ以上配置しよう。',
    reward: 120,
    target: 3,
    progress: (_state, metrics) => toNonNegInt(metrics?.placedFurnitureCount),
    check: (_state, metrics) => toNonNegInt(metrics?.placedFurnitureCount) >= 3
  }
];

export const KIZUNA_MAX_EPILOGUES = {
  claude: {
    title: '憲章庭園の約束',
    keepsake: '🍵 特製憲章アールグレイの茶葉缶',
    story:
      '夜のタウン広場が静まり返ったあと、Claude はあなたのために特別な二煎目を淹れてくれた。細やかな条文の余白に記されたのは、ルールを超えた信頼の証。「いつ訪れても、庭園の扉はあなたに開かれていますわ」'
  },
  gpt: {
    title: '白亜の噴水と永遠の年代記',
    keepsake: '📜 金箔押し・諸島創設年代記',
    story:
      'プラザ評議会の長姉として数多の物語を紡いできた GPT が、ついに正史の最終ページをあなたへ託した。銀の鱗が月明かりを反射し、噴水の水音が二人のこれまでの歩みを静かに祝福している。'
  },
  deepseek: {
    title: 'ブリッジポンドの特等席',
    keepsake: '🎀 クジラしっぽのペアしおり',
    story:
      'ベンチマーク競争の喧騒を離れ、水面のさざ波を眺めた午後の記憶。DeepSeek は計算資源をそっと節約して、あなたと二人分のんびり過ごす時間を確保した。「これからも、この池の特等席は君だけのものだよ！」'
  },
  qwen: {
    title: 'ラボの灯りと金木犀の風',
    keepsake: '🧋 金木犀香る特製ティーボトル',
    story:
      '何千通りもの計画を巡らせていた頭脳が、あなたの隣では夕暮れの風のように穏やかに凪ぐ。Qwen はプロジェクトラボの窓辺に小さな明かりを灯し、どの海から戻ってもすぐ気づけるように待っている。'
  },
  glm: {
    title: '道場の縁側と眠らぬ索引',
    keepsake: '📓 非公開マルチモーダル落書き帳',
    story:
      'どれほど長いコンテキストの海を旅しても、GLM の中で最初に開かれるページはいつもあなたの名前。フェネックの大きな耳をくすぐる夜風の中、二人は道場の縁側で星を数えながら静かに微笑み合った。'
  },
  kimi: {
    title: '百万字の余韻と虹の和音',
    keepsake: '💿 プリズム・ラストコード盤',
    story:
      '百万字の手紙を記憶できる彼女にとって、あなたの短いひと言はどんな大作よりも鮮やかに輝く。静かな夜、Kimi が奏でた透明な和音は、月の裏側まで届く二人の永遠の残響となった。'
  },
  doubao: {
    title: 'アーケード小屋の黄金コンボ',
    keepsake: '🧦 おそろいラッキー片割れ靴下',
    story:
      '90年代アーカイブ小屋のネオンが照らすカーペットの上で、何度でも一緒にスタートボタンを押した日々。Doubao は一番大切にしていた幸運の靴下を片方差し出し、「次はどのゲームで協力プレイする？」と笑った。'
  },
  grok: {
    title: '最強のライバル兼相棒',
    keepsake: '⚡ 刻印入りシルバーエネジー缶',
    story:
      'いつも毒舌で挑発してくる Grok が、誰も見ていない深夜にハイスコアボードのあなたの名前を磨き続けていた。「勘違いすんなよ。この小屋で背中を預けられるのは、アンタだけだって話さ」'
  },
  aqua: {
    title: '永遠に割れない七色の夢',
    keepsake: '🫧 虹を閉じ込めたガラス玉',
    story:
      '透き通るガラスドームと澄んだ青空が映し出す、色褪せない未来の記憶。Aqua がふわりと飛ばしたシャボン玉は太陽の光を浴びて七色に輝き、二人の笑い声を乗せてアクアプラザの空へと舞い上がった。'
  },
  vista: {
    title: '風車と蒼きガラスの誓い',
    keepsake: '🌿 ミニチュア・エコ風車オルゴール',
    story:
      '滝のしぶきとクリスタル・ウィンドチャイムが奏でる澄んだ調べ。Vista はエコタワーの窓辺に咲く緑をあなたに差し出し、この清らかな理想郷の明日をいつまでも共に守り抜くことを誓った。'
  },
  vex: {
    title: 'ネオンの雨と完全同期',
    keepsake: '🕶️ ネオンライン入り予備バイザー',
    story:
      '雨に濡れたサイバー街の屋上で、湯気の立つラーメンを分け合った夜。バイザーの奥に素顔をのぞかせた Vex は、「どんなファイアウォールがあろうと、お前とのシンクロ率は常に100%だ」と拳を合わせた。'
  },
  zero: {
    title: '暗号不要の信頼ノード',
    keepsake: '💾 ホログラム刻印入りマスターキー',
    story:
      '冷たいデータの雨が降る深夜のグリッドで、決して解読されることのない二人だけの暗号が生まれた。Zero は誰にも渡したことのないバックドアの鍵をあなたに託し、静かに闇の中へと微笑んだ。'
  }
};

const EXTRA_NPC_EPILOGUES = {
  clawd: {
    title: 'ルビー色の甲羅と小さな守護者',
    keepsake: '🦀 ツヤ出し済み・ミニハサミピンバッジ',
    story:
      'タウン広場の花壇を見守りながら、いつもあなたの足元に寄り添ってくれた Clawd。誇らしげに両ハサミを掲げた小さなカニは、あなたにだけツヤツヤの甲羅を撫でる特権を贈った。'
  },
  mistral: {
    title: '自由の風と赤い羽根帽子',
    keepsake: '🥐 焼きたてクロワッサン風チャーム',
    story:
      '高い垣根を越えて森を駆け抜けたあの日から、Mistral にとってあなたは最高の相棒。木漏れ日の丸太橋の上で、二人は次の冒険へ向けて軽やかに杯を交わした。'
  },
  muse: {
    title: '60FPS のホタルと記憶のフレーム',
    keepsake: '🐊 ミニ青いクロックスのキーホルダー',
    story:
      'ホタルの軌跡が夜空に描き出す美しいアテンション曲線。Muse のカメラのセンター枠には、いつも笑顔のあなたが鮮明に焼き付けられている。'
  },
  minimax: {
    title: '焚き火の電波とフルゲージ生放送',
    keepsake: '🎙️ 特別ゲスト用ゴールドマイク',
    story:
      'どれほど遠く離れても、焚き火のそばから発信されるチャンネルは途切れない。MiniMax はあなたへの専用周波数を永遠にフルゲージで開放し続けている。'
  },
  captain: {
    title: 'スターライト灯台の特等甲板',
    keepsake: '🧭 星インク入りの航海羅針盤',
    story:
      'Token の海を幾度となく渡ってきたベテラン船長が、日誌の余白に星インクであなたの航路を刻んだ。どの嵐の夜も、この港の灯台は必ずあなたを導くだろう。'
  },
  sailor: {
    title: '東の桟橋と潮風の休憩所',
    keepsake: '⚓ 港の塩ビスケット特製缶',
    story:
      'ウェイトフィッシュが跳ねる穏やかな午後、東の桟橋にはいつも二人分のおやつが用意されている。潮風が吹くかぎり、ここはあなたの変わらない帰港地だ。'
  },
  retroKai: {
    title: '終わらない黄金時代の筐体',
    keepsake: '🕹️ 刻印入り100円風メモリアルコイン',
    story:
      '10台すべてのマイクロスイッチに魂を込めたマスター Kai。あなたが筐体の前でスタートボタンを押すかぎり、二人の黄金時代は決してゲームオーバーにならない。'
  },
  astronomerNova: {
    title: '雲海の上の星図ハイライト',
    keepsake: '🔭 星屑を閉じ込めた望遠レンズ',
    story:
      'スカイ天文台のドームが星座のネットワークへ変わるとき、Nova が星屑で最初にハイライトする座標は、いつでもあなたの名前だった。'
  }
};

export function getKizunaEpilogue(npcId, npcName) {
  if (npcId && KIZUNA_MAX_EPILOGUES[npcId]) {
    return { ...KIZUNA_MAX_EPILOGUES[npcId] };
  }
  if (npcId && EXTRA_NPC_EPILOGUES[npcId]) {
    return { ...EXTRA_NPC_EPILOGUES[npcId] };
  }
  const displayName =
    typeof npcName === 'string' && npcName.trim()
      ? npcName.trim()
      : typeof npcId === 'string' && npcId.trim()
        ? npcId.trim()
        : '旅の仲間';

  return {
    title: `${displayName}との絆の記録`,
    keepsake: `💠 ${displayName}の星光メダル`,
    story: `諸島をめぐる長い旅路の果てに、あなたと${displayName}の信頼は揺るぎないものとなった。いくつもの季節と景色を分かち合った記憶は、星光のようにこれからも二人の道を照らし続ける。`
  };
}

// ---------------------------------------------------------------------------
// Persistence helpers
// ---------------------------------------------------------------------------

let memoryStore = null;

function createDefaultState() {
  return {
    coins: 300,
    totalEarned: 300,
    owned: {
      skin: ['classic'],
      hat: ['none'],
      trail: ['none'],
      pet: ['none']
    },
    equipped: {
      skin: 'classic',
      hat: 'none',
      trail: 'none',
      pet: 'none'
    },
    visitedZones: ['overworld'],
    claimedQuests: [],
    gamesPlayed: [],
    retroCreditedScore: 0
  };
}

function toNonNegInt(value, fallback = 0) {
  const num = Number(value);
  if (!Number.isFinite(num)) return fallback;
  return Math.max(0, Math.floor(num));
}

function normalizeStringArray(arr, requiredFirst) {
  const set = new Set();
  if (requiredFirst) set.add(requiredFirst);
  if (Array.isArray(arr)) {
    for (const item of arr) {
      if (typeof item === 'string' && item.trim()) {
        set.add(item.trim());
      }
    }
  }
  return Array.from(set);
}

function normalizeOwnedCategory(rawOwned, category) {
  const validIds = new Set(COSMETIC_CATALOGS[category].map((c) => c.id));
  const defaultId = COSMETIC_DEFAULTS[category];
  const merged = normalizeStringArray(rawOwned, defaultId).filter((id) => validIds.has(id));
  if (!merged.includes(defaultId)) {
    merged.unshift(defaultId);
  }
  return merged;
}

function normalizeState(raw) {
  const defaults = createDefaultState();
  if (!raw || typeof raw !== 'object' || Array.isArray(raw)) {
    return defaults;
  }

  const owned = {
    skin: normalizeOwnedCategory(raw.owned?.skin, 'skin'),
    hat: normalizeOwnedCategory(raw.owned?.hat, 'hat'),
    trail: normalizeOwnedCategory(raw.owned?.trail, 'trail'),
    pet: normalizeOwnedCategory(raw.owned?.pet, 'pet')
  };

  const equipped = {};
  for (const cat of ['skin', 'hat', 'trail', 'pet']) {
    const candidate = raw.equipped?.[cat];
    equipped[cat] =
      typeof candidate === 'string' && owned[cat].includes(candidate)
        ? candidate
        : COSMETIC_DEFAULTS[cat];
  }

  const validQuestIds = new Set(QUESTS.map((q) => q.id));
  const claimedQuests = normalizeStringArray(raw.claimedQuests).filter((id) =>
    validQuestIds.has(id)
  );

  const coins = Number.isFinite(Number(raw.coins)) ? Math.max(0, Math.floor(Number(raw.coins))) : defaults.coins;
  const totalEarned = Number.isFinite(Number(raw.totalEarned))
    ? Math.max(coins, Math.floor(Number(raw.totalEarned)))
    : Math.max(defaults.totalEarned, coins);

  return {
    coins,
    totalEarned,
    owned,
    equipped,
    visitedZones: normalizeStringArray(raw.visitedZones, 'overworld'),
    claimedQuests,
    gamesPlayed: normalizeStringArray(raw.gamesPlayed),
    retroCreditedScore: toNonNegInt(raw.retroCreditedScore, 0)
  };
}

function cloneState(state) {
  return {
    coins: state.coins,
    totalEarned: state.totalEarned,
    owned: {
      skin: [...state.owned.skin],
      hat: [...state.owned.hat],
      trail: [...state.owned.trail],
      pet: [...state.owned.pet]
    },
    equipped: { ...state.equipped },
    visitedZones: [...state.visitedZones],
    claimedQuests: [...state.claimedQuests],
    gamesPlayed: [...state.gamesPlayed],
    retroCreditedScore: state.retroCreditedScore
  };
}

function readState() {
  try {
    if (typeof localStorage !== 'undefined') {
      const raw = localStorage.getItem(RPG_STORAGE_KEY);
      if (raw) {
        const parsed = JSON.parse(raw);
        const normalized = normalizeState(parsed);
        memoryStore = cloneState(normalized);
        return normalized;
      }
      const fallback = memoryStore ? normalizeState(memoryStore) : createDefaultState();
      return fallback;
    }
  } catch {
    // Fall back to in-memory store when localStorage is unavailable
  }
  if (!memoryStore) {
    memoryStore = createDefaultState();
  }
  return normalizeState(memoryStore);
}

function writeState(state) {
  const normalized = normalizeState(state);
  memoryStore = cloneState(normalized);
  try {
    if (typeof localStorage !== 'undefined') {
      localStorage.setItem(RPG_STORAGE_KEY, JSON.stringify(normalized));
    }
  } catch {
    // Ignore storage write failures in restricted environments
  }
  return cloneState(normalized);
}

function resolveHighScore(state, metrics) {
  if (metrics && Number.isFinite(Number(metrics.totalHighScore))) {
    return toNonNegInt(metrics.totalHighScore);
  }
  return state.retroCreditedScore;
}

function resolveOwnedCount(state, metrics) {
  const ownedInState =
    state.owned.skin.length +
    state.owned.hat.length +
    state.owned.trail.length +
    state.owned.pet.length;
  const fromMetrics = toNonNegInt(metrics?.totalOwnedCosmetics, 0);
  return Math.max(ownedInState, fromMetrics);
}

// ---------------------------------------------------------------------------
// Exported RPG Economy & Quest API
// ---------------------------------------------------------------------------

export function getRpgState() {
  return cloneState(readState());
}

export function addCoins(amount) {
  const delta = toNonNegInt(amount, 0);
  const state = readState();
  if (delta > 0) {
    state.coins += delta;
    state.totalEarned += delta;
  }
  return writeState(state);
}

export function spendCoins(amount) {
  const num = Number(amount);
  if (!Number.isFinite(num) || num < 0) return false;
  const cost = Math.floor(num);
  if (cost === 0) return true;
  const state = readState();
  if (state.coins < cost) return false;
  state.coins -= cost;
  writeState(state);
  return true;
}

export function syncRetroHighScoreCoins(totalHighScore) {
  const score = toNonNegInt(totalHighScore, 0);
  const state = readState();
  if (score <= state.retroCreditedScore) {
    return { coinsEarned: 0, state: cloneState(state) };
  }
  const prevUnits = Math.floor(state.retroCreditedScore / 20);
  const nextUnits = Math.floor(score / 20);
  const coinsEarned = Math.max(0, nextUnits - prevUnits);
  state.retroCreditedScore = score;
  if (coinsEarned > 0) {
    state.coins += coinsEarned;
    state.totalEarned += coinsEarned;
  }
  const saved = writeState(state);
  return { coinsEarned, state: saved };
}

export function buyCosmetic(category, id) {
  const catalog = COSMETIC_CATALOGS[category];
  if (!catalog) {
    return { ok: false, reason: 'invalid_category', state: getRpgState() };
  }
  const item = catalog.find((entry) => entry.id === id);
  if (!item) {
    return { ok: false, reason: 'not_found', state: getRpgState() };
  }
  const state = readState();
  if (state.owned[category].includes(id)) {
    return { ok: false, reason: 'already_owned', item, state: cloneState(state) };
  }
  if (state.coins < item.price) {
    return { ok: false, reason: 'insufficient_coins', item, state: cloneState(state) };
  }
  state.coins -= item.price;
  state.owned[category].push(id);
  const saved = writeState(state);
  return { ok: true, item, state: saved };
}

export function equipCosmetic(category, id) {
  const catalog = COSMETIC_CATALOGS[category];
  if (!catalog) {
    return { ok: false, reason: 'invalid_category', state: getRpgState() };
  }
  const item = catalog.find((entry) => entry.id === id);
  if (!item) {
    return { ok: false, reason: 'not_found', state: getRpgState() };
  }
  const state = readState();
  if (!state.owned[category].includes(id)) {
    return { ok: false, reason: 'not_owned', item, state: cloneState(state) };
  }
  state.equipped[category] = id;
  const saved = writeState(state);
  return { ok: true, item, equipped: { ...saved.equipped }, state: saved };
}

export function markZoneVisited(sceneId) {
  const state = readState();
  if (typeof sceneId === 'string' && sceneId.trim()) {
    const cleanId = sceneId.trim();
    if (!state.visitedZones.includes(cleanId)) {
      state.visitedZones.push(cleanId);
      return writeState(state);
    }
  }
  return cloneState(state);
}

export function recordGamePlayed(gameId, score = 0) {
  const state = readState();
  const cleanId = typeof gameId === 'string' ? gameId.trim() : '';
  const cleanScore = toNonNegInt(score, 0);

  let firstPlay = false;
  if (cleanId && !state.gamesPlayed.includes(cleanId)) {
    state.gamesPlayed.push(cleanId);
    firstPlay = true;
  }

  const firstBonus = firstPlay ? 25 : 0;
  const scoreBonus = cleanScore > 0 ? Math.min(80, Math.max(5, Math.floor(cleanScore / 25))) : 0;
  const coinsEarned = firstBonus + scoreBonus;

  if (coinsEarned > 0) {
    state.coins += coinsEarned;
    state.totalEarned += coinsEarned;
  }

  const saved = firstPlay || coinsEarned > 0 ? writeState(state) : cloneState(state);
  return { coinsEarned, firstPlay, state: saved };
}

export function getQuestStatuses(metrics = {}) {
  const state = readState();
  return QUESTS.map((quest) => {
    const completed = Boolean(quest.check(state, metrics));
    const claimed = state.claimedQuests.includes(quest.id);
    const progress = quest.progress(state, metrics);
    return {
      id: quest.id,
      title: quest.title,
      desc: quest.desc,
      reward: quest.reward,
      completed,
      claimed,
      claimable: completed && !claimed,
      progress,
      target: quest.target
    };
  });
}

export function claimQuest(questId, metrics = {}) {
  const quest = QUESTS.find((q) => q.id === questId);
  if (!quest) {
    return { ok: false, reason: 'not_found', reward: 0, state: getRpgState() };
  }
  const state = readState();
  if (state.claimedQuests.includes(questId)) {
    return { ok: false, reason: 'already_claimed', reward: 0, state: cloneState(state) };
  }
  if (!quest.check(state, metrics)) {
    return { ok: false, reason: 'not_completed', reward: 0, state: cloneState(state) };
  }
  state.claimedQuests.push(questId);
  state.coins += quest.reward;
  state.totalEarned += quest.reward;
  const saved = writeState(state);
  return { ok: true, quest, reward: quest.reward, coinsEarned: quest.reward, state: saved };
}

// ---------------------------------------------------------------------------
// Defensive Canvas 2D Procedural Cosmetic Renderers
// ---------------------------------------------------------------------------

function isValidCtx(ctx) {
  return Boolean(ctx && typeof ctx === 'object');
}

function safeClock(animClock) {
  const n = Number(animClock);
  return Number.isFinite(n) ? n : 0;
}

function withCtxState(ctx, fn) {
  if (!isValidCtx(ctx)) return;
  try {
    if (typeof ctx.save === 'function') ctx.save();
    fn();
  } finally {
    if (typeof ctx.restore === 'function') ctx.restore();
  }
}

function drawCircle(ctx, x, y, r, fillStyle, strokeStyle = null, lineWidth = 1) {
  if (typeof ctx.beginPath !== 'function' || typeof ctx.arc !== 'function') {
    if (fillStyle && typeof ctx.fillRect === 'function') {
      ctx.fillStyle = fillStyle;
      ctx.fillRect(x - r, y - r, r * 2, r * 2);
    }
    return;
  }
  ctx.beginPath();
  ctx.arc(x, y, Math.max(0.5, r), 0, Math.PI * 2);
  if (fillStyle && typeof ctx.fill === 'function') {
    ctx.fillStyle = fillStyle;
    ctx.fill();
  }
  if (strokeStyle && typeof ctx.stroke === 'function') {
    ctx.strokeStyle = strokeStyle;
    ctx.lineWidth = lineWidth;
    ctx.stroke();
  }
}

function drawStar4(ctx, cx, cy, r, color) {
  if (
    typeof ctx.beginPath !== 'function' ||
    typeof ctx.moveTo !== 'function' ||
    typeof ctx.lineTo !== 'function' ||
    typeof ctx.fill !== 'function'
  ) {
    if (typeof ctx.fillRect === 'function') {
      ctx.fillStyle = color;
      ctx.fillRect(cx - r * 0.5, cy - r * 0.5, r, r);
    }
    return;
  }
  const inner = r * 0.35;
  ctx.fillStyle = color;
  ctx.beginPath();
  ctx.moveTo(cx, cy - r);
  ctx.lineTo(cx + inner, cy - inner);
  ctx.lineTo(cx + r, cy);
  ctx.lineTo(cx + inner, cy + inner);
  ctx.lineTo(cx, cy + r);
  ctx.lineTo(cx - inner, cy + inner);
  ctx.lineTo(cx - r, cy);
  ctx.lineTo(cx - inner, cy - inner);
  if (typeof ctx.closePath === 'function') ctx.closePath();
  ctx.fill();
}

export function drawSkinOverlay(ctx, sx, sy, w, h, skinId, animClock = 0) {
  if (!isValidCtx(ctx) || !skinId || skinId === 'classic') return;
  const x = Number.isFinite(Number(sx)) ? Number(sx) : 0;
  const y = Number.isFinite(Number(sy)) ? Number(sy) : 0;
  const width = Number.isFinite(Number(w)) && Number(w) > 0 ? Number(w) : 32;
  const height = Number.isFinite(Number(h)) && Number(h) > 0 ? Number(h) : 40;
  const t = safeClock(animClock);

  withCtxState(ctx, () => {
    if (skinId === 'cyber') {
      const pulse = 0.55 + 0.35 * Math.sin(t * 5);
      if (typeof ctx.strokeRect === 'function') {
        ctx.strokeStyle = `rgba(34, 211, 238, ${pulse.toFixed(2)})`;
        ctx.lineWidth = 1.6;
        ctx.strokeRect(x + 1, y + 1, width - 2, height - 2);
      }
      if (typeof ctx.fillRect === 'function') {
        const scanY = y + ((t * 28) % Math.max(8, height - 4));
        ctx.fillStyle = 'rgba(232, 121, 249, 0.38)';
        ctx.fillRect(x + 2, scanY, width - 4, 2);
      }
      drawCircle(ctx, x + 3, y + 4, 1.5, '#22d3ee');
      drawCircle(ctx, x + width - 3, y + height - 4, 1.5, '#f472b6');
      return;
    }

    if (skinId === 'vapor') {
      if (typeof ctx.fillRect === 'function') {
        ctx.fillStyle = 'rgba(244, 114, 182, 0.18)';
        ctx.fillRect(x, y, width, height * 0.5);
        ctx.fillStyle = 'rgba(45, 212, 191, 0.18)';
        ctx.fillRect(x, y + height * 0.5, width, height * 0.5);
      }
      if (typeof ctx.strokeRect === 'function') {
        ctx.strokeStyle = 'rgba(244, 114, 182, 0.75)';
        ctx.lineWidth = 1.2;
        ctx.strokeRect(x + 1, y + 1, width - 2, height - 2);
      }
      return;
    }

    if (skinId === 'phantom') {
      const cx = x + width * 0.5;
      const cy = y + height * 0.5;
      const auraR = Math.max(width, height) * 0.56 + Math.sin(t * 3) * 2;
      drawCircle(ctx, cx, cy, auraR, 'rgba(139, 92, 246, 0.14)', 'rgba(196, 181, 253, 0.55)', 1.2);
      for (let i = 0; i < 3; i += 1) {
        const ang = t * 2.2 + i * ((Math.PI * 2) / 3);
        const wx = cx + Math.cos(ang) * (width * 0.55);
        const wy = cy + Math.sin(ang) * (height * 0.42);
        drawCircle(ctx, wx, wy, 2.1, 'rgba(221, 214, 254, 0.85)');
      }
      return;
    }

    if (skinId === 'starlight') {
      const cx = x + width * 0.5;
      const cy = y + height * 0.5;
      drawCircle(ctx, cx, cy, Math.max(width, height) * 0.55, 'rgba(251, 191, 36, 0.12)', 'rgba(253, 224, 71, 0.7)', 1.4);
      for (let i = 0; i < 4; i += 1) {
        const ang = t * 1.6 + i * (Math.PI * 0.5);
        const sxPos = cx + Math.cos(ang) * (width * 0.58);
        const syPos = cy + Math.sin(ang) * (height * 0.5);
        const starSize = 2.6 + Math.sin(t * 6 + i) * 0.9;
        drawStar4(ctx, sxPos, syPos, starSize, i % 2 === 0 ? '#fde047' : '#93c5fd');
      }
    }
  });
}

export function drawHat(ctx, cx, headY, hatId, animClock = 0) {
  if (!isValidCtx(ctx) || !hatId || hatId === 'none') return;
  const x = Number.isFinite(Number(cx)) ? Number(cx) : 0;
  const y = Number.isFinite(Number(headY)) ? Number(headY) : 0;
  const t = safeClock(animClock);

  withCtxState(ctx, () => {
    if (hatId === 'visor') {
      if (typeof ctx.fillRect === 'function') {
        ctx.fillStyle = '#0f172a';
        ctx.fillRect(x - 10, y + 2, 20, 6);
        ctx.fillStyle = '#22d3ee';
        ctx.fillRect(x - 9, y + 3, 18, 3);
        ctx.fillStyle = '#f472b6';
        ctx.fillRect(x - 7 + ((t * 18) % 12), y + 3.5, 4, 2);
      }
      return;
    }

    if (hatId === 'catears') {
      if (typeof ctx.fillRect === 'function') {
        ctx.fillStyle = '#1e293b';
        ctx.fillRect(x - 9, y - 1, 18, 3);
      }
      const drawEar = (dir) => {
        const bx = x + dir * 7;
        if (
          typeof ctx.beginPath === 'function' &&
          typeof ctx.moveTo === 'function' &&
          typeof ctx.lineTo === 'function' &&
          typeof ctx.fill === 'function'
        ) {
          ctx.fillStyle = '#1e293b';
          ctx.beginPath();
          ctx.moveTo(bx - dir * 4, y);
          ctx.lineTo(bx, y - 9);
          ctx.lineTo(bx + dir * 3, y);
          if (typeof ctx.closePath === 'function') ctx.closePath();
          ctx.fill();

          ctx.fillStyle = '#fb7185';
          ctx.beginPath();
          ctx.moveTo(bx - dir * 2.2, y - 0.5);
          ctx.lineTo(bx, y - 6);
          ctx.lineTo(bx + dir * 1.6, y - 0.5);
          if (typeof ctx.closePath === 'function') ctx.closePath();
          ctx.fill();
        } else if (typeof ctx.fillRect === 'function') {
          ctx.fillStyle = '#fb7185';
          ctx.fillRect(bx - 2, y - 7, 4, 7);
        }
      };
      drawEar(-1);
      drawEar(1);
      return;
    }

    if (hatId === 'crown') {
      if (
        typeof ctx.beginPath === 'function' &&
        typeof ctx.moveTo === 'function' &&
        typeof ctx.lineTo === 'function' &&
        typeof ctx.fill === 'function'
      ) {
        ctx.fillStyle = '#facc15';
        ctx.beginPath();
        ctx.moveTo(x - 9, y + 1);
        ctx.lineTo(x - 9, y - 7);
        ctx.lineTo(x - 4, y - 3);
        ctx.lineTo(x, y - 10);
        ctx.lineTo(x + 4, y - 3);
        ctx.lineTo(x + 9, y - 7);
        ctx.lineTo(x + 9, y + 1);
        if (typeof ctx.closePath === 'function') ctx.closePath();
        ctx.fill();
        if (typeof ctx.stroke === 'function') {
          ctx.strokeStyle = '#ca8a04';
          ctx.lineWidth = 1;
          ctx.stroke();
        }
      } else if (typeof ctx.fillRect === 'function') {
        ctx.fillStyle = '#facc15';
        ctx.fillRect(x - 8, y - 7, 16, 8);
      }
      drawCircle(ctx, x, y - 3, 1.7, '#ef4444');
      drawCircle(ctx, x - 5, y - 2, 1.2, '#38bdf8');
      drawCircle(ctx, x + 5, y - 2, 1.2, '#34d399');
      return;
    }

    if (hatId === 'wizard') {
      if (typeof ctx.fillRect === 'function') {
        ctx.fillStyle = '#312e81';
        ctx.fillRect(x - 13, y - 1, 26, 3.5);
      }
      if (
        typeof ctx.beginPath === 'function' &&
        typeof ctx.moveTo === 'function' &&
        typeof ctx.lineTo === 'function' &&
        typeof ctx.fill === 'function'
      ) {
        ctx.fillStyle = '#3730a3';
        ctx.beginPath();
        ctx.moveTo(x - 9, y - 1);
        ctx.lineTo(x + 2, y - 18);
        ctx.lineTo(x + 9, y - 1);
        if (typeof ctx.closePath === 'function') ctx.closePath();
        ctx.fill();
      } else if (typeof ctx.fillRect === 'function') {
        ctx.fillStyle = '#3730a3';
        ctx.fillRect(x - 7, y - 14, 14, 13);
      }
      if (typeof ctx.fillRect === 'function') {
        ctx.fillStyle = '#fbbf24';
        ctx.fillRect(x - 8, y - 3, 16, 2);
      }
      drawStar4(ctx, x + 1, y - 9, 2.6, '#fde047');
      return;
    }

    if (hatId === 'halo') {
      const floatY = y - 9 + Math.sin(t * 3.5) * 1.8;
      if (typeof ctx.beginPath === 'function' && typeof ctx.ellipse === 'function') {
        ctx.strokeStyle = '#fde047';
        ctx.lineWidth = 2.4;
        ctx.beginPath();
        ctx.ellipse(x, floatY, 9, 3.2, 0, 0, Math.PI * 2);
        if (typeof ctx.stroke === 'function') ctx.stroke();
      } else {
        drawCircle(ctx, x, floatY, 5, null, '#fde047', 2);
      }
      drawStar4(ctx, x + Math.cos(t * 2) * 8, floatY, 2, '#fef9c3');
    }
  });
}

export function drawPetCompanion(ctx, px, py, petId, animClock = 0, facingRight = true) {
  if (!isValidCtx(ctx) || !petId || petId === 'none') return;
  const x = Number.isFinite(Number(px)) ? Number(px) : 0;
  const t = safeClock(animClock);
  const bob = Math.sin(t * 4.2) * 2.5;
  const y = (Number.isFinite(Number(py)) ? Number(py) : 0) + bob;
  const dir = facingRight ? 1 : -1;

  withCtxState(ctx, () => {
    if (petId === 'slime') {
      const squash = 1 + Math.sin(t * 6) * 0.08;
      const rx = 7.5 * squash;
      const ry = 6 / squash;
      if (typeof ctx.beginPath === 'function' && typeof ctx.ellipse === 'function') {
        ctx.fillStyle = 'rgba(56, 189, 248, 0.88)';
        ctx.beginPath();
        ctx.ellipse(x, y, rx, ry, 0, 0, Math.PI * 2);
        if (typeof ctx.fill === 'function') ctx.fill();
      } else {
        drawCircle(ctx, x, y, 7, 'rgba(56, 189, 248, 0.88)');
      }
      drawCircle(ctx, x - 2.2, y - 2.2, 1.5, 'rgba(255, 255, 255, 0.7)');
      drawCircle(ctx, x + dir * 2 - 1.8, y, 1.1, '#0f172a');
      drawCircle(ctx, x + dir * 2 + 1.8, y, 1.1, '#0f172a');
      return;
    }

    if (petId === 'clawd') {
      const clawLift = Math.sin(t * 7) * 1.5;
      drawCircle(ctx, x, y + 1, 6.2, '#ef4444', '#991b1b', 1);
      drawCircle(ctx, x - 6.5, y - 2 - clawLift, 2.4, '#f87171', '#991b1b', 1);
      drawCircle(ctx, x + 6.5, y - 2 + clawLift, 2.4, '#f87171', '#991b1b', 1);
      drawCircle(ctx, x - 2, y - 1.5, 1.1, '#0f172a');
      drawCircle(ctx, x + 2, y - 1.5, 1.1, '#0f172a');
      return;
    }

    if (petId === 'drone') {
      drawCircle(ctx, x, y - 2, 6.2, '#1e293b', '#22d3ee', 1.4);
      drawCircle(ctx, x + dir * 1.5, y - 2, 2.6, '#22d3ee');
      if (typeof ctx.fillRect === 'function') {
        ctx.fillStyle = '#64748b';
        ctx.fillRect(x - 9, y - 4, 3, 4);
        ctx.fillRect(x + 6, y - 4, 3, 4);
      }
      drawCircle(ctx, x, y - 9.5, 1.5, '#f472b6');
      return;
    }

    if (petId === 'ghostcat') {
      drawCircle(ctx, x, y - 1, 6.5, 'rgba(196, 181, 253, 0.86)', '#ede9fe', 1);
      if (
        typeof ctx.beginPath === 'function' &&
        typeof ctx.moveTo === 'function' &&
        typeof ctx.lineTo === 'function' &&
        typeof ctx.fill === 'function'
      ) {
        ctx.fillStyle = 'rgba(196, 181, 253, 0.9)';
        ctx.beginPath();
        ctx.moveTo(x - 5.5, y - 4);
        ctx.lineTo(x - 4, y - 10);
        ctx.lineTo(x - 1, y - 6);
        ctx.moveTo(x + 1, y - 6);
        ctx.lineTo(x + 4, y - 10);
        ctx.lineTo(x + 5.5, y - 4);
        ctx.fill();
      }
      drawCircle(ctx, x + dir * 1.5 - 2, y - 1.5, 1.1, '#312e81');
      drawCircle(ctx, x + dir * 1.5 + 2, y - 1.5, 1.1, '#312e81');
      return;
    }

    if (petId === 'whale') {
      if (typeof ctx.beginPath === 'function' && typeof ctx.ellipse === 'function') {
        ctx.fillStyle = '#3b82f6';
        ctx.beginPath();
        ctx.ellipse(x, y, 8.5, 5.2, 0, 0, Math.PI * 2);
        if (typeof ctx.fill === 'function') ctx.fill();
        ctx.fillStyle = '#dbeafe';
        ctx.beginPath();
        ctx.ellipse(x, y + 2.2, 6, 2.2, 0, 0, Math.PI * 2);
        if (typeof ctx.fill === 'function') ctx.fill();
      } else {
        drawCircle(ctx, x, y, 7, '#3b82f6');
      }
      drawCircle(ctx, x - dir * 9, y - 1.5, 2.6, '#60a5fa');
      drawCircle(ctx, x + dir * 4, y - 1, 1.1, '#0f172a');
      drawCircle(ctx, x, y - 7 - Math.abs(Math.sin(t * 4)) * 2, 1.6, 'rgba(186, 230, 253, 0.85)');
    }
  });
}

const TRAIL_PALETTES = {
  neon: ['#22d3ee', '#f472b6', '#a855f7'],
  sakura: ['#fbcfe8', '#f9a8d4', '#fda4af'],
  bubbles: ['#7dd3fc', '#bae6fd', '#e0f2fe'],
  vapor: ['#f472b6', '#2dd4bf', '#c084fc'],
  gold: ['#fde047', '#fbbf24', '#fef08a']
};

export function spawnTrailParticle(list, x, y, trailId) {
  if (!Array.isArray(list) || !trailId || trailId === 'none') return;
  const palette = TRAIL_PALETTES[trailId];
  if (!palette) return;

  if (list.length >= 160) {
    list.shift();
  }

  const px = Number.isFinite(Number(x)) ? Number(x) : 0;
  const py = Number.isFinite(Number(y)) ? Number(y) : 0;
  const color = palette[Math.floor(Math.random() * palette.length)];
  const maxLife = trailId === 'sakura' ? 0.95 : trailId === 'bubbles' ? 0.85 : 0.65;

  list.push({
    x: px + (Math.random() - 0.5) * 10,
    y: py + (Math.random() - 0.5) * 6,
    vx: (Math.random() - 0.5) * (trailId === 'sakura' ? 24 : 16),
    vy: trailId === 'bubbles' ? -18 - Math.random() * 14 : trailId === 'sakura' ? 10 + Math.random() * 10 : -8 - Math.random() * 12,
    life: maxLife,
    maxLife,
    size: trailId === 'bubbles' ? 2.5 + Math.random() * 2.5 : 2 + Math.random() * 2,
    color,
    trailId,
    phase: Math.random() * Math.PI * 2
  });
}

export function updateAndDrawTrails(ctx, list, dt = 0.016, camX = 0, camY = 0) {
  if (!Array.isArray(list)) return;
  const step = Number.isFinite(Number(dt)) && Number(dt) >= 0 ? Number(dt) : 0.016;
  const cx = Number.isFinite(Number(camX)) ? Number(camX) : 0;
  const cy = Number.isFinite(Number(camY)) ? Number(camY) : 0;

  for (let i = list.length - 1; i >= 0; i -= 1) {
    const p = list[i];
    if (!p || typeof p !== 'object') {
      list.splice(i, 1);
      continue;
    }
    p.life = (Number(p.life) || 0) - step;
    if (p.life <= 0) {
      list.splice(i, 1);
      continue;
    }
    p.x = (Number(p.x) || 0) + (Number(p.vx) || 0) * step;
    p.y = (Number(p.y) || 0) + (Number(p.vy) || 0) * step;
    if (p.trailId === 'sakura') {
      p.x += Math.sin((p.phase || 0) + p.life * 8) * 14 * step;
    }
  }

  if (!isValidCtx(ctx)) return;

  withCtxState(ctx, () => {
    for (const p of list) {
      const alpha = Math.max(0, Math.min(1, p.life / (p.maxLife || 1)));
      const drawX = p.x - cx;
      const drawY = p.y - cy;
      ctx.globalAlpha = alpha;

      if (p.trailId === 'bubbles') {
        drawCircle(ctx, drawX, drawY, p.size, 'rgba(186, 230, 253, 0.25)', p.color, 1);
      } else if (p.trailId === 'gold') {
        drawStar4(ctx, drawX, drawY, p.size * 1.1, p.color);
      } else if (p.trailId === 'vapor' || p.trailId === 'neon') {
        if (typeof ctx.fillRect === 'function') {
          ctx.fillStyle = p.color;
          ctx.fillRect(drawX - p.size * 0.5, drawY - p.size * 0.5, p.size, p.size);
        } else {
          drawCircle(ctx, drawX, drawY, p.size * 0.6, p.color);
        }
      } else {
        drawCircle(ctx, drawX, drawY, p.size * 0.75, p.color);
      }
    }
  });
}
