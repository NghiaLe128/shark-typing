export type DifficultyMode = 'de' | 'vua' | 'kho';
export type WordPack = 'progression' | 'alphabet' | 'english' | 'vietnamese';

export interface StageConfig {
  id: number;
  code: string;
  name: string;
  subtitle: string;
  targetCount: number;
  baseSpeed: number; // % of arena width per second
  spawnIntervalMs: number;
  maxConcurrent: number;
  xpPerWord: number;
  hint: string;
}

export const DIFFICULTY_SETTINGS: Record<
  DifficultyMode,
  {
    label: string;
    description: string;
    speedMultiplier: number;
    spawnMultiplier: number;
    maxConcurrentBonus: number;
    hearts: number;
  }
> = {
  de: {
    label: 'Dễ',
    description: 'Bơi rất chậm · 5 tim · Hợp bé mới tập gõ',
    speedMultiplier: 0.72,
    spawnMultiplier: 1.25,
    maxConcurrentBonus: 0,
    hearts: 5,
  },
  vua: {
    label: 'Vừa',
    description: 'Tốc độ chuẩn Lớp 1 · 3 tim',
    speedMultiplier: 1.0,
    spawnMultiplier: 1.0,
    maxConcurrentBonus: 0,
    hearts: 3,
  },
  kho: {
    label: 'Khó',
    description: 'Cá bơi nhanh hơn · Nhiều cá cùng lúc',
    speedMultiplier: 1.32,
    spawnMultiplier: 0.82,
    maxConcurrentBonus: 1,
    hearts: 3,
  },
};

export const WORD_PACK_INFO: Record<
  WordPack,
  {
    label: string;
    shortDesc: string;
  }
> = {
  progression: {
    label: 'Lộ trình Lớp 1',
    shortDesc: 'Từ 1 chữ cái → 2 chữ → 3–5 chữ tăng dần',
  },
  alphabet: {
    label: 'Chữ cái A–Z',
    shortDesc: 'Chỉ gõ từng chữ cái đơn cho bé làm quen phím',
  },
  vietnamese: {
    label: 'Tiếng Việt dễ',
    shortDesc: 'Chữ cái và từ Tiếng Việt không dấu quen thuộc',
  },
  english: {
    label: 'Tiếng Anh Lớp 1',
    shortDesc: 'Từ vựng Tiếng Anh 2–5 chữ cái ngắn, dễ nhớ',
  },
};

export const STAGES: StageConfig[] = [
  {
    id: 1,
    code: 'MÀN 01',
    name: 'ĐẠI DƯƠNG MẬT ONG',
    subtitle: 'Làm quen từng chữ cái đơn',
    targetCount: 10,
    baseSpeed: 4.8,
    spawnIntervalMs: 2700,
    maxConcurrent: 2,
    xpPerWord: 10,
    hint: 'Gõ đúng 1 chữ cái dưới bụng cá mập để bắn tia mật ong!',
  },
  {
    id: 2,
    code: 'MÀN 02',
    name: 'RẠN SAN HÔ SẮC MÀU',
    subtitle: 'Ghép vần 2 chữ cái siêu dễ',
    targetCount: 12,
    baseSpeed: 5.5,
    spawnIntervalMs: 2500,
    maxConcurrent: 2,
    xpPerWord: 15,
    hint: 'Gõ lần lượt từng chữ cái từ trái sang phải nhé!',
  },
  {
    id: 3,
    code: 'MÀN 03',
    name: 'VỊNH NGỌC TRAI',
    subtitle: 'Từ 3 chữ cái thân thuộc',
    targetCount: 14,
    baseSpeed: 6.2,
    spawnIntervalMs: 2350,
    maxConcurrent: 3,
    xpPerWord: 20,
    hint: 'Tập trung gõ hết 1 chú cá mập trước khi chuyển sang chú khác!',
  },
  {
    id: 4,
    code: 'MÀN 04',
    name: 'RỪNG TẢO BIỂN',
    subtitle: 'Từ 4 chữ cái và tốc độ tăng dần',
    targetCount: 16,
    baseSpeed: 7.0,
    spawnIntervalMs: 2150,
    maxConcurrent: 3,
    xpPerWord: 25,
    hint: 'Cá mập bơi nhanh hơn rồi, chú ý chú cá ở gần tàu ngầm nhất!',
  },
  {
    id: 5,
    code: 'MÀN 05',
    name: 'VỰC THẲM KHO BÁU',
    subtitle: 'Thử thách 5 chữ cái siêu xạ thủ',
    targetCount: 18,
    baseSpeed: 7.8,
    spawnIntervalMs: 1950,
    maxConcurrent: 4,
    xpPerWord: 30,
    hint: 'Chặng cuối rồi! Giữ bình tĩnh và gõ chính xác từng chữ nhé!',
  },
];

