import './styles.css';
import { UI_ASSETS } from './uiAssets.js';
import {
  SKINS,
  ALL_UPGRADES,
  DAILY_REWARDS,
  HEIGHT_LANDMARKS,
  loadState,
  saveState,
  resetState,
  getUpgradeCost,
  getUpgradeLevel,
  pickRandomBonusDraft,
  canClaimDaily,
  claimDailyReward,
  formatHeightFr
} from './state.js';
import { LEVELS } from './levels.js';
import { sound } from './audio.js';
import { ColosseGame } from './game.js';
import { preloadModels } from './modelLibrary.js';

const RULER_ICON_SVGS = {
  bus: `<svg viewBox="0 0 24 24" width="20" height="20"><rect x="3" y="6" width="18" height="11" rx="2.5" fill="#162955"/><rect x="5" y="8" width="4" height="4" rx="1" fill="#FFF"/><rect x="10" y="8" width="4" height="4" rx="1" fill="#FFF"/><rect x="15" y="8" width="4" height="4" rx="1" fill="#FFF"/><circle cx="7.5" cy="18.5" r="2" fill="#162955"/><circle cx="16.5" cy="18.5" r="2" fill="#162955"/></svg>`,
  house: `<svg viewBox="0 0 24 24" width="20" height="20"><path d="M4 11.5L12 4.5l8 7V20h-5.5v-5h-5v5H4z" fill="#162955"/></svg>`,
  building: `<svg viewBox="0 0 24 24" width="20" height="20"><rect x="6" y="3" width="12" height="18" rx="1.5" fill="none" stroke="#162955" stroke-width="2.2"/><path d="M9.5 7h1.5M13 7h1.5M9.5 11h1.5M13 11h1.5M9.5 15h1.5M13 15h1.5" stroke="#162955" stroke-width="2.2" stroke-linecap="round"/></svg>`,
  tower: `<svg viewBox="0 0 24 24" width="20" height="20"><path d="M12 2v4M9 6h6l1.5 15h-9z" fill="#162955"/></svg>`,
  sky: `<svg viewBox="0 0 24 24" width="20" height="20"><path d="M7 21V5m0 3h13l-3-3H4M17 8v5" fill="none" stroke="#162955" stroke-width="2.3" stroke-linecap="round" stroke-linejoin="round"/></svg>`
};

const BONUS_ART_MAP = {
  arms: UI_ASSETS.bonusArms,
  helmet: UI_ASSETS.bonusHelmet,
  sneakers: UI_ASSETS.bonusSneakers,
  magnet: UI_ASSETS.bonusMagnet,
  wrecking: UI_ASSETS.bonusWrecking,
  fist: UI_ASSETS.bonusFist,
  shield: UI_ASSETS.bonusShield,
  troops: UI_ASSETS.blueMascot,
  coin: UI_ASSETS.monsterCoin,
  brick: UI_ASSETS.brickWall,
  gift: UI_ASSETS.giftBox
};

let state = loadState();
let lastRunResult = null;
let lastPolaroidUrl = null;
let passedDeathRecord = false;
let currentMode = 'menu';
let mapSelectedLevelId = state.currentLevel;
let currentDraftCards = [];
let bannerTimer = null;

const el = (id) => document.getElementById(id);
const canvas = el('game-canvas');
const loadingScreen = el('loading-screen');
const loaderFill = el('loader-bar-fill');
const loaderStatus = el('loader-status');
const troopTransition = el('troop-transition');
const mainMenu = el('main-menu');
const gameHud = el('game-hud');
const hudRunBar = el('hud-run-bar');
const hudBossBar = el('hud-boss-bar');
const progressFill = el('progress-fill');
const progressEyes = el('progress-eyes');
const deathMarker = el('death-marker');
const hudEndBadge = el('hud-end-badge');
const hudBadgeImg = el('hud-badge-img');
const hudBadgeVal = el('hud-badge-val');
const tugBlueFill = el('tug-blue-fill');
const tugDivider = el('tug-divider');
const gameplayBanner = el('gameplay-banner');
const gameplayBannerTxt = el('gameplay-banner-txt');
const buildingSizePill = el('building-size-pill');
const buildingSizeVal = el('building-size-val');
const tutorialLayer = el('tutorial-layer');
const tutorialHand = el('tutorial-hand');
const swipeTrail = el('swipe-trail');
const tapRipple = el('tap-ripple');
const victoryOverlay = el('victory-overlay');
const defeatOverlay = el('defeat-overlay');

// Wire all Nano Banana illustrated PNG & Map assets into static DOM slots
function hydrateStaticAssets() {
  document.querySelectorAll('.peeking-monster-img').forEach((img) => {
    img.src = UI_ASSETS.peekingMonster;
  });
  el('menu-coin-img').src = UI_ASSETS.monsterCoin;
  el('menu-gift-img').src = UI_ASSETS.giftBox;
  el('dock-map-img').src = UI_ASSETS.mapIcon;
  el('dock-shop-img').src = UI_ASSETS.shopIcon;
  el('defeat-map-img').src = UI_ASSETS.mapIcon;
  el('defeat-shop-img').src = UI_ASSETS.shopIcon;
  el('daily-hero-img').src = UI_ASSETS.giftBox;
  el('tug-boss-img').src = UI_ASSETS.redBossIcon;
  el('defeat-boss-img').src = UI_ASSETS.redBossIcon;
  el('ruler-boss-mark').src = UI_ASSETS.redBossIcon;
  el('victory-coin-img').src = UI_ASSETS.monsterCoin;
  el('fab-camera-img').src = UI_ASSETS.cameraIcon;
  el('boost-mascot-img').src = UI_ASSETS.blueMascot;
  el('boost-coin-img').src = UI_ASSETS.monsterCoin;
  el('reroll-coin-img').src = UI_ASSETS.monsterCoin;
  el('world-map-bg').src = UI_ASSETS.worldMap;
  hudBadgeImg.src = UI_ASSETS.goldStar;
}

