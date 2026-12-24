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

// 8 progressively taller destructible buildings after the Boss fight!
export const DESTRUCTIBLE_BUILDINGS = [
  { tier: 1, name: 'Kiosque', meters: 2.5, hp: 10, coins: 8, w: 3.4, d: 2.8, h: 2.2, floors: 1, color: 0xf4ebe1, roof: 0xf2543d },
  { tier: 2, name: 'Maisonnette', meters: 4.5, hp: 16, coins: 12, w: 4.0, d: 3.1, h: 3.4, floors: 2, color: 0xefe3d5, roof: 0xeb5e47 },
  { tier: 3, name: 'Villa', meters: 7.5, hp: 24, coins: 16, w: 4.5, d: 3.3, h: 4.8, floors: 3, color: 0xe8dacb, roof: 0x1c7eff },
  { tier: 4, name: 'Petit Immeuble', meters: 11.0, hp: 34, coins: 22, w: 5.0, d: 3.5, h: 6.4, floors: 4, color: 0xf2e9df, roof: 0xf2543d },
  { tier: 5, name: 'Haussmann', meters: 16.0, hp: 48, coins: 30, w: 5.4, d: 3.7, h: 8.2, floors: 5, color: 0xe5d7c8, roof: 0x334155 },
  { tier: 6, name: 'Résidence', meters: 23.0, hp: 66, coins: 40, w: 5.8, d: 3.9, h: 10.4, floors: 6, color: 0xede2d6, roof: 0xeb5e47 },
  { tier: 7, name: 'Tour Bureaux', meters: 32.0, hp: 90, coins: 55, w: 6.2, d: 4.1, h: 13.0, floors: 7, color: 0xdce6f5, roof: 0x1c7eff },
  { tier: 8, name: 'Gratte-Ciel', meters: 45.0, hp: 125, coins: 85, w: 6.6, d: 4.4, h: 16.5, floors: 9, color: 0xcfe0fa, roof: 0xffc828 }
];

export const HEIGHT_LANDMARKS = [
  { meters: 2.5, label: 'Kiosque', icon: 'bus' },
  { meters: 7.5, label: 'Villa', icon: 'house' },
  { meters: 16.0, label: 'Immeuble', icon: 'building' },
  { meters: 32.0, label: 'Tour', icon: 'tower' },
  { meters: 45.0, label: 'Gratte-ciel', icon: 'sky' }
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