const SINGLE_EASY_LETTERS = [
  'a', 'o', 'e', 'i', 'u', 'b', 'c', 'd', 'g', 'h',
  'k', 'l', 'm', 'n', 'p', 'r', 's', 't', 'v',
];

const SINGLE_ALL_LETTERS = [
  'a', 'b', 'c', 'd', 'e', 'f', 'g', 'h', 'i', 'j', 'k', 'l', 'm',
  'n', 'o', 'p', 'q', 'r', 's', 't', 'u', 'v', 'w', 'x', 'y', 'z',
];

const TWO_LETTER_EASY = [
  'ba', 'be', 'bi', 'bo', 'bu', 'ca', 'co', 'cu', 'da', 'de',
  'di', 'do', 'du', 'ga', 'go', 'ha', 'he', 'hi', 'ho', 'la',
  'le', 'li', 'lo', 'ma', 'me', 'mi', 'mo', 'na', 'no', 'nu',
  'ta', 'te', 'to', 'tu', 'va', 've', 'vi', 'vo', 'sa', 'so',
];

const THREE_LETTER_MIX = [
  'cat', 'dog', 'bee', 'sun', 'hat', 'cup', 'pen', 'red', 'map', 'box',
  'ant', 'cow', 'pig', 'bus', 'car', 'toy', 'mom', 'dad', 'sea', 'sky',
  'cua', 'tom', 'hoa', 'sao', 'may', 'gio', 'mua', 'cam', 'dao', 'ban',
];

const THREE_LETTER_VN = [
  'cua', 'tom', 'hoa', 'sao', 'may', 'gio', 'mua', 'cam', 'dao', 'ban',
  'con', 'meo', 'cho', 'voi', 'sau', 'rau', 'lua', 'ngo', 'kho', 'non',
  'dep', 'vui', 'cho', 'nha', 'cay', 'nui', 'mat', 'tay', 'toc', 'tai',
];

const THREE_LETTER_EN = [
  'cat', 'dog', 'bee', 'sun', 'hat', 'cup', 'pen', 'red', 'map', 'box',
  'ant', 'cow', 'pig', 'bus', 'car', 'toy', 'mom', 'dad', 'sea', 'sky',
  'owl', 'fox', 'bug', 'egg', 'ice', 'jam', 'key', 'run', 'fly', 'fan',
];

const FOUR_LETTER_EN = [
  'fish', 'star', 'moon', 'frog', 'bird', 'duck', 'crab', 'ship', 'book', 'tree',
  'milk', 'cake', 'blue', 'pink', 'gold', 'swim', 'jump', 'play', 'ball', 'bear',
  'lion', 'rain', 'wind', 'snow', 'leaf', 'hand', 'foot', 'baby', 'home', 'love',
];

const FOUR_LETTER_VN = [
  'chim', 'buom', 'xanh', 'vang', 'hong', 'thuy', 'song', 'bien', 'hang', 'chao',
  'bap', 'khoa', 'ngon', 'ngoan', 'sach', 'chay', 'nhay', 'hat', 'cuoi', 'nghe',
  'khen', 'vong', 'long', 'rung', 'suoi', 'muon', 'trai', 'ngot', 'thom', 'tuoi',
].filter((w) => w.length === 4);

const FIVE_LETTER_EN = [
  'shark', 'whale', 'coral', 'ocean', 'honey', 'apple', 'happy', 'water', 'smile',
  'tiger', 'zebra', 'cloud', 'sunny', 'green', 'sweet', 'magic', 'pearl', 'candy',
  'grape', 'lemon', 'peach', 'music', 'dance', 'light', 'heart', 'shell', 'beach',
];

const FIVE_LETTER_VN = [
  'trang', 'ngoan', 'thuong', 'buoi', 'chuoi', 'xoai', 'mang', 'giang', 'phuong',
  'duong', 'vuong', 'trung', 'nguon', 'suong', 'khong', 'thanh', 'chinh', 'nhanh',
  'hoang', 'quang', 'sao', 'tranh', 'khoe', 'gioi', 'tuyet', 'xinh', 'ngoc',
].filter((w) => w.length === 5);

