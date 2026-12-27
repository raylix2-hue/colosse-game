// Persistent game state, 6 skins, 20 complete upgrades (for random 3-card end-of-level draft & shop),
// daily rewards, and 8 destructible post-boss building tiers!

export const SKINS = [
  {
    id: 'royal',
    name: 'Bleu Colosse',
    price: 0,
    primary: '#1C7EFF',
    secondary: '#125BD1',
    accent: '#59B2FF',
    badge: 'Classique'
  },
  {
    id: 'coral',
    name: 'Corail Pop',
    price: 120,
    primary: '#F2543D',
    secondary: '#C93823',
    accent: '#FF8A75',
    badge: 'Pop'
  },
  {
    id: 'emerald',
    name: 'Émeraude',
    price: 240,
    primary: '#16C172',
    secondary: '#0E9153',
    accent: '#63E6A4',
    badge: 'Frais'
  },
  {
    id: 'gold',
    name: 'Or Impérial',
    price: 400,
    primary: '#FFC828',
    secondary: '#D99A07',
    accent: '#FFE57F',
    badge: 'Élite'
  },
  {
    id: 'noel',
    name: 'Lutin Noël',
    price: 550,
    primary: '#15803D',
    secondary: '#0F5C2C',
    accent: '#EF4444',
    badge: 'Fêtes'
  },
  {
    id: 'obsidian',
    name: 'Nuit Bleue',
    price: 800,
    primary: '#1E293B',
    secondary: '#0F172A',
    accent: '#38BDF8',
    badge: 'Ultime'
  }
];

// 20 distinct, complete upgrades used BOTH in the random 3-card end-of-level draft AND in the Boutique!
export const ALL_UPGRADES = [
  {
    id: 'startTroops',
    name: 'Renforts départ',
    desc: '+4 soldats au départ',
    baseCost: 45,
    costStep: 40,
    maxLevel: 10,
    icon: 'troops',
    rarity: 'common'
  },
  {
    id: 'grandsBras',
    name: 'Grands bras',
    desc: 'Frappe +22% plus fort',
    baseCost: 75,
    costStep: 75,
    maxLevel: 5,
    icon: 'arms',
    rarity: 'rare'
  },
  {
    id: 'casque',
    name: 'Casque blindé',
    desc: '-18% de pertes',
    baseCost: 75,
    costStep: 75,
    maxLevel: 5,
    icon: 'helmet',
    rarity: 'rare'
  },
  {
    id: 'baskets',
    name: 'Baskets turbo',
    desc: 'Court +10% plus vite',
    baseCost: 70,
    costStep: 70,
    maxLevel: 5,
    icon: 'sneakers',
    rarity: 'common'
  },
  {
    id: 'aimant',
    name: 'Aimant recrues',
    desc: 'Attire les gris de loin',
    baseCost: 65,
    costStep: 60,
    maxLevel: 5,
    icon: 'magnet',
    rarity: 'common'
  },
  {
    id: 'demolisseur',
    name: 'Démolisseur',
    desc: '+30% contre immeubles',
    baseCost: 85,
    costStep: 80,
    maxLevel: 5,
    icon: 'wrecking',
    rarity: 'epic'
  },
  {
    id: 'poingsFoudre',
    name: 'Poings foudre',
    desc: '+22% dégâts par tap',
    baseCost: 85,
    costStep: 85,
    maxLevel: 5,
    icon: 'fist',
    rarity: 'epic'
  },
  {
    id: 'bouclier',
    name: 'Bouclier départ',
    desc: 'Bloque 1 piège mortel',
    baseCost: 110,
    costStep: 110,
    maxLevel: 3,
    icon: 'shield',
    rarity: 'epic'
  },
  {
    id: 'coinBoost',
    name: 'Trésor royal',
    desc: '+25% pièces gagnées',
    baseCost: 60,
    costStep: 55,
    maxLevel: 8,
    icon: 'coin',
    rarity: 'common'
  },
  {
    id: 'critique',
    name: 'Coup critique',
    desc: '18% chance dégâts ×2',
    baseCost: 95,
    costStep: 90,
    maxLevel: 5,
    icon: 'fist',
    rarity: 'epic'
  },
  {
    id: 'clonage',
    name: 'Clonage portail',
    desc: '+3 aux portails bleus',
    baseCost: 70,
    costStep: 65,
    maxLevel: 5,
    icon: 'troops',
    rarity: 'rare'
  },
  {
    id: 'pillage',
    name: 'Butin rouge',
    desc: '+2 pièces / rouge battu',
    baseCost: 65,
    costStep: 60,
    maxLevel: 5,
    icon: 'coin',
    rarity: 'common'
  },
  {
    id: 'fosseBonus',
    name: 'Pont généreux',
    desc: '+10 soldats en fosse',
    baseCost: 70,
    costStep: 65,
    maxLevel: 5,
    icon: 'brick',
    rarity: 'rare'
  },
  {
    id: 'architecte',
    name: 'Brise-briques',
    desc: '-22% coût des murs',
    baseCost: 80,
    costStep: 75,
    maxLevel: 4,
    icon: 'wrecking',
    rarity: 'rare'
  },
  {
    id: 'charisme',
    name: 'Charisme',
    desc: '+2 recrues par groupe',
    baseCost: 75,
    costStep: 70,
    maxLevel: 5,
    icon: 'magnet',
    rarity: 'rare'
  },
  {
    id: 'tremplinPlus',
    name: 'Super ressorts',
    desc: '+5 soldats au saut',
    baseCost: 65,
    costStep: 60,
    maxLevel: 4,
    icon: 'sneakers',
    rarity: 'common'
  },
  {
    id: 'coffreOr',
    name: 'Coffre chanceux',
    desc: '+25 pièces par coffre',
    baseCost: 70,
    costStep: 65,
    maxLevel: 5,
    icon: 'gift',
    rarity: 'rare'
  },
  {
    id: 'secondSouffle',
    name: 'Second souffle',
    desc: 'Survit à 0 avec +8',
    baseCost: 130,
    costStep: 130,
    maxLevel: 3,
    icon: 'shield',
    rarity: 'legendary'
  },
  {
    id: 'ondeChoc',
    name: 'Onde sismique',
    desc: 'Ralentit le Boss',
    baseCost: 95,
    costStep: 90,
    maxLevel: 4,
    icon: 'fist',
    rarity: 'epic'
  },
  {
    id: 'titanSupreme',
    name: 'Titan suprême',
    desc: 'Colosse +12% géant',
    baseCost: 140,
    costStep: 140,
    maxLevel: 5,
    icon: 'arms',
    rarity: 'legendary'
  }
];