function initTransitionColumns() {
  troopTransition.innerHTML = '';
  for (let i = 0; i < 6; i++) {
    const col = document.createElement('div');
    col.className = 'troop-col';
    col.style.animationDelay = `${i * 0.04}s`;
    col.innerHTML = `<div class="troop-col-eyes"><span></span><span></span></div>`;
    troopTransition.appendChild(col);
  }
}

function playTroopTransition(onMidpoint) {
  troopTransition.classList.remove('active');
  void troopTransition.offsetWidth;
  troopTransition.classList.add('active');
  setTimeout(() => onMidpoint?.(), 300);
  setTimeout(() => troopTransition.classList.remove('active'), 780);
}

function updateCoinUI() {
  el('coin-count').textContent = state.coins.toLocaleString('fr-FR');
}

function showGameplayBanner(text, isSmash = false, autoHideMs = 3000) {
  if (!text) {
    gameplayBanner.classList.add('hidden');
    return;
  }
  if (bannerTimer) clearTimeout(bannerTimer);
  gameplayBannerTxt.textContent = text;
  gameplayBanner.classList.remove('hidden');
  gameplayBanner.classList.toggle('smash-pop', isSmash);
  // Restart pop animation cleanly
  gameplayBanner.style.animation = 'none';
  void gameplayBanner.offsetWidth;
  gameplayBanner.style.animation = '';

  if (autoHideMs > 0) {
    bannerTimer = setTimeout(() => {
      gameplayBanner.classList.add('hidden');
    }, autoHideMs);
  }
}

// Show intuitive animated cartoon finger tutorial (left-right drag, forward swipe, OR rapid tap!)
function showTutorial(mode) {
  if (mode === 'drag') {
    tutorialLayer.classList.remove('hidden');
    swipeTrail.classList.add('hidden');
    tapRipple.classList.add('hidden');
    tutorialHand.className = 'tutorial-hand mode-drag';
  } else if (mode === 'swipe') {
    tutorialLayer.classList.remove('hidden');
    swipeTrail.classList.remove('hidden');
    tapRipple.classList.add('hidden');
    tutorialHand.className = 'tutorial-hand mode-swipe';
  } else if (mode === 'tap') {
    tutorialLayer.classList.remove('hidden');
    swipeTrail.classList.add('hidden');
    tapRipple.classList.remove('hidden');
    tutorialHand.className = 'tutorial-hand mode-tap';
  } else {
    tutorialLayer.classList.add('hidden');
    swipeTrail.classList.add('hidden');
    tapRipple.classList.add('hidden');
  }
}

// Map destroyed landmark height (2,5 m .. 1200 m) cleanly across the 5 vertical ruler slots
function computeRulerPct(meters) {
  const pts = [
    { m: 0, p: 6 },
    { m: 2.5, p: 18 },
    { m: 25, p: 38 },
    { m: 50, p: 58 },
    { m: 330, p: 78 },
    { m: 1200, p: 94 }
  ];
  if (meters <= 0) return 6;
  for (let i = 0; i < pts.length - 1; i++) {
    const a = pts[i];
    const b = pts[i + 1];
    if (meters <= b.m) {
      const t = (meters - a.m) / Math.max(0.01, b.m - a.m);
      return Math.round(a.p + t * (b.p - a.p));
    }
  }
  return 95;
}

function spawnBossHitPop({ x, y, text, isCrit, combo }) {
  const layer = el('hit-pops-layer');
  if (layer) {
    const pop = document.createElement('div');
    pop.className = `hit-pop ${isCrit ? 'crit' : ''}`;
    pop.style.left = `${Math.max(40, Math.min(350, x))}px`;
    pop.style.top = `${Math.max(90, Math.min(620, y))}px`;
    pop.textContent = text;
    layer.appendChild(pop);
    setTimeout(() => pop.remove(), 650);
  }
  const comboBadge = el('boss-combo-badge');
  const comboVal = el('boss-combo-val');
  if (comboBadge && comboVal && combo >= 2) {
    comboBadge.classList.remove('hidden');
    comboBadge.classList.toggle('hot', combo >= 12);
    comboVal.textContent = `×${combo}`;
    comboBadge.classList.remove('bump');
    void comboBadge.offsetWidth;
    comboBadge.classList.add('bump');
  }
}