export function getWordsForStage(stageId: number, pack: WordPack): string[] {
  const clampedStage = Math.min(Math.max(stageId, 1), 5);

  if (pack === 'alphabet') {
    if (clampedStage === 1) return ['a', 'o', 'e', 'i', 'u', 'b', 'c', 'm', 'n', 'l'];
    if (clampedStage === 2) return SINGLE_EASY_LETTERS;
    return SINGLE_ALL_LETTERS;
  }

  if (pack === 'vietnamese') {
    switch (clampedStage) {
      case 1:
        return SINGLE_EASY_LETTERS;
      case 2:
        return TWO_LETTER_EASY;
      case 3:
        return THREE_LETTER_VN;
      case 4:
        return FOUR_LETTER_VN;
      case 5:
      default:
        return FIVE_LETTER_VN;
    }
  }

  if (pack === 'english') {
    switch (clampedStage) {
      case 1:
        return ['a', 'b', 'c', 'd', 'e', 'g', 'h', 'm', 'o', 's', 't', 'be', 'go', 'hi', 'no', 'up'];
      case 2:
        return ['at', 'in', 'on', 'up', 'go', 'no', 'we', 'he', 'me', 'my', 'by', 'do', 'to', 'so', 'hi', 'ok'];
      case 3:
        return THREE_LETTER_EN;
      case 4:
        return FOUR_LETTER_EN;
      case 5:
      default:
        return FIVE_LETTER_EN;
    }
  }

  // Default: 'progression' (Lộ trình Lớp 1)
  switch (clampedStage) {
    case 1:
      return SINGLE_EASY_LETTERS;
    case 2:
      return TWO_LETTER_EASY;
    case 3:
      return THREE_LETTER_MIX;
    case 4:
      return FOUR_LETTER_EN;
    case 5:
    default:
      return FIVE_LETTER_EN;
  }
}

export function pickNextWord(
  stageId: number,
  pack: WordPack,
  activeWords: string[],
  recentWords: string[]
): string {
  const pool = getWordsForStage(stageId, pack);
  const activeFirstLetters = new Set(activeWords.map((w) => w[0]));
  const activeSet = new Set(activeWords);
  const recentSet = new Set(recentWords.slice(-6));

  // First try: unique first letter (crucial for Grade 1 clarity!) and not recently used
  const ideal = pool.filter(
    (w) => !activeSet.has(w) && !activeFirstLetters.has(w[0]) && !recentSet.has(w)
  );
  if (ideal.length > 0) {
    return ideal[Math.floor(Math.random() * ideal.length)];
  }

  // Second try: unique first letter among active sharks
  const uniqueFirst = pool.filter((w) => !activeSet.has(w) && !activeFirstLetters.has(w[0]));
  if (uniqueFirst.length > 0) {
    return uniqueFirst[Math.floor(Math.random() * uniqueFirst.length)];
  }

  // Fallback: any word not currently active
  const notActive = pool.filter((w) => !activeSet.has(w));
  if (notActive.length > 0) {
    return notActive[Math.floor(Math.random() * notActive.length)];
  }

  return pool[Math.floor(Math.random() * pool.length)];
}

export interface EndlessTierInfo {
  tier: number;
  code: string;
  name: string;
  subtitle: string;
  progressInTier: number;
  tierTarget: number;
  baseSpeed: number;
  spawnIntervalMs: number;
  maxConcurrent: number;
  xpPerWord: number;
}

export function getEndlessTier(totalDefeated: number): EndlessTierInfo {
  // Tier thresholds: 10, +12 (22), +14 (36), +16 (52), then +18 per tier endlessly
  const thresholds = [
    { start: 0, target: 10 },
    { start: 10, target: 12 },
    { start: 22, target: 14 },
    { start: 36, target: 16 },
  ];

  let tier = 1;
  let progressInTier = totalDefeated;
  let tierTarget = 10;

  if (totalDefeated < 10) {
    tier = 1;
    progressInTier = totalDefeated;
    tierTarget = 10;
  } else if (totalDefeated < 22) {
    tier = 2;
    progressInTier = totalDefeated - 10;
    tierTarget = 12;
  } else if (totalDefeated < 36) {
    tier = 3;
    progressInTier = totalDefeated - 22;
    tierTarget = 14;
  } else if (totalDefeated < 52) {
    tier = 4;
    progressInTier = totalDefeated - 36;
    tierTarget = 16;
  } else {
    const beyond = totalDefeated - 52;
    const extraTier = Math.floor(beyond / 18);
    tier = 5 + extraTier;
    progressInTier = beyond % 18;
    tierTarget = 18;
  }

  void thresholds;

  const baseStage = STAGES[Math.min(tier - 1, STAGES.length - 1)];
  const extraTiers = Math.max(0, tier - STAGES.length);

  // Continuous speed scaling with total sharks defeated
  const continuousSpeedBoost = Math.min(4.5, totalDefeated * 0.045);
  const continuousSpawnReduction = Math.min(1150, totalDefeated * 14);

  return {
    tier,
    code: `MÀN ${String(tier).padStart(2, '0')}`,
    name: tier <= 5 ? baseStage.name : 'ĐẠI DƯƠNG VÔ TẬN',
    subtitle:
      tier <= 5
        ? baseStage.subtitle
        : `Siêu tốc độ · Cấp ${tier}`,
    progressInTier,
    tierTarget,
    baseSpeed: Math.min(13.0, 4.4 + continuousSpeedBoost + extraTiers * 0.25),
    spawnIntervalMs: Math.max(1100, 2600 - continuousSpawnReduction),
    maxConcurrent: Math.min(5, baseStage.maxConcurrent + Math.floor(extraTiers / 2)),
    xpPerWord: baseStage.xpPerWord + extraTiers * 5,
  };
}