export const UPGRADES_BY_ID = Object.fromEntries(ALL_UPGRADES.map((u) => [u.id, u]));

// 24 progressively taller destructible landmarks after the Boss fight (Kiosque 2,5 m -> Tour Eiffel 330 m -> Fusée 1200 m!)
export const DESTRUCTIBLE_BUILDINGS = [
  { tier: 1, style: 'box', name: 'Kiosque', meters: 2.5, hp: 10, coins: 4, w: 3.2, d: 2.6, h: 2.1, floors: 1, color: 0xf4ebe1, roof: 0xf2543d },
  { tier: 2, style: 'box', name: 'Abribus', meters: 3.5, hp: 13, coins: 5, w: 3.5, d: 2.4, h: 2.5, floors: 1, color: 0xdbeafe, roof: 0x1c7eff },
  { tier: 3, style: 'box', name: 'Maisonnette', meters: 5, hp: 16, coins: 6, w: 3.8, d: 2.9, h: 3.1, floors: 2, color: 0xefe3d5, roof: 0xeb5e47 },
  { tier: 4, style: 'box', name: 'Boulangerie', meters: 7, hp: 20, coins: 7, w: 4.1, d: 3.0, h: 3.7, floors: 2, color: 0xfde68a, roof: 0xd97706 },
  { tier: 5, style: 'box', name: 'Villa', meters: 9, hp: 25, coins: 8, w: 4.4, d: 3.2, h: 4.3, floors: 3, color: 0xe8dacb, roof: 0x1c7eff },
  { tier: 6, style: 'box', name: 'Garage', meters: 11, hp: 30, coins: 9, w: 4.7, d: 3.2, h: 4.8, floors: 2, color: 0xe2e8f0, roof: 0x475569 },
  { tier: 7, style: 'box', name: 'Petit Immeuble', meters: 14, hp: 36, coins: 11, w: 4.8, d: 3.4, h: 5.5, floors: 3, color: 0xf2e9df, roof: 0xf2543d },
  { tier: 8, style: 'box', name: "Immeuble d'angle", meters: 17, hp: 43, coins: 12, w: 5.0, d: 3.5, h: 6.2, floors: 4, color: 0xfce7f3, roof: 0xdb2777 },
  { tier: 9, style: 'box', name: 'Haussmann', meters: 21, hp: 51, coins: 14, w: 5.3, d: 3.6, h: 7.0, floors: 5, color: 0xe5d7c8, roof: 0x334155 },
  { tier: 10, style: 'box', name: 'Résidence', meters: 25, hp: 60, coins: 16, w: 5.5, d: 3.7, h: 7.8, floors: 5, color: 0xede2d6, roof: 0xeb5e47 },
  { tier: 11, style: 'box', name: 'Hôtel Luxe', meters: 30, hp: 70, coins: 18, w: 5.7, d: 3.8, h: 8.6, floors: 6, color: 0xfef3c7, roof: 0xf59e0b },
  { tier: 12, style: 'watertower', name: "Château d'eau", meters: 36, hp: 82, coins: 20, w: 4.6, d: 3.6, h: 9.2, floors: 4, color: 0xe0f2fe, roof: 0x0284c7 },
  { tier: 13, style: 'church', name: 'Cathédrale', meters: 43, hp: 96, coins: 22, w: 5.6, d: 3.9, h: 10.2, floors: 5, color: 0xf5f5f4, roof: 0x64748b },
  { tier: 14, style: 'arch', name: 'Arc de Triomphe', meters: 50, hp: 112, coins: 26, w: 6.6, d: 3.6, h: 9.8, floors: 4, color: 0xf3ead8, roof: 0xc2b29b },
  { tier: 15, style: 'spire', name: 'Beffroi', meters: 60, hp: 130, coins: 28, w: 4.4, d: 3.6, h: 11.4, floors: 6, color: 0xfde8d0, roof: 0x9a3412 },
  { tier: 16, style: 'obelisk', name: 'Obélisque', meters: 72, hp: 150, coins: 32, w: 3.2, d: 3.0, h: 12.6, floors: 6, color: 0xfef08a, roof: 0xd97706 },
  { tier: 17, style: 'pyramid', name: 'Pyramide Verre', meters: 85, hp: 172, coins: 35, w: 6.8, d: 4.6, h: 9.8, floors: 5, color: 0x7dd3fc, roof: 0x0ea5e9 },
  { tier: 18, style: 'box', name: 'Tour Bureaux', meters: 105, hp: 198, coins: 40, w: 5.8, d: 4.0, h: 13.5, floors: 7, color: 0xdce6f5, roof: 0x1c7eff },
  { tier: 19, style: 'box', name: 'Gratte-Ciel', meters: 130, hp: 228, coins: 45, w: 6.2, d: 4.2, h: 15.0, floors: 8, color: 0xcfe0fa, roof: 0xffc828 },
  { tier: 20, style: 'spire', name: 'Empire Tower', meters: 165, hp: 262, coins: 52, w: 5.8, d: 4.1, h: 16.4, floors: 8, color: 0xe2e8f0, roof: 0x2563eb },
  { tier: 21, style: 'spire', name: "Flèche d'Or", meters: 210, hp: 300, coins: 60, w: 5.4, d: 3.9, h: 17.5, floors: 8, color: 0xfef08a, roof: 0xeab308 },
  { tier: 22, style: 'eiffel', name: 'Tour Eiffel', meters: 330, hp: 355, coins: 85, w: 6.6, d: 4.8, h: 19.5, floors: 9, color: 0xc49a6c, roof: 0x8b5e34 },
  { tier: 23, style: 'burj', name: 'Burj Khalifa', meters: 828, hp: 430, coins: 120, w: 6.2, d: 4.4, h: 22.0, floors: 9, color: 0xbae6fd, roof: 0x0284c7 },
  { tier: 24, style: 'rocket', name: 'Fusée Spatiale', meters: 1200, hp: 520, coins: 200, w: 5.2, d: 4.0, h: 23.5, floors: 8, color: 0xf8fafc, roof: 0xef4444 }
];