// ===== GAME ENGINE WIRING =====
const game = new ColosseGame(canvas, {
  onHudUpdate: ({ progress, bossPower, isGiant, mode }) => {
    const pct = Math.round(progress * 100);
    progressFill.style.width = `${pct}%`;
    progressEyes.style.left = `${Math.max(8, Math.min(94, pct))}%`;

    el('btn-pause').classList.toggle('hidden', mode === 'building_rampage');

    if (isGiant || progress > 0.72) {
      if (!hudEndBadge.classList.contains('boss-mode')) {
        hudEndBadge.className = 'hud-sub-pill boss-mode';
        hudBadgeImg.src = UI_ASSETS.redBossIcon;
      }
      hudBadgeVal.textContent = `${bossPower}`;
    } else {
      if (!hudEndBadge.classList.contains('star-mode')) {
        hudEndBadge.className = 'hud-sub-pill star-mode';
        hudBadgeImg.src = UI_ASSETS.goldStar;
      }
      hudBadgeVal.textContent = `${state.coins}`;
    }

    const prevDeath = state.deathMarkers[state.currentLevel];
    if (prevDeath && !passedDeathRecord && progress > prevDeath + 0.03) {
      passedDeathRecord = true;
      sound.playGateGood();
    }
  },
  onCoinGain: (amount) => {
    state.coins += amount;
    saveState(state);
    updateCoinUI();
  },
  onBossHud: (visible, hp, maxHp, playerTroops) => {
    if (visible) {
      hudRunBar.classList.add('hidden');
      hudBossBar.classList.remove('hidden');
      const total = Math.max(1, Math.max(0, hp) + Math.max(0, playerTroops));
      const bluePct = Math.max(8, Math.min(92, (Math.max(0, playerTroops) / total) * 100));
      tugBlueFill.style.width = `${bluePct}%`;
      tugDivider.style.left = `${bluePct}%`;
    } else {
      hudBossBar.classList.add('hidden');
      hudRunBar.classList.remove('hidden');
      el('boss-combo-badge')?.classList.add('hidden');
    }
  },
  onBossHitPop: spawnBossHitPop,
  onTutorial: (mode) => showTutorial(mode),
  onBanner: (text) => showGameplayBanner(text, false, 3000),
  onBuildingSize: (visible, meters, bannerText) => {
    if (visible) {
      buildingSizePill.classList.remove('hidden');
      buildingSizeVal.textContent = formatHeightFr(meters);
      if (meters > 0) {
        buildingSizePill.classList.remove('bump');
        void buildingSizePill.offsetWidth;
        buildingSizePill.classList.add('bump');
      }
      if (bannerText) {
        showGameplayBanner(bannerText, meters > 0, 0);
      }
    } else {
      buildingSizePill.classList.add('hidden');
      gameplayBanner.classList.add('hidden');
    }
  },
  onRunEnd: (result) => {
    lastRunResult = result;
    lastPolaroidUrl = null;
    state.stats.runsPlayed += 1;
    state.coins += result.coinsEarned;

    if (result.victory) {
      state.stats.bossesDefeated += 1;
      const lvl = state.currentLevel;
      state.levelStars[lvl] = Math.max(state.levelStars[lvl] || 0, result.stars);
      if (lvl >= state.unlockedLevel && lvl < LEVELS.length) {
        state.unlockedLevel = lvl + 1;
      }
      delete state.deathMarkers[lvl];
      if (result.heightMeters > state.bestHeight) {
        state.bestHeight = result.heightMeters;
      }
      saveState(state);
      updateCoinUI();
      showVictorySequence(result);
    } else {
      state.deathMarkers[state.currentLevel] = result.progress;
      saveState(state);
      updateCoinUI();
      showDefeatScreen(result);
    }
  }
});

// ===== EYE-TRACKING RED SANTA BOSS ON MAIN MENU =====
function setupMenuBossEyes() {
  const leftPupil = el('menu-pupil-left');
  const rightPupil = el('menu-pupil-right');
  const track = (cx, cy) => {
    if (mainMenu.classList.contains('hidden')) return;
    [leftPupil, rightPupil].forEach((pupil) => {
      const r = pupil.parentElement.getBoundingClientRect();
      const ex = r.left + r.width / 2;
      const ey = r.top + r.height / 2;
      const ang = Math.atan2(cy - ey, cx - ex);
      const dist = Math.min(7, Math.hypot(cx - ex, cy - ey) / 18);
      pupil.style.transform = `translate(${Math.cos(ang) * dist}px, ${Math.sin(ang) * dist}px)`;
    });
  };
  window.addEventListener('mousemove', (e) => track(e.clientX, e.clientY));
  window.addEventListener('mousedown', (e) => track(e.clientX, e.clientY));
  window.addEventListener(
    'touchstart',
    (e) => {
      if (e.touches[0]) track(e.touches[0].clientX, e.touches[0].clientY);
    },
    { passive: true }
  );
  el('menu-boss').addEventListener('click', () => sound.playPop(5));
}

// ===== SCREEN NAVIGATION =====
function closeAllModals() {
  document.querySelectorAll('.modal').forEach((m) => m.classList.add('hidden'));
}

function openMenu() {
  currentMode = 'menu';
  closeAllModals();
  showTutorial('hide');
  gameplayBanner.classList.add('hidden');
  buildingSizePill.classList.add('hidden');
  gameHud.classList.add('hidden');
  victoryOverlay.classList.add('hidden');
  defeatOverlay.classList.add('hidden');
  mainMenu.classList.remove('hidden');
  sound.stopMusic();

  el('menu-level-badge').textContent = `NIVEAU ${state.currentLevel}`;
  el('daily-dot').classList.toggle('hidden', !canClaimDaily(state));
  updateCoinUI();
  game.showMenuPreview(state);
}