export const HEIGHT_LANDMARKS = [
  { meters: 2.5, label: 'Kiosque', icon: 'bus' },
  { meters: 25, label: 'Immeuble', icon: 'house' },
  { meters: 50, label: 'Arc de Triomphe', icon: 'building' },
  { meters: 330, label: 'Tour Eiffel', icon: 'tower' },
  { meters: 1200, label: 'Fusée Spatiale', icon: 'sky' }
];

export const DAILY_REWARDS = [
  { day: 1, coins: 30, label: '30' },
  { day: 2, coins: 40, label: '40' },
  { day: 3, coins: 50, label: '50' },
  { day: 4, coins: 60, label: '60' },
  { day: 5, coins: 80, label: '80' },
  { day: 6, coins: 100, label: '100' },
  { day: 7, coins: 200, label: '200' }
];

const STORAGE_KEY = 'colosse_save_v3';

function defaultUpgradesMap() {
  const m = {};
  ALL_UPGRADES.forEach((u) => {
    m[u.id] = 0;
  });
  return m;
}

function defaultState() {
  return {
    coins: 73,
    currentLevel: 1,
    unlockedLevel: 1,
    levelStars: {},
    deathMarkers: {},
    bestHeight: 0,
    selectedSkin: 'royal',
    ownedSkins: ['royal'],
    upgrades: defaultUpgradesMap(),
    options: {
      sfx: true,
      music: true,
      shake: true,
      shadows: true
    },
    daily: {
      streak: 0,
      lastClaimDate: null
    },
    stats: {
      runsPlayed: 0,
      wallsSmashed: 0,
      buildingsDestroyed: 0,
      bossesDefeated: 0
    },
    tempBoostTroops: 0
  };
}