function launchLevel(levelId) {
  currentMode = 'play';
  state.currentLevel = levelId;
  mapSelectedLevelId = levelId;
  saveState(state);
  passedDeathRecord = false;

  playTroopTransition(() => {
    closeAllModals();
    mainMenu.classList.add('hidden');
    victoryOverlay.classList.add('hidden');
    defeatOverlay.classList.add('hidden');
    buildingSizePill.classList.add('hidden');
    gameHud.classList.remove('hidden');
    hudRunBar.classList.remove('hidden');
    hudBossBar.classList.add('hidden');

    const dm = state.deathMarkers[levelId];
    if (dm && dm > 0.04 && dm < 0.96) {
      deathMarker.style.left = `${Math.round(dm * 100)}%`;
      deathMarker.classList.remove('hidden');
    } else {
      deathMarker.classList.add('hidden');
    }

    game.startLevel(levelId, state);
  });
}

// ===== VICTORY SEQUENCE: GAGNÉ ! (Height Ruler -> 3 Random Upgrades out of 20) =====
function showVictorySequence(result) {
  gameHud.classList.add('hidden');
  buildingSizePill.classList.add('hidden');
  gameplayBanner.classList.add('hidden');
  victoryOverlay.classList.remove('hidden');

  el('victory-coins').textContent = `+${result.coinsEarned}`;
  el('next-eyes-fill').style.width = `${Math.min(100, (state.currentLevel / LEVELS.length) * 100)}%`;

  // 3 Star Slots Arc with landmark height milestones (50 m Arc de Triomphe & 330 m Tour Eiffel)
  const starsRow = el('victory-stars-row');
  const reqs = ['', '50 m', '330 m'];
  starsRow.innerHTML = [1, 2, 3]
    .map((idx) => {
      const earned = idx <= result.stars;
      return `
        <div class="v-star-slot ${earned ? 'earned' : 'unearned'}">
          <img src="${UI_ASSETS.goldStar}" alt="★" />
          ${!earned && reqs[idx - 1] ? `<span class="v-star-req">🏢 ${reqs[idx - 1]}</span>` : ''}
        </div>
      `;
    })
    .join('');
  starsRow.classList.remove('hidden');

  const rulerWrap = el('height-ruler-wrap');
  const bonusPanel = el('bonus-panel');
  const camBtn = el('btn-open-share');
  const rulerFill = el('ruler-fill');
  const rulerBadge = el('ruler-badge');

  bonusPanel.classList.add('hidden');
  camBtn.classList.add('hidden');
  rulerWrap.classList.remove('hidden');

  const iconsEl = el('ruler-icons');
  iconsEl.innerHTML = HEIGHT_LANDMARKS.map(
    (l) =>
      `<div class="ruler-icon-item ${result.heightMeters >= l.meters ? 'passed' : ''}" title="${l.label} (${formatHeightFr(l.meters)})">${RULER_ICON_SVGS[l.icon]}</div>`
  ).join('');

  rulerFill.style.height = '0%';
  rulerBadge.style.bottom = '0%';
  const bName = result.buildingName && result.buildingName !== 'Aucun' ? `${result.buildingName} · ` : '';
  rulerBadge.textContent = `${bName}${formatHeightFr(result.heightMeters)}`;

  const pct = computeRulerPct(result.heightMeters);
  setTimeout(() => {
    rulerFill.style.height = `${pct}%`;
    rulerBadge.style.bottom = `${pct}%`;
    sound.playRulerTick(2);
  }, 150);

  // Transition to Phase 2: CHOISIS UN BONUS (3 Random Cards from 20!) + Camera FAB
  setTimeout(() => {
    rulerWrap.classList.add('hidden');
    starsRow.classList.add('hidden');
    rollAndRenderBonusCards();
    bonusPanel.classList.remove('hidden');
    camBtn.classList.remove('hidden');
  }, 1700);
}

function rollAndRenderBonusCards() {
  currentDraftCards = pickRandomBonusDraft(state, 3);
  renderBonusCards(currentDraftCards);
}

function renderBonusCards(cards) {
  const grid = el('bonus-cards-grid');
  grid.innerHTML = '';

  cards.forEach((b) => {
    const lv = getUpgradeLevel(state, b.id);
    const artSrc = BONUS_ART_MAP[b.icon] || UI_ASSETS.blueMascot;
    const card = document.createElement('button');
    card.className = `bonus-card rarity-${b.rarity || 'common'}`;
    card.innerHTML = `
      <div class="bonus-card-title">${b.name}</div>
      <div class="bonus-card-art"><img src="${artSrc}" alt="${b.name}" /></div>
      <div class="bonus-card-desc">${b.desc}</div>
      <div class="bonus-dots-pill">Niv. ${lv}/${b.maxLevel}</div>
    `;
    card.addEventListener('click', () => {
      sound.playGateGood();
      const cur = getUpgradeLevel(state, b.id);
      if (cur < b.maxLevel) {
        state.upgrades[b.id] = cur + 1;
        saveState(state);
      }
      const nextLvl = Math.min(LEVELS.length, state.currentLevel + 1);
      launchLevel(nextLvl);
    });
    grid.appendChild(card);
  });

  const rerollBtn = el('btn-reroll-bonus');
  if (rerollBtn) {
    rerollBtn.disabled = state.coins < 25;
  }
}

// ===== DEFEAT SCREEN: PERDU ! (crop_15) =====
function showDefeatScreen(result) {
  gameHud.classList.add('hidden');
  buildingSizePill.classList.add('hidden');
  gameplayBanner.classList.add('hidden');
  defeatOverlay.classList.remove('hidden');

  el('defeat-cause-text').textContent = result.reason || 'Éliminé par le mur';
  el('defeat-cause-img').src = result.causeType === 'wall' ? UI_ASSETS.brickWall : UI_ASSETS.redBossIcon;

  const pct = Math.round(result.progress * 100);
  el('defeat-blue-fill').style.width = `${pct}%`;
  el('defeat-red-fill').style.width = `${Math.max(18, Math.min(45, 100 - pct))}%`;
  el('defeat-eyes').style.left = `${Math.max(8, Math.min(92, pct))}%`;

  const boostBtn = el('btn-boost-plus3');
  boostBtn.disabled = state.coins < 50;
  boostBtn.style.opacity = state.coins >= 50 ? '1' : '0.55';
}

// ===== SHAREABLE POLAROID PHOTO (crop_13) =====
function buildPolaroidCanvas(result) {
  return new Promise((resolve) => {
    const out = document.createElement('canvas');
    out.width = 640;
    out.height = 820;
    const ctx = out.getContext('2d');

    const cx = out.width / 2;
    const cy = out.height / 2;
    for (let i = 0; i < 24; i++) {
      ctx.fillStyle = i % 2 === 0 ? '#2785FF' : '#1368DE';
      ctx.beginPath();
      ctx.moveTo(cx, cy);
      ctx.arc(cx, cy, 700, (i * Math.PI) / 12, ((i + 1) * Math.PI) / 12);
      ctx.closePath();
      ctx.fill();
    }

    ctx.font = '700 68px "Fredoka", system-ui, sans-serif';
    ctx.textAlign = 'center';
    ctx.lineWidth = 14;
    ctx.strokeStyle = '#162955';
    ctx.strokeText('COLOSSE', cx, 92);
    ctx.fillStyle = '#FFFFFF';
    ctx.fillText('COLOSSE', cx, 92);

    const drawFooter = () => {
      ctx.font = '700 30px "Fredoka", system-ui, sans-serif';
      ctx.fillStyle = '#FFFFFF';
      ctx.lineWidth = 8;
      ctx.strokeStyle = '#162955';
      ctx.strokeText('Tu peux détruire plus grand ?', cx, 774);
      ctx.fillText('Tu peux détruire plus grand ?', cx, 774);
      resolve(out.toDataURL('image/png'));
    };

    const drawFrame = (img) => {
      ctx.save();
      ctx.translate(cx, 420);
      ctx.rotate(-0.028);
      ctx.fillStyle = '#FCF8EE';
      ctx.strokeStyle = '#162955';
      ctx.lineWidth = 10;
      ctx.beginPath();
      ctx.roundRect(-220, -290, 440, 580, 20);
      ctx.fill();
      ctx.stroke();

      if (img) {
        ctx.save();
        ctx.beginPath();
        ctx.roundRect(-195, -265, 390, 435, 10);
        ctx.clip();
        ctx.drawImage(img, -195, -265, 390, 435);
        ctx.restore();
      }

      ctx.font = '700 52px "Fredoka", system-ui, sans-serif';
      ctx.textAlign = 'center';
      ctx.fillStyle = '#1668DE';
      ctx.fillText(formatHeightFr(result.heightMeters), 0, 245);
      ctx.restore();
      drawFooter();
    };

    const src = result.snapshot || game.captureLiveSnapshot();
    if (src) {
      const img = new Image();
      img.onload = () => drawFrame(img);
      img.onerror = () => drawFrame(null);
      img.src = src;
    } else {
      drawFrame(null);
    }
  });
}

async function openShareModal() {
  if (!lastRunResult) return;
  sound.playPop(6);
  const liveSnap = game.captureLiveSnapshot();
  if (liveSnap) lastRunResult.snapshot = liveSnap;

  el('polaroid-img').src = lastRunResult.snapshot || '';
  el('polaroid-height').textContent = formatHeightFr(lastRunResult.heightMeters);
  el('polaroid-stars-overlay').innerHTML = [1, 2, 3]
    .map((i) => `<img src="${UI_ASSETS.goldStar}" class="${i <= lastRunResult.stars ? '' : 'dim'}" alt="★" />`)
    .join('');

  lastPolaroidUrl = await buildPolaroidCanvas(lastRunResult);
  el('modal-share').classList.remove('hidden');
}