export function loadState() {
  try {
    const raw = localStorage.getItem(STORAGE_KEY) || localStorage.getItem('colosse_save_v2');
    if (!raw) return defaultState();
    const parsed = JSON.parse(raw);
    const def = defaultState();
    // Migrate legacy bonuses into unified upgrades map
    const mergedUpgrades = { ...def.upgrades, ...(parsed.bonuses || {}), ...(parsed.upgrades || {}) };
    return {
      ...def,
      ...parsed,
      upgrades: mergedUpgrades,
      options: { ...def.options, ...(parsed.options || {}) },
      daily: { ...def.daily, ...(parsed.daily || {}) },
      stats: { ...def.stats, ...(parsed.stats || {}) }
    };
  } catch {
    return defaultState();
  }
}

export function saveState(state) {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
  } catch {
    // ignore quota errors
  }
}

export function resetState() {
  const fresh = defaultState();
  saveState(fresh);
  return fresh;
}

export function getSkin(skinId) {
  return SKINS.find((s) => s.id === skinId) || SKINS[0];
}

export function getUpgradeLevel(state, id) {
  const u = UPGRADES_BY_ID[id];
  if (!u) return 0;
  return Math.min(u.maxLevel, state?.upgrades?.[id] || 0);
}

// Keep backwards-compatible alias
export const getBonusLevel = getUpgradeLevel;

export function getUpgradeCost(upgradeId, currentLevel) {
  const u = UPGRADES_BY_ID[upgradeId];
  return u.baseCost + currentLevel * u.costStep;
}

// Pick 3 random distinct non-maxed upgrades from the 20-upgrade pool!
export function pickRandomBonusDraft(state, count = 3) {
  const available = ALL_UPGRADES.filter((u) => getUpgradeLevel(state, u.id) < u.maxLevel);
  const pool = available.length >= count ? [...available] : [...ALL_UPGRADES];
  // Fisher-Yates shuffle
  for (let i = pool.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [pool[i], pool[j]] = [pool[j], pool[i]];
  }
  return pool.slice(0, count);
}

export function getTodayKey() {
  const d = new Date();
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
}

export function canClaimDaily(state) {
  return state.daily.lastClaimDate !== getTodayKey();
}

export function claimDailyReward(state) {
  const today = getTodayKey();
  if (state.daily.lastClaimDate === today) return null;
  const dayIndex = state.daily.streak % DAILY_REWARDS.length;
  const reward = DAILY_REWARDS[dayIndex];
  state.coins += reward.coins;
  state.daily.streak += 1;
  state.daily.lastClaimDate = today;
  saveState(state);
  return reward;
}

export function formatHeightFr(meters) {
  if (!meters || meters <= 0) return '0 m';
  return `${Number(meters).toFixed(1).replace('.0', '').replace('.', ',')} m`;
}