// ===== MODALS RENDERING =====
function renderDailyModal() {
  const grid = el('daily-grid');
  grid.innerHTML = '';
  const claimable = canClaimDaily(state);
  const currentIdx = state.daily.streak % DAILY_REWARDS.length;

  DAILY_REWARDS.forEach((r, idx) => {
    const cell = document.createElement('div');
    const isClaimed = idx < currentIdx || (!claimable && idx === currentIdx);
    const isToday = claimable && idx === currentIdx;
    cell.className = `daily-cell ${isClaimed ? 'claimed' : ''} ${isToday ? 'today' : ''}`;
    cell.innerHTML = `
      <div>${r.day}</div>
      <img src="${UI_ASSETS.monsterCoin}" alt="" />
      <div>${isClaimed ? '✓' : r.label}</div>
    `;
    grid.appendChild(cell);
  });

  const btn = el('btn-claim-daily');
  btn.disabled = !claimable;
  btn.textContent = claimable ? 'SUPER !' : 'DÉJÀ PRIS ✓';
}

// ===== ILLUSTRATED NANO BANANA WORLD MAP LEVEL SELECTOR =====
function updateMapFooter(lvl) {
  const locked = lvl.id > state.unlockedLevel;
  el('map-sel-title').textContent = `NIVEAU ${lvl.id} — ${lvl.name}`;
  el('map-sel-feat').textContent = lvl.newFeature || '';
  const playBtn = el('btn-map-play');
  playBtn.disabled = locked;
  playBtn.textContent = locked ? '🔒' : 'JOUER';
}

function renderLevelsModal(autoCenter = true) {
  const pinsWrap = el('world-map-pins');
  const svgPath = el('world-map-path');
  pinsWrap.innerHTML = '';

  if (!mapSelectedLevelId || mapSelectedLevelId > LEVELS.length) {
    mapSelectedLevelId = state.currentLevel;
  }

  // Draw winding dotted adventure trail connecting all 12 level nodes
  const allPts = LEVELS.map((l) => `${l.mapPos.x},${l.mapPos.y}`).join(' ');
  const unlockedPts = LEVELS.filter((l) => l.id <= state.unlockedLevel)
    .map((l) => `${l.mapPos.x},${l.mapPos.y}`)
    .join(' ');

  svgPath.innerHTML = `
    <polyline points="${allPts}" fill="none" stroke="#162955" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" stroke-dasharray="2.4 2.4" opacity="0.65" />
    <polyline points="${allPts}" fill="none" stroke="#FFFDF5" stroke-width="1.2" stroke-linecap="round" stroke-linejoin="round" stroke-dasharray="2.4 2.4" opacity="0.9" />
    ${
      unlockedPts.includes(' ')
        ? `<polyline points="${unlockedPts}" fill="none" stroke="#FFC828" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" />`
        : ''
    }
  `;

  let targetPinEl = null;

  LEVELS.forEach((lvl) => {
    const locked = lvl.id > state.unlockedLevel;
    const stars = state.levelStars[lvl.id] || 0;
    const isSelected = lvl.id === mapSelectedLevelId;
    const isBossFinal = lvl.id === LEVELS.length;

    const pin = document.createElement('button');
    const classes = ['map-pin'];
    if (locked) classes.push('locked');
    else if (stars > 0 && !isSelected) classes.push('completed');
    if (isBossFinal && !locked) classes.push('boss-final');
    if (isSelected) classes.push('current');

    pin.className = classes.join(' ');
    pin.style.left = `${lvl.mapPos.x}%`;
    pin.style.top = `${lvl.mapPos.y}%`;
    pin.title = `Niveau ${lvl.id} : ${lvl.name}`;

    pin.innerHTML = `
      ${isSelected ? `<div class="map-pin-hero"><span></span><span></span></div>` : ''}
      <span>${locked ? '🔒' : lvl.id}</span>
      ${
        !locked
          ? `<span class="map-pin-stars">${'★'.repeat(stars)}${'☆'.repeat(3 - stars)}</span>`
          : ''
      }
    `;

    pin.addEventListener('click', () => {
      sound.playClick();
      if (!locked && mapSelectedLevelId === lvl.id) {
        launchLevel(lvl.id);
        return;
      }
      mapSelectedLevelId = lvl.id;
      updateMapFooter(lvl);
      renderLevelsModal(false);
    });

    if (isSelected) targetPinEl = pin;
    pinsWrap.appendChild(pin);
  });

  const selLvl = LEVELS.find((l) => l.id === mapSelectedLevelId) || LEVELS[0];
  updateMapFooter(selLvl);

  if (autoCenter && targetPinEl) {
    requestAnimationFrame(() => {
      const scroller = el('world-map-scroll');
      const pinTop = targetPinEl.offsetTop;
      scroller.scrollTop = Math.max(0, pinTop - scroller.clientHeight * 0.52);
    });
  }
}

// ===== COMPLETE BOUTIQUE: ALL 20 UPGRADES + 6 SKINS =====
function renderShopModal() {
  const upPane = el('shop-upgrades-pane');
  upPane.innerHTML = '';
  ALL_UPGRADES.forEach((u) => {
    const lv = getUpgradeLevel(state, u.id);
    const maxed = lv >= u.maxLevel;
    const cost = getUpgradeCost(u.id, lv);
    const canBuy = !maxed && state.coins >= cost;
    const artSrc = BONUS_ART_MAP[u.icon] || UI_ASSETS.blueMascot;

    const item = document.createElement('div');
    item.className = 'shop-item';
    item.innerHTML = `
      <div class="shop-item-left">
        <div class="shop-swatch"><img src="${artSrc}" alt="" /></div>
        <div>
          <div class="shop-item-title">${u.name} <span style="color:#1C7EFF">Niv.${lv}/${u.maxLevel}</span></div>
          <div class="shop-item-desc">${u.desc}</div>
        </div>
      </div>
      <button class="shop-buy-btn" ${canBuy ? '' : 'disabled'}>${maxed ? 'MAX' : `${cost}`}</button>
    `;
    item.querySelector('button').addEventListener('click', () => {
      if (!canBuy) return;
      state.coins -= cost;
      state.upgrades[u.id] = lv + 1;
      saveState(state);
      sound.playCoin();
      updateCoinUI();
      renderShopModal();
      if (currentMode === 'menu') game.showMenuPreview(state);
    });
    upPane.appendChild(item);
  });

  const skPane = el('shop-skins-pane');
  skPane.innerHTML = '';
  SKINS.forEach((sk) => {
    const owned = state.ownedSkins.includes(sk.id);
    const equipped = state.selectedSkin === sk.id;
    const canBuy = !owned && state.coins >= sk.price;

    const item = document.createElement('div');
    item.className = 'shop-item';
    item.innerHTML = `
      <div class="shop-item-left">
        <div class="shop-swatch" style="background:${sk.primary}">
          <div class="tug-eyes"><span></span><span></span></div>
        </div>
        <div>
          <div class="shop-item-title">${sk.name}</div>
          <div class="shop-item-desc">${sk.badge}</div>
        </div>
      </div>
      <button class="shop-buy-btn ${equipped ? 'equipped' : ''}" ${!owned && !canBuy ? 'disabled' : ''}>
        ${equipped ? 'OK ✓' : owned ? 'Équiper' : `${sk.price}`}
      </button>
    `;
    item.querySelector('button').addEventListener('click', () => {
      if (owned) {
        state.selectedSkin = sk.id;
        saveState(state);
        sound.playClick();
      } else if (canBuy) {
        state.coins -= sk.price;
        state.ownedSkins.push(sk.id);
        state.selectedSkin = sk.id;
        saveState(state);
        sound.playCoin();
        updateCoinUI();
      }
      renderShopModal();
      if (currentMode === 'menu') game.showMenuPreview(state);
    });
    skPane.appendChild(item);
  });
}

function renderOptionsModal() {
  el('opt-sfx').checked = state.options.sfx;
  el('opt-music').checked = state.options.music;
  el('opt-shake').checked = state.options.shake;
  el('opt-shadows').checked = state.options.shadows;
}

function openPauseMenu() {
  if (currentMode !== 'play') return;
  game.setPaused(true);
  const lvl = LEVELS.find((l) => l.id === state.currentLevel) || LEVELS[0];
  el('pause-level-tag').textContent = `NIVEAU ${lvl.id} — ${lvl.name}`;
  el('pause-opt-sfx').checked = state.options.sfx;
  el('pause-opt-music').checked = state.options.music;
  el('pause-opt-shake').checked = state.options.shake;
  el('modal-pause').classList.remove('hidden');
}

function closePauseMenu() {
  el('modal-pause').classList.add('hidden');
  game.setPaused(false);
}

// ===== UI EVENT LISTENERS =====
function bindUI() {
  el('btn-play').addEventListener('click', () => {
    sound.init();
    sound.playClick();
    launchLevel(state.currentLevel);
  });

  el('btn-pause').addEventListener('click', () => {
    sound.playClick();
    openPauseMenu();
  });
  el('btn-pause-boss').addEventListener('click', () => {
    sound.playClick();
    openPauseMenu();
  });

  el('btn-pause-resume').addEventListener('click', () => {
    sound.playClick();
    closePauseMenu();
  });

  el('btn-pause-restart').addEventListener('click', () => {
    sound.playClick();
    el('modal-pause').classList.add('hidden');
    el('boss-combo-badge')?.classList.add('hidden');
    game.setPaused(false);
    launchLevel(state.currentLevel);
  });

  el('btn-pause-home').addEventListener('click', () => {
    sound.playClick();
    el('modal-pause').classList.add('hidden');
    el('boss-combo-badge')?.classList.add('hidden');
    game.setPaused(false);
    openMenu();
  });

  ['sfx', 'music', 'shake'].forEach((k) => {
    el(`pause-opt-${k}`).addEventListener('change', (e) => {
      state.options[k] = e.target.checked;
      saveState(state);
      sound.setOptions(state.options);
      game.applyOptions(state.options);
    });
  });

  el('coin-pill').addEventListener('click', () => {
    sound.playClick();
    renderShopModal();
    el('modal-shop').classList.remove('hidden');
  });

  el('btn-levels').addEventListener('click', () => {
    sound.playClick();
    mapSelectedLevelId = state.currentLevel;
    el('modal-levels').classList.remove('hidden');
    renderLevelsModal(true);
  });
  el('btn-defeat-levels').addEventListener('click', () => {
    sound.playClick();
    mapSelectedLevelId = state.currentLevel;
    el('modal-levels').classList.remove('hidden');
    renderLevelsModal(true);
  });

  el('btn-map-play').addEventListener('click', () => {
    if (mapSelectedLevelId > state.unlockedLevel) return;
    sound.init();
    sound.playClick();
    launchLevel(mapSelectedLevelId);
  });

  el('btn-reroll-bonus').addEventListener('click', () => {
    if (state.coins < 25) return;
    state.coins -= 25;
    saveState(state);
    updateCoinUI();
    sound.playPop(4);
    rollAndRenderBonusCards();
  });

  el('btn-shop').addEventListener('click', () => {
    sound.playClick();
    renderShopModal();
    el('modal-shop').classList.remove('hidden');
  });
  el('btn-defeat-shop').addEventListener('click', () => {
    sound.playClick();
    renderShopModal();
    el('modal-shop').classList.remove('hidden');
  });

  el('btn-daily').addEventListener('click', () => {
    sound.playClick();
    renderDailyModal();
    el('modal-daily').classList.remove('hidden');
  });

  el('btn-claim-daily').addEventListener('click', () => {
    const reward = claimDailyReward(state);
    if (reward) {
      sound.playVictory();
      updateCoinUI();
      el('daily-dot').classList.add('hidden');
      renderDailyModal();
    } else {
      el('modal-daily').classList.add('hidden');
    }
  });

  el('btn-options').addEventListener('click', () => {
    sound.playClick();
    renderOptionsModal();
    el('modal-options').classList.remove('hidden');
  });

  ['sfx', 'music', 'shake', 'shadows'].forEach((k) => {
    el(`opt-${k}`).addEventListener('change', (e) => {
      state.options[k] = e.target.checked;
      saveState(state);
      sound.setOptions(state.options);
      game.applyOptions(state.options);
    });
  });

  el('btn-reset-save').addEventListener('click', () => {
    state = resetState();
    sound.setOptions(state.options);
    game.applyOptions(state.options);
    closeAllModals();
    openMenu();
  });

  document.querySelectorAll('.modal-x-below').forEach((btn) => {
    btn.addEventListener('click', () => {
      sound.playClick();
      el(btn.dataset.close).classList.add('hidden');
    });
  });

  document.querySelectorAll('.shop-tab').forEach((tab) => {
    tab.addEventListener('click', () => {
      sound.playClick();
      document.querySelectorAll('.shop-tab').forEach((t) => t.classList.remove('active'));
      tab.classList.add('active');
      const isUp = tab.dataset.tab === 'upgrades';
      el('shop-upgrades-pane').classList.toggle('hidden', !isUp);
      el('shop-skins-pane').classList.toggle('hidden', isUp);
    });
  });

  el('btn-retry').addEventListener('click', () => {
    sound.playClick();
    launchLevel(state.currentLevel);
  });

  el('btn-boost-plus3').addEventListener('click', () => {
    if (state.coins < 50) return;
    state.coins -= 50;
    state.tempBoostTroops = (state.tempBoostTroops || 0) + 3;
    saveState(state);
    sound.playCoin();
    updateCoinUI();
    launchLevel(state.currentLevel);
  });

  el('btn-open-share').addEventListener('click', openShareModal);

  el('btn-download-photo').addEventListener('click', () => {
    if (!lastPolaroidUrl) return;
    if (window.AndroidApp && typeof window.AndroidApp.shareImage === 'function') {
      window.AndroidApp.shareImage(lastPolaroidUrl, `colosse-${state.currentLevel}.png`);
      return;
    }
    const a = document.createElement('a');
    a.href = lastPolaroidUrl;
    a.download = `colosse-niveau-${state.currentLevel}.png`;
    a.click();
  });

  el('btn-share-photo').addEventListener('click', async () => {
    if (!lastPolaroidUrl) return;
    if (window.AndroidApp && typeof window.AndroidApp.shareImage === 'function') {
      window.AndroidApp.shareImage(lastPolaroidUrl, `colosse-${state.currentLevel}.png`);
      return;
    }
    try {
      const res = await fetch(lastPolaroidUrl);
      const blob = await res.blob();
      const file = new File([blob], `colosse-niveau-${state.currentLevel}.png`, { type: 'image/png' });
      if (navigator.share && navigator.canShare?.({ files: [file] })) {
        await navigator.share({
          title: 'COLOSSE',
          text: `J'ai détruit un immeuble de ${formatHeightFr(lastRunResult.heightMeters)} sur COLOSSE !`,
          files: [file]
        });
        return;
      }
    } catch {
      // fallback
    }
    el('btn-download-photo').click();
  });
}

async function boot() {
  hydrateStaticAssets();
  initTransitionColumns();
  setupMenuBossEyes();
  bindUI();
  sound.setOptions(state.options);

  loaderFill.style.width = '28%';
  loaderStatus.textContent = 'Chargement des modèles 3D Kenney...';
  await preloadModels();
  game.showMenuPreview(state);

  const steps = [
    { pct: 68, msg: 'Éveil des yeux...' },
    { pct: 88, msg: 'Construction de la ville 3D...' },
    { pct: 100, msg: 'Prêt !' }
  ];
  steps.forEach((s, i) => {
    setTimeout(() => {
      loaderFill.style.width = `${s.pct}%`;
      loaderStatus.textContent = s.msg;
    }, 150 + i * 200);
  });

  setTimeout(() => {
    playTroopTransition(() => {
      loadingScreen.classList.add('hidden');
      openMenu();
    });
  }, 850);
}

boot();
