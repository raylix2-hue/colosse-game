import * as THREE from 'three';
import { getLevel, getBiome, CHAOS_BIOME_CYCLE } from './levels.js';
import { getSkin, getUpgradeLevel, DESTRUCTIBLE_BUILDINGS, formatHeightFr } from './state.js';
import { sound } from './audio.js';
import {
  TRACK_HALF,
  createColosseGiant,
  createFinalBoss,
  createDestructibleWall,
  createGatePair,
  createTroopPit,
  createRiver,
  createBossArena,
  createVictoryBoulevard,
  createCreamCity,
  createGiantEyesRig,
  makeSpriteLabel,
  makeTextTexture,
  createCenterDivider,
  createMovingSaw,
  createMovingGate,
  createSlamHammer,
  createRollingBarrel,
  createMysteryGates,
  createGoldenChest,
  createSpikedRoller,
  createJumpPadAndAbyss,
  createGoldenKey,
  createVaultGate,
  createWindZone,
  createBossMeteor,
  createDestructibleBuildingsLineup
} from './world.js';

const MAX_INSTANCES = 340;

export class ColosseGame {
  constructor(canvas, callbacks) {
    this.canvas = canvas;
    // callbacks: { onHudUpdate, onBossHud, onRunEnd, onCoinGain, onTutorial, onBanner, onBuildingSize }
    this.cb = callbacks;

    this.renderer = new THREE.WebGLRenderer({
      canvas,
      antialias: true,
      powerPreference: 'high-performance',
      preserveDrawingBuffer: true
    });
    this.renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
    this.renderer.shadowMap.enabled = true;
    this.renderer.shadowMap.type = THREE.PCFSoftShadowMap;
    this.renderer.toneMapping = THREE.ACESFilmicToneMapping;
    this.renderer.toneMappingExposure = 1.05;

    this.scene = new THREE.Scene();
    this.scene.background = new THREE.Color(0xe8eef8);
    this.scene.fog = new THREE.Fog(0xe8eef8, 70, 168);

    this.camera = new THREE.PerspectiveCamera(50, 9 / 16, 0.2, 250);

    this.hemiLight = new THREE.HemisphereLight(0xf5f8ff, 0x9aaad9, 1.06);
    this.scene.add(this.hemiLight);

    this.sunLight = new THREE.DirectionalLight(0xfffaf0, 1.24);
    this.sunLight.position.set(-24, 28, 6);
    this.sunLight.castShadow = true;
    this.sunLight.shadow.mapSize.set(1024, 1024);
    this.sunLight.shadow.camera.near = 2;
    this.sunLight.shadow.camera.far = 125;
    const d = 28;
    this.sunLight.shadow.camera.left = -d;
    this.sunLight.shadow.camera.right = d;
    this.sunLight.shadow.camera.top = d;
    this.sunLight.shadow.camera.bottom = -d;
    this.sunLight.shadow.bias = -0.0005;
    this.scene.add(this.sunLight);
    this.scene.add(this.sunLight.target);

    this.state = null;
    // Modes: 'idle' | 'running' | 'transforming' | 'wall_ready' | 'wall_smash' |
    //        'river_ready' | 'river_leap' | 'boss_fight' | 'building_rampage' |
    //        'victory' | 'gameover'
    this.mode = 'idle';
    this.level = null;
    this.worldGroup = new THREE.Group();
    this.scene.add(this.worldGroup);

    this.playerX = 0;
    this.targetX = 0;
    this.playerY = 0;
    this.jumpVelY = 0;
    this.isJumping = false;
    this.playerZ = 0;
    this.troopCount = 12;
    this.runCoins = 0;
    this.forwardSpeed = 12.6;
    this.shieldsLeft = 0;
    this.revivesLeft = 0;
    this.hasKey = false;

    this.isGiant = false;
    this.giantMesh = null;
    this.crowdEyes = null;
    this.giantScale = 1;
    this.transformTimer = 0;
    this.pendingGiantMode = null;
    this.activeWall = null;
    this.activeRiver = null;
    this.leapStartZ = 0;
    this.leapEndZ = 0;
    this.leapProgress = 0;

    // Boss Fight & Combo Animations
    this.bossMesh = null;
    this.bossArena = null;
    this.victoryBlvd = null;
    this.bossHp = 0;
    this.bossMaxHp = 1;
    this.bossAttackTimer = 0;
    this.bossPunchAnim = 0;
    this.bossRecoilAnim = 0;
    this.bossPopY = 0;
    this.bossEnraged = false;
    this.bossFlashTimer = 0;
    this.bossCombo = 0;
    this.bossComboTimer = 0;
    this.paused = false;
    this.playerPunchAnim = 0;
    this.playerRecoilAnim = 0;
    this.comboIndex = 0; // 0: right hook, 1: left uppercut, 2: double overhead slam!
    this.flyingHat = null;

    // Post-Boss Destructible Buildings Rampage
    this.buildingLineup = null;
    this.rampageEnergy = 0;
    this.maxDestroyedMeters = 0;
    this.maxDestroyedName = '';
    this.rampageTapBoost = 0;
    this.reboundTimer = 0;

    this._dummy = new THREE.Object3D();
    this.crowdInst = null;
    this.crowdEyeL = null;
    this.crowdEyeR = null;
    this.crowdPupilL = null;
    this.crowdPupilR = null;
    this.troopOffsets = [];

    this.debris = [];
    this.dustPuffs = [];
    this.shockwaves = [];
    this.confetti = [];
    this.snowMotes = [];
    this.dustGeo = new THREE.SphereGeometry(0.45, 9, 8);
    this.chipGeo = new THREE.DodecahedronGeometry(0.22, 0);

    this.shakeAmount = 0;
    this.hitStop = 0;
    this.time = 0;
    this.lastFrame = performance.now();

    this.dragging = false;
    this.lastPointerX = 0;
    this.swipeAnchorY = 0;
    this.lastActionAt = 0;
    this.hasSteered = false;
    this.keys = { left: false, right: false };

    this._bindControls();
    this._resize();
    window.addEventListener('resize', () => this._resize());

    this._animate = this._animate.bind(this);
    requestAnimationFrame(this._animate);
  }

  _resize() {
    const parent = this.canvas.parentElement;
    if (!parent) return;
    const w = parent.clientWidth || 390;
    const h = parent.clientHeight || 844;
    this.renderer.setSize(w, h, false);
    this.camera.aspect = w / h;
    this.camera.updateProjectionMatrix();
  }

  _bindControls() {
    const getXY = (e) => {
      if (e.touches && e.touches.length > 0) {
        return { x: e.touches[0].clientX, y: e.touches[0].clientY };
      }
      if (e.changedTouches && e.changedTouches.length > 0) {
        return { x: e.changedTouches[0].clientX, y: e.changedTouches[0].clientY };
      }
      return { x: e.clientX, y: e.clientY };
    };

    const onDown = (e) => {
      if (this.paused || this.mode === 'idle' || this.mode === 'gameover' || this.mode === 'victory') return;
      sound.init();
      const { x, y } = getXY(e);
      this.dragging = true;
      this.lastPointerX = x;
      this.swipeAnchorY = y;

      // TAPOTER POUR GAGNER in Boss Fight & Building Rampage!
      if (this.mode === 'boss_fight') {
        this._executeBossComboTap();
      } else if (this.mode === 'transforming' && this.pendingGiantMode === 'boss_fight') {
        this.transformTimer = 0;
        this._hideInstancedCrowd();
        this.giantMesh.scale.setScalar(this.giantScale);
        this.mode = 'boss_fight';
        this._executeBossComboTap();
      } else if (this.mode === 'building_rampage' && this.reboundTimer <= 0) {
        this._boostBuildingRampage();
      }
    };

    const onMove = (e) => {
      if (this.paused || !this.dragging) return;
      const { x, y } = getXY(e);

      if (this.mode === 'running') {
        const dx = x - this.lastPointerX;
        this.lastPointerX = x;
        if (Math.abs(dx) > 2 && !this.hasSteered) {
          this.hasSteered = true;
          this.cb.onTutorial?.('hide');
        }
        const width = this.canvas.clientWidth || 390;
        const nextX = this.targetX - (dx / width) * 11.4;
        this.targetX = this._clampWithDividers(nextX);
      }

      // Forward swipe / scroll-up for smashing Brick Walls & leaping Rivers
      if (this.mode === 'wall_ready' || this.mode === 'river_ready') {
        const dy = y - this.swipeAnchorY;
        if (dy <= -16) {
          this.swipeAnchorY = y;
          this._triggerWallOrRiverForward();
        } else if (dy > 8) {
          this.swipeAnchorY = y;
        }
      }
    };

    const onUp = () => {
      this.dragging = false;
    };

    this.canvas.addEventListener('mousedown', onDown);
    window.addEventListener('mousemove', onMove);
    window.addEventListener('mouseup', onUp);

    this.canvas.addEventListener('touchstart', (e) => onDown(e), { passive: true });
    window.addEventListener('touchmove', onMove, { passive: true });
    window.addEventListener('touchend', onUp);

    this.canvas.addEventListener(
      'wheel',
      (e) => {
        if ((this.mode === 'wall_ready' || this.mode === 'river_ready') && Math.abs(e.deltaY) > 6) {
          this._triggerWallOrRiverForward();
        }
      },
      { passive: true }
    );

    window.addEventListener('keydown', (e) => {
      if (e.key === 'ArrowLeft' || e.key === 'a' || e.key === 'A' || e.key === 'q' || e.key === 'Q') {
        this.keys.left = true;
      }
      if (e.key === 'ArrowRight' || e.key === 'd' || e.key === 'D') {
        this.keys.right = true;
      }
      if (e.key === 'ArrowUp' || e.key === 'w' || e.key === 'W' || e.key === 'z' || e.key === 'Z' || e.key === ' ') {
        if (this.mode === 'wall_ready' || this.mode === 'river_ready') {
          this._triggerWallOrRiverForward();
        } else if (this.mode === 'boss_fight') {
          this._executeBossComboTap();
        } else if (this.mode === 'building_rampage' && this.reboundTimer <= 0) {
          this._boostBuildingRampage();
        }
      }
    });
    window.addEventListener('keyup', (e) => {
      if (e.key === 'ArrowLeft' || e.key === 'a' || e.key === 'A' || e.key === 'q' || e.key === 'Q') {
        this.keys.left = false;
      }
      if (e.key === 'ArrowRight' || e.key === 'd' || e.key === 'D') {
        this.keys.right = false;
      }
    });
  }

  _clampWithDividers(desiredX) {
    let x = Math.max(-TRACK_HALF + 0.85, Math.min(TRACK_HALF - 0.85, desiredX));
    if (this.dividers && !this.isJumping) {
      for (const div of this.dividers) {
        if (this.playerZ >= div.zStart && this.playerZ <= div.zEnd) {
          // Prevent crossing through the concrete median barrier!
          if (this.playerX >= 0 && x < div.halfW + 0.45) x = div.halfW + 0.45;
          else if (this.playerX < 0 && x > -(div.halfW + 0.45)) x = -(div.halfW + 0.45);
        }
      }
    }
    return x;
  }

  _triggerWallOrRiverForward() {
    const now = performance.now();
    if (now - this.lastActionAt < 110) return;
    this.lastActionAt = now;

    if (this.mode === 'wall_ready') {
      sound.playSwipeWhoosh();
      this.playerPunchAnim = 1.0;
      this.mode = 'wall_smash';
      this.cb.onTutorial?.('hide');
    } else if (this.mode === 'river_ready') {
      sound.playSwipeWhoosh();
      this.leapStartZ = this.playerZ;
      this.leapEndZ = this.activeRiver.z + this.activeRiver.length / 2 + 1.8;
      this.leapProgress = 0;
      this.mode = 'river_leap';
      this.cb.onTutorial?.('hide');
    }
  }

  setPaused(isPaused) {
    this.paused = !!isPaused;
    this.dragging = false;
    this.lastFrame = performance.now();
  }

  _applyBiomeColors(biome) {
    this.scene.background.setHex(biome.sky);
    this.scene.fog.color.setHex(biome.fog);
    this.sunLight.color.setHex(biome.sun);
    this.hemiLight.color.setHex(biome.hemiTop);
    this.hemiLight.groundColor.setHex(biome.hemiBot);
  }

  applyOptions(options) {
    this.renderer.shadowMap.enabled = !!options.shadows;
    this.sunLight.castShadow = !!options.shadows;
  }

  _getBonuses(appState) {
    return {
      grandsBras: getUpgradeLevel(appState, 'grandsBras'),
      casque: getUpgradeLevel(appState, 'casque'),
      baskets: getUpgradeLevel(appState, 'baskets')
    };
  }

  showMenuPreview(appState) {
    this.state = appState;
    this.mode = 'idle';
    this.paused = false;
    this.applyOptions(appState.options);
    this._clearWorld();

    const lvl = getLevel(appState.currentLevel || 1);
    const biome = getBiome(lvl.biome);
    this._applyBiomeColors(biome);
    this.city = createCreamCity(this.worldGroup, 110, biome);
    const skin = getSkin(appState.selectedSkin);
    const bonuses = this._getBonuses(appState);

    this.giantMesh = createColosseGiant(skin, bonuses);
    this.giantMesh.position.set(0, 0, 15.2);
    this.giantMesh.rotation.y = Math.PI;
    const titanBonus = 1 + getUpgradeLevel(appState, 'titanSupreme') * 0.08;
    this.giantMesh.scale.setScalar(titanBonus);
    this.giantMesh.userData.eyes.userData.setMood('happy');
    this.worldGroup.add(this.giantMesh);

    this.camera.position.set(0, 5.2, 3.0);
    this.camera.lookAt(0, 2.1, 15.2);
  }

  startLevel(levelId, appState) {
    this.state = appState;
    this.applyOptions(appState.options);
    this.level = getLevel(levelId);
    this.paused = false;
    this._clearWorld();

    const biome = getBiome(this.level.biome);
    this._applyBiomeColors(biome);

    const bonuses = this._getBonuses(appState);
    this.mode = 'running';
    this.playerX = 0;
    this.targetX = 0;
    this.playerY = 0;
    this.jumpVelY = 0;
    this.isJumping = false;
    this.playerZ = 0;
    this.hasSteered = false;
    this.hasKey = false;

    this.shieldsLeft = getUpgradeLevel(appState, 'bouclier');
    this.revivesLeft = getUpgradeLevel(appState, 'secondSouffle');

    const tempBoost = appState.tempBoostTroops || 0;
    appState.tempBoostTroops = 0;
    this.troopCount =
      (this.level.startTroops || 12) + getUpgradeLevel(appState, 'startTroops') * 4 + tempBoost;
    this.runCoins = 0;
    this.forwardSpeed = 12.4 * (1 + bonuses.baskets * 0.1);

    this.isGiant = false;
    this.giantScale = 1;
    this.activeWall = null;
    this.activeRiver = null;
    this.comboIndex = 0;
    this.bossEnraged = false;
    this.bossFlashTimer = 0;
    this.bossCombo = 0;
    this.bossComboTimer = 0;
    this.maxDestroyedMeters = 0;
    this.maxDestroyedName = '';
    this.rampageTapBoost = 0;
    this.reboundTimer = 0;
    this.flyingHat = null;
    this.shakeAmount = 0;
    this.hitStop = 0;

    this.city = createCreamCity(this.worldGroup, this.level.length, biome);
    this._initSnowMotes(this.level.length);

    this.bossArena = createBossArena(this.level.length);
    this.bossArena.chargeZone.visible = false;
    this.bossArena.fightZone.visible = true;
    this.worldGroup.add(this.bossArena.group);

    this.victoryBlvd = createVictoryBoulevard(this.level.length);
    this.worldGroup.add(this.victoryBlvd.group);

    // 24 Progressively Taller Iconic Destructible Landmarks behind the Boss Arena!
    this.buildingLineup = createDestructibleBuildingsLineup(this.level.length, DESTRUCTIBLE_BUILDINGS);
    this.worldGroup.add(this.buildingLineup.group);

    const skin = getSkin(appState.selectedSkin);
    this._initPlayerCrowd(skin);

    this.crowdEyes = createGiantEyesRig(0.86);
    this.worldGroup.add(this.crowdEyes);

    this.giantMesh = createColosseGiant(skin, bonuses);
    this.giantMesh.visible = false;
    this.worldGroup.add(this.giantMesh);

    this.troopBadge = makeSpriteLabel(`${this.troopCount}`, {
      color: '#FFFFFF',
      stroke: '#162955',
      strokeWidth: 17,
      fontSize: 94,
      width: 240,
      height: 120,
      scaleX: 2.1,
      scaleY: 1.05,
      alwaysOnTop: true
    });
    this.worldGroup.add(this.troopBadge);

    // Obstacle collections
    this.gates = [];
    this.movingGates = [];
    this.walls = [];
    this.pits = [];
    this.rivers = [];
    this.recruits = [];
    this.enemies = [];
    this.dividers = [];
    this.saws = [];
    this.hammers = [];
    this.barrels = [];
    this.chests = [];
    this.rollers = [];
    this.jumpPads = [];
    this.keysItems = [];
    this.vaultGates = [];
    this.windZones = [];
    this.meteors = [];

    for (const ev of this.level.events) {
      if (ev.type === 'gates') {
        const g = createGatePair(ev.z, ev.left, ev.right);
        this.worldGroup.add(g.group);
        this.gates.push(g);
      } else if (ev.type === 'mystery_gates') {
        const g = createMysteryGates(ev.z, ev.left, ev.right);
        this.worldGroup.add(g.group);
        this.gates.push(g);
      } else if (ev.type === 'moving_gate') {
        const mg = createMovingGate(ev.z, ev.cfg, ev.speed);
        this.worldGroup.add(mg.group);
        this.movingGates.push(mg);
      } else if (ev.type === 'wall') {
        const w = createDestructibleWall(ev.z, ev.hp);
        this.worldGroup.add(w.group);
        this.walls.push(w);
      } else if (ev.type === 'pit') {
        const p = createTroopPit(ev.z, ev.cost, ev.reward);
        this.worldGroup.add(p.group);
        this.pits.push(p);
      } else if (ev.type === 'river') {
        const r = createRiver(ev.z, ev.minTroops);
        this.worldGroup.add(r.group);
        this.rivers.push(r);
      } else if (ev.type === 'recruits') {
        this.recruits.push(this._createMiniSquad(ev.x, ev.z, ev.count, 0x939fb2, true));
      } else if (ev.type === 'enemies') {
        this.enemies.push(this._createMiniSquad(ev.x, ev.z, ev.count, 0xf03d33, false));
      } else if (ev.type === 'divider') {
        const div = createCenterDivider(ev.z, ev.length);
        this.worldGroup.add(div.group);
        this.dividers.push(div);
      } else if (ev.type === 'saw') {
        const s = createMovingSaw(ev.z, ev.speed, ev.range, ev.dmg);
        this.worldGroup.add(s.group);
        this.saws.push(s);
      } else if (ev.type === 'hammer') {
        const h = createSlamHammer(ev.z, ev.side, ev.period, ev.phase, ev.dmg);
        this.worldGroup.add(h.group);
        this.hammers.push(h);
      } else if (ev.type === 'barrel_spawner') {
        const b = createRollingBarrel(ev.x, ev.z, ev.dmg);
        this.worldGroup.add(b.group);
        this.barrels.push(b);
      } else if (ev.type === 'chest') {
        const ch = createGoldenChest(ev.z, ev.x, ev.coins);
        this.worldGroup.add(ch.group);
        this.chests.push(ch);
      } else if (ev.type === 'roller') {
        const rl = createSpikedRoller(ev.z, ev.side, ev.dmg);
        this.worldGroup.add(rl.group);
        this.rollers.push(rl);
      } else if (ev.type === 'jump_pad') {
        const jp = createJumpPadAndAbyss(ev.z, ev.x, ev.abyssZ);
        this.worldGroup.add(jp.group);
        this.jumpPads.push(jp);
      } else if (ev.type === 'key') {
        const ky = createGoldenKey(ev.z, ev.x);
        this.worldGroup.add(ky.group);
        this.keysItems.push(ky);
      } else if (ev.type === 'vault_gate') {
        const vg = createVaultGate(ev.z, ev.bonusMult, ev.penaltyLoss);
        this.worldGroup.add(vg.group);
        this.vaultGates.push(vg);
      } else if (ev.type === 'wind_zone') {
        const wz = createWindZone(ev.z, ev.dir, ev.force, ev.length);
        this.worldGroup.add(wz.group);
        this.windZones.push(wz);
      } else if (ev.type === 'meteor') {
        const mt = createBossMeteor(ev.z, ev.x, ev.dmg);
        this.worldGroup.add(mt.group);
        this.meteors.push(mt);
      }
    }

    this.bossMaxHp = this.level.bossHp;
    this.bossHp = this.level.bossHp;
    this.bossMesh = createFinalBoss(this.bossHp);
    this.bossMesh.position.set(0, 0, this.level.length + 2.5);
    this.worldGroup.add(this.bossMesh);

    this._updateTroopBadge();
    this._syncHud();
    this.cb.onTutorial?.('drag');
    if (this.level.newFeature) {
      this.cb.onBanner?.(this.level.newFeature);
    }
    sound.startMusic();
  }

  _clearWorld() {
    while (this.worldGroup.children.length > 0) {
      this.worldGroup.remove(this.worldGroup.children[0]);
    }
    this.debris = [];
    this.dustPuffs = [];
    this.shockwaves = [];
    this.confetti = [];
    this.snowMotes = [];
    this.gates = [];
    this.movingGates = [];
    this.walls = [];
    this.pits = [];
    this.rivers = [];
    this.recruits = [];
    this.enemies = [];
    this.dividers = [];
    this.saws = [];
    this.hammers = [];
    this.barrels = [];
    this.chests = [];
    this.rollers = [];
    this.jumpPads = [];
    this.keysItems = [];
    this.vaultGates = [];
    this.windZones = [];
    this.meteors = [];
    this.buildingLineup = null;
    this.giantMesh = null;
    this.crowdEyes = null;
    this.bossMesh = null;
    this.bossArena = null;
    this.victoryBlvd = null;
    this.crowdInst = null;
    this.flyingHat = null;
  }

  _initSnowMotes(trackLength) {
    const snowGeo = new THREE.SphereGeometry(0.11, 6, 6);
    const snowMat = new THREE.MeshBasicMaterial({
      color: 0xffffff,
      transparent: true,
      opacity: 0.78,
      depthWrite: false
    });
    for (let i = 0; i < 45; i++) {
      const m = new THREE.Mesh(snowGeo, snowMat);
      m.position.set(
        (Math.random() - 0.5) * 18,
        1.5 + Math.random() * 10,
        Math.random() * (trackLength + 60)
      );
      m.frustumCulled = false;
      this.worldGroup.add(m);
      this.snowMotes.push({ mesh: m, speedY: 0.9 + Math.random() * 0.9, phase: Math.random() * 6.28 });
    }
  }

  _initPlayerCrowd(skin) {
    const bodyGeo = new THREE.CapsuleGeometry(0.27, 0.3, 6, 10);
    const bodyMat = new THREE.MeshStandardMaterial({
      color: new THREE.Color(skin.primary),
      roughness: 0.38
    });
    const eyeGeo = new THREE.SphereGeometry(0.088, 7, 7);
    const eyeMat = new THREE.MeshBasicMaterial({ color: 0xffffff });
    const pupilGeo = new THREE.SphereGeometry(0.05, 6, 6);
    const pupilMat = new THREE.MeshBasicMaterial({ color: 0x162955 });

    this.crowdInst = new THREE.InstancedMesh(bodyGeo, bodyMat, MAX_INSTANCES);
    this.crowdInst.castShadow = true;
    this.crowdInst.frustumCulled = false;

    this.crowdEyeL = new THREE.InstancedMesh(eyeGeo, eyeMat, MAX_INSTANCES);
    this.crowdEyeR = new THREE.InstancedMesh(eyeGeo, eyeMat, MAX_INSTANCES);
    this.crowdPupilL = new THREE.InstancedMesh(pupilGeo, pupilMat, MAX_INSTANCES);
    this.crowdPupilR = new THREE.InstancedMesh(pupilGeo, pupilMat, MAX_INSTANCES);
    this.crowdEyeL.frustumCulled = false;
    this.crowdEyeR.frustumCulled = false;
    this.crowdPupilL.frustumCulled = false;
    this.crowdPupilR.frustumCulled = false;

    this.worldGroup.add(
      this.crowdInst,
      this.crowdEyeL,
      this.crowdEyeR,
      this.crowdPupilL,
      this.crowdPupilR
    );

    this.troopOffsets = [];
    for (let i = 0; i < MAX_INSTANCES; i++) {
      const r = i === 0 ? 0 : Math.sqrt(i) * 0.255;
      const angle = i * 2.3999632;
      this.troopOffsets.push({
        ox: Math.cos(angle) * r,
        oz: Math.sin(angle) * r,
        phase: Math.random() * Math.PI * 2
      });
    }
  }

  _createMiniSquad(x, z, count, colorHex, isRecruit) {
    const group = new THREE.Group();
    group.position.set(x, 0, z);

    const bodyGeo = new THREE.CapsuleGeometry(0.25, 0.3, 5, 8);
    const bodyMat = new THREE.MeshStandardMaterial({ color: colorHex, roughness: 0.44 });
    const eyeGeo = new THREE.SphereGeometry(0.082, 6, 6);
    const eyeMat = new THREE.MeshBasicMaterial({ color: 0xffffff });
    const pupilGeo = new THREE.SphereGeometry(0.045, 5, 5);
    const pupilMat = new THREE.MeshBasicMaterial({ color: 0x162955 });

    const visCount = Math.min(count, 22);
    for (let i = 0; i < visCount; i++) {
      const u = new THREE.Group();
      if (!isRecruit && count <= 14) {
        const cols = Math.ceil(visCount / 2);
        const row = Math.floor(i / cols);
        const col = i % cols;
        u.position.set((col - (cols - 1) / 2) * 0.62, 0.4, (row - 0.5) * 0.62);
      } else {
        const r = i === 0 ? 0 : Math.sqrt(i) * 0.33;
        const a = i * 2.4;
        u.position.set(Math.cos(a) * r, 0.4, Math.sin(a) * r);
      }
      const b = new THREE.Mesh(bodyGeo, bodyMat);
      b.castShadow = true;
      u.add(b);
      [-0.085, 0.085].forEach((ex) => {
        const eye = new THREE.Mesh(eyeGeo, eyeMat);
        eye.position.set(ex, 0.14, -0.21);
        u.add(eye);
        const pup = new THREE.Mesh(pupilGeo, pupilMat);
        pup.position.set(ex, 0.14, -0.27);
        u.add(pup);
      });
      group.add(u);
    }

    const badge = makeSpriteLabel(`${count}`, {
      color: '#FF5E55',
      stroke: '#162955',
      strokeWidth: 18,
      fontSize: 92,
      width: 220,
      height: 116,
      scaleX: 1.95,
      scaleY: 1.0
    });
    badge.position.set(0, 1.85, 0);
    badge.visible = !isRecruit;
    group.add(badge);

    this.worldGroup.add(group);
    return { group, badge, x, z, count, isRecruit, active: true };
  }

  _applyTrapDamage(rawDmg, deathReason) {
    if (this.shieldsLeft > 0) {
      this.shieldsLeft -= 1;
      sound.playGateGood();
      this._spawnShockwave(this.playerX, this.playerZ, 0x38bdf8);
      this.cb.onBanner?.('🛡️ BOUCLIER ACTIVÉ !');
      return false;
    }

    const casqueMult = Math.max(0.25, 1 - getUpgradeLevel(this.state, 'casque') * 0.16);
    const loss = Math.max(1, Math.round(rawDmg * casqueMult));
    this.troopCount -= loss;
    sound.playClash();
    this._addShake(0.32);
    this._spawnShockwave(this.playerX, this.playerZ, 0xf03d33);
    this._spawnChips(this.playerX, 0.9, this.playerZ, 0xf03d33, 8, 6);
    this._updateTroopBadge(true);
    setTimeout(() => {
      if (this.mode === 'running') this._updateTroopBadge(false);
    }, 350);

    if (this.troopCount <= 0) {
      if (this.revivesLeft > 0) {
        this.revivesLeft -= 1;
        this.troopCount = 8 * Math.max(1, getUpgradeLevel(this.state, 'secondSouffle'));
        this._updateTroopBadge(false);
        sound.playGateGood();
        this._spawnShockwave(this.playerX, this.playerZ, 0xffc828);
        this.cb.onBanner?.(`⚡ SECOND SOUFFLE (+${this.troopCount}) !`);
        return false;
      }
      this.troopCount = 0;
      this._failRun(deathReason, 'enemy');
      return true;
    }
    return false;
  }

  _updateTroopBadge(isClashing = false) {
    if (!this.troopBadge) return;
    const val = this.mode === 'building_rampage' ? Math.max(0, Math.ceil(this.rampageEnergy)) : this.troopCount;
    const tex = makeTextTexture(`${val}`, {
      color: isClashing ? '#FF5E55' : '#FFFFFF',
      stroke: '#162955',
      strokeWidth: 17,
      fontSize: 94,
      width: 240,
      height: 120
    });
    this.troopBadge.material.map.dispose();
    this.troopBadge.material.map = tex;
    this.troopBadge.material.needsUpdate = true;
  }

  _updateBossBadge() {
    if (!this.bossMesh?.userData?.label) return;
    const tex = makeTextTexture(`${Math.max(0, Math.ceil(this.bossHp))}`, {
      color: '#FF6B63',
      stroke: '#162955',
      strokeWidth: 18,
      fontSize: 94,
      width: 220,
      height: 120
    });
    this.bossMesh.userData.label.material.map.dispose();
    this.bossMesh.userData.label.material.map = tex;
    this.bossMesh.userData.label.material.needsUpdate = true;
  }

  _spawnDustCloud(x, y, z, count = 9, radius = 1.2, tint = 0xd2bfa9) {
    for (let i = 0; i < count; i++) {
      const mat = new THREE.MeshStandardMaterial({
        color: tint,
        roughness: 0.95,
        transparent: true,
        opacity: 0.78,
        depthWrite: false
      });
      const puff = new THREE.Mesh(this.dustGeo, mat);
      const a = (i / count) * Math.PI * 2 + Math.random() * 0.5;
      const r = Math.random() * radius * 0.55;
      puff.position.set(x + Math.cos(a) * r, y + Math.random() * 0.45, z + Math.sin(a) * r);
      const initScale = 0.65 + Math.random() * 0.75;
      puff.scale.setScalar(initScale);
      puff.renderOrder = 14;
      this.worldGroup.add(puff);
      this.dustPuffs.push({
        mesh: puff,
        vx: Math.cos(a) * (1.8 + Math.random() * 2.5),
        vy: 0.9 + Math.random() * 1.8,
        vz: Math.sin(a) * (1.8 + Math.random() * 2.5),
        scale: initScale,
        life: 0.52 + Math.random() * 0.25,
        maxLife: 0.75
      });
    }
  }

  _spawnChips(x, y, z, colorHex, count = 10, speed = 6.0) {
    const mat = new THREE.MeshStandardMaterial({ color: colorHex, roughness: 0.6 });
    for (let i = 0; i < count; i++) {
      const m = new THREE.Mesh(this.chipGeo, mat);
      m.position.set(x, y, z);
      const angle = Math.random() * Math.PI * 2;
      const spd = (0.4 + Math.random() * 0.85) * speed;
      this.worldGroup.add(m);
      this.debris.push({
        mesh: m,
        vx: Math.cos(angle) * spd,
        vy: 2.8 + Math.random() * speed * 0.85,
        vz: Math.sin(angle) * spd,
        rx: (Math.random() - 0.5) * 14,
        ry: (Math.random() - 0.5) * 14,
        life: 0.55 + Math.random() * 0.3
      });
    }
  }

  _spawnShockwave(x, z, colorHex = 0xf03d33) {
    const mat = new THREE.MeshBasicMaterial({
      color: colorHex,
      transparent: true,
      opacity: 0.86,
      depthWrite: false,
      side: THREE.DoubleSide
    });
    const ring = new THREE.Mesh(new THREE.RingGeometry(0.7, 1.12, 32), mat);
    ring.rotation.x = -Math.PI / 2;
    ring.position.set(x, 0.06, z);
    ring.renderOrder = 12;
    this.worldGroup.add(ring);
    this.shockwaves.push({ mesh: ring, life: 0.44, maxLife: 0.44 });
  }

  _spawnConfetti(cx, cy, cz) {
    const colors = [0x1c7eff, 0xf2543d, 0xffc828, 0x16c172, 0xffffff];
    const geo = new THREE.PlaneGeometry(0.26, 0.44);
    for (let i = 0; i < 44; i++) {
      const mat = new THREE.MeshBasicMaterial({
        color: colors[i % colors.length],
        side: THREE.DoubleSide
      });
      const m = new THREE.Mesh(geo, mat);
      m.position.set(cx + (Math.random() - 0.5) * 6, cy + 4 + Math.random() * 3.5, cz + (Math.random() - 0.5) * 4);
      this.worldGroup.add(m);
      this.confetti.push({
        mesh: m,
        vx: (Math.random() - 0.5) * 3.5,
        vy: -(2.2 + Math.random() * 2.4),
        vz: (Math.random() - 0.5) * 2.5,
        rx: (Math.random() - 0.5) * 8,
        ry: (Math.random() - 0.5) * 8
      });
    }
  }

  _addShake(amount) {
    if (this.state && this.state.options.shake) {
      this.shakeAmount = Math.max(this.shakeAmount, amount);
    }
  }

  _getGiantPower() {
    const armsBonus = 1 + getUpgradeLevel(this.state, 'grandsBras') * 0.22;
    const titanBonus = 1 + getUpgradeLevel(this.state, 'titanSupreme') * 0.12;
    return this.troopCount * armsBonus * titanBonus;
  }

  _enterGiantMode(nextMode) {
    this.isGiant = true;
    this.mode = 'transforming';
    this.pendingGiantMode = nextMode;
    this.transformTimer = nextMode === 'boss_fight' ? 0.18 : 0.34;
    const titanScale = 1 + getUpgradeLevel(this.state, 'titanSupreme') * 0.12;
    this.giantScale = (0.88 + Math.min(this.troopCount, 220) * 0.0042) * titanScale;
    this.giantMesh.visible = true;
    this.giantMesh.position.set(this.playerX, 0, this.playerZ);
    this.giantMesh.scale.setScalar(nextMode === 'boss_fight' ? this.giantScale * 0.72 : 0.24);
    this.giantMesh.userData.eyes.userData.setMood('angry');
    if (this.crowdEyes) this.crowdEyes.visible = false;
    if (nextMode === 'boss_fight') {
      this.cb.onBossHud?.(true, this.bossHp, this.bossMaxHp, this.troopCount);
      this.cb.onTutorial?.('tap');
      this.cb.onBanner?.('🥊 TAPOTE VITE POUR BATTRE LE BOSS !');
    }
    sound.playTransform();
    this._addShake(0.26);
    this._spawnDustCloud(this.playerX, 0.5, this.playerZ, 8, 1.2, 0xdce6f7);
    this._updateTroopBadge();
  }

  _exitGiantMode() {
    this.isGiant = false;
    this.giantMesh.visible = false;
    if (this.crowdEyes) {
      this.crowdEyes.visible = true;
      this.crowdEyes.userData.setMood('normal');
    }
    this.cb.onTutorial?.('hide');
    this.mode = 'running';
    this._spawnDustCloud(this.playerX, 0.4, this.playerZ, 6, 1.0, 0xdce6f7);
    this._updateTroopBadge();
  }

  // ===== BOSS FIGHT: TAPOTER POUR GAGNER WITH COMBO, FLOATING RED POPUPS & ENRAGE! =====
  _executeBossComboTap() {
    if (this.paused || this.mode !== 'boss_fight') return;
    const now = performance.now();
    if (now - this.lastActionAt < 50) return;
    this.lastActionAt = now;

    this.comboIndex = (this.comboIndex + 1) % 3;
    this.bossCombo = Math.min(99, (this.bossCombo || 0) + 1);
    this.bossComboTimer = 0.85;
    this.playerPunchAnim = 1.0;
    this.bossRecoilAnim = 1.0;
    this.bossFlashTimer = 0.1;

    const critChance = getUpgradeLevel(this.state, 'critique') * 0.14;
    const isCrit = this.comboIndex === 2 || Math.random() < critChance;
    if (this.comboIndex === 1) this.bossPopY = 0.92;
    if (this.comboIndex === 2) this.bossPopY = -0.28;

    // Deliberately tougher boss balancing: player deals less per tap unless spamming combos & upgrading!
    const armMult = 1 + getUpgradeLevel(this.state, 'grandsBras') * 0.18;
    const fistMult = 1 + getUpgradeLevel(this.state, 'poingsFoudre') * 0.2;
    const titanMult = 1 + getUpgradeLevel(this.state, 'titanSupreme') * 0.1;
    const comboMult = 1 + Math.min(1.1, this.bossCombo * 0.03);
    let dmg = Math.max(1.2, this.troopCount * 0.048 * armMult * fistMult * titanMult * comboMult);
    if (isCrit) dmg *= 1.55;

    this.bossHp -= dmg;

    // Check Enrage Phase at 50% HP!
    if (!this.bossEnraged && this.bossHp > 0 && this.bossHp <= this.bossMaxHp * 0.5) {
      this.bossEnraged = true;
      this.cb.onBanner?.(`🔥 ${this.level.bossName.toUpperCase()} ENRAGÉ !`);
      this._addShake(0.65);
      this._spawnShockwave(0, this.level.length + 1.8, 0xff2a1f);
      this._spawnDustCloud(0, 1.0, this.level.length + 1.8, 12, 2.0, 0xff5a4f);
      sound.playWallSmash();
    }

    // Project Boss 3D position -> 2D screen coordinates for floating red damage numbers!
    if (this.bossMesh && this.cb.onBossHitPop) {
      const wp = new THREE.Vector3();
      this.bossMesh.getWorldPosition(wp);
      wp.y += 2.8;
      wp.project(this.camera);
      const cw = this.canvas.clientWidth || 390;
      const ch = this.canvas.clientHeight || 844;
      const sx = (wp.x * 0.5 + 0.5) * cw + (Math.random() - 0.5) * 96;
      const sy = (-wp.y * 0.5 + 0.5) * ch + (Math.random() - 0.5) * 58;
      const displayDmg = Math.max(1, Math.round(dmg));
      this.cb.onBossHitPop({
        x: sx,
        y: sy,
        text: isCrit ? `-${displayDmg}!` : this.bossCombo % 4 === 0 ? `+1` : `-${displayDmg}`,
        isCrit,
        combo: this.bossCombo
      });
    }

    // Onde sismique delays the Boss's counter-attack!
    const stun = getUpgradeLevel(this.state, 'ondeChoc') * 0.06;
    this.bossAttackTimer = Math.max(0, this.bossAttackTimer - stun);

    sound.playPunch();
    this._addShake(isCrit ? 0.45 : 0.24 + Math.min(0.18, this.bossCombo * 0.008));
    this._spawnShockwave(0, this.level.length + 1.8, isCrit ? 0xffc828 : 0xf03d33);
    this._spawnDustCloud(0, 0.7, this.level.length + 1.6, 5, 1.3, 0xd7c5b2);
    this._spawnChips(
      (Math.random() - 0.5) * 1.2,
      2.4,
      this.level.length + 2.0,
      isCrit ? 0xffc828 : 0xf03d33,
      isCrit ? 11 : 7,
      7.6
    );
    this._updateBossBadge();
    this.cb.onBossHud?.(true, this.bossHp, this.bossMaxHp, this.troopCount);

    if (this.bossHp <= 0) {
      this._startBuildingDestructionRampage();
    }
  }

  // ===== POST-BOSS PROGRESSIVE DESTRUCTIBLE BUILDINGS RAMPAGE (2,5 m -> 45,0 m!) =====
  _startBuildingDestructionRampage() {
    sound.playWallSmash();
    this._addShake(0.72);
    this.hitStop = 0.09;
    this._spawnDustCloud(0, 1.2, this.level.length + 2.4, 14, 2.2, 0xd7c5b2);
    this._spawnChips(0, 3.0, this.level.length + 2.4, 0xf03d33, 20, 11);
    this._spawnChips(0, 3.5, this.level.length + 2.4, 0xffc828, 14, 9);

    // Send Boss's Santa Hat spinning off into the sky!
    if (this.bossMesh?.userData?.hat) {
      const hat = this.bossMesh.userData.hat;
      const wp = new THREE.Vector3();
      hat.getWorldPosition(wp);
      this.bossMesh.userData.bodyGroup.remove(hat);
      hat.position.copy(wp);
      this.worldGroup.add(hat);
      this.debris.push({
        mesh: hat,
        vx: 4.5,
        vy: 14,
        vz: 8,
        rx: 9,
        ry: 12,
        life: 1.8
      });
    }

    this.bossMesh.visible = false;
    this.bossArena.fightZone.visible = false;
    this.cb.onBossHud?.(false, 0, this.bossMaxHp, this.troopCount);

    // Calculate Colosse's total Demolition Energy for the 24 progressive landmarks!
    const demoMult = 1 + getUpgradeLevel(this.state, 'demolisseur') * 0.35;
    const armMult = 1 + getUpgradeLevel(this.state, 'grandsBras') * 0.25;
    const titanMult = 1 + getUpgradeLevel(this.state, 'titanSupreme') * 0.2;
    this.rampageEnergy = Math.max(24, this.troopCount * 2.4 * demoMult * armMult * titanMult);

    this.mode = 'building_rampage';
    this.maxDestroyedMeters = 0;
    this.maxDestroyedName = 'Aucun';
    this.rampageTapBoost = 0;
    this.reboundTimer = 0;
    this._updateTroopBadge();
    this.cb.onTutorial?.('tap');
    this.cb.onBuildingSize?.(true, 0, 'TAPOTE POUR DÉTRUIRE LES IMMEUBLES !');
  }

  _boostBuildingRampage() {
    const now = performance.now();
    if (now - this.lastActionAt < 65) return;
    this.lastActionAt = now;

    this.rampageTapBoost = Math.min(1.0, this.rampageTapBoost + 0.35);
    const bonusEnergy = 1.6 * (1 + getUpgradeLevel(this.state, 'demolisseur') * 0.25);
    this.rampageEnergy += bonusEnergy;
    this.playerPunchAnim = 1.0;
    this.comboIndex = (this.comboIndex + 1) % 3;
    sound.playGiantStep();
    this._updateTroopBadge();
  }

  _explodeBuilding(b) {
    b.destroyed = true;
    b.badge.visible = false;

    for (const blk of b.blocks) {
      const wp = new THREE.Vector3();
      const ws = new THREE.Vector3();
      blk.getWorldPosition(wp);
      blk.getWorldScale(ws);
      if (blk.parent) blk.parent.remove(blk);
      blk.position.copy(wp);
      blk.scale.copy(ws);
      this.worldGroup.add(blk);
      this.debris.push({
        mesh: blk,
        vx: wp.x * 2.4 + (Math.random() - 0.5) * 11,
        vy: 5.5 + Math.random() * 11,
        vz: 11 + Math.random() * 15,
        rx: (Math.random() - 0.5) * 12,
        ry: (Math.random() - 0.5) * 12,
        life: 1.55
      });
    }

    this.maxDestroyedMeters = b.cfg.meters;
    this.maxDestroyedName = b.cfg.name;
    this.runCoins += b.cfg.coins;
    if (this.state) this.state.stats.buildingsDestroyed = (this.state.stats.buildingsDestroyed || 0) + 1;

    sound.playWallSmash();
    this._addShake(0.66);
    this.hitStop = 0.065;
    this._spawnShockwave(0, b.z, 0xffc828);
    this._spawnDustCloud(0, Math.min(4, b.cfg.h * 0.4), b.z, 14, 2.5, 0xcbb7a1);
    this.cb.onCoinGain?.(b.cfg.coins);
    this.cb.onBuildingSize?.(
      true,
      this.maxDestroyedMeters,
      `💥 ${b.cfg.name.toUpperCase()} DÉTRUIT : ${formatHeightFr(this.maxDestroyedMeters)} !`
    );
  }

  _finishVictory() {
    if (this.mode === 'victory') return;
    this.mode = 'victory';
    this.cb.onTutorial?.('hide');
    this.cb.onBuildingSize?.(false, this.maxDestroyedMeters, '');
    this.cb.onBossHud?.(false, 0, this.bossMaxHp, this.troopCount);

    const finalMeters = this.maxDestroyedMeters > 0 ? this.maxDestroyedMeters : 2.5;

    this.giantMesh.userData.eyes.userData.setMood('happy');
    this.giantMesh.rotation.y = Math.PI;
    this.giantMesh.userData.leftArm.rotation.set(-0.4, 0, 0.42);
    this.giantMesh.userData.rightArm.rotation.set(-0.4, 0, -0.42);
    this.giantMesh.userData.leftLeg.rotation.set(0, 0, 0);
    this.giantMesh.userData.rightLeg.rotation.set(0, 0, 0);
    this.troopBadge.visible = false;
    this._spawnConfetti(this.playerX, 2.0, this.playerZ);

    const coinBoost = 1 + getUpgradeLevel(this.state, 'coinBoost') * 0.25;
    const totalCoins = Math.round((this.level.coinReward + this.runCoins) * coinBoost);
    const stars = finalMeters >= 330 ? 3 : finalMeters >= 50 ? 2 : 1;

    sound.stopMusic();
    sound.playVictory();
    const snapshot = this._captureSnapshot();
    this.cb.onRunEnd?.({
      victory: true,
      causeType: 'boss',
      reason: `${this.maxDestroyedName || 'Immeuble'} détruit !`,
      progress: 1,
      bossPower: this.level.bossHp,
      coinsEarned: totalCoins,
      heightMeters: finalMeters,
      buildingName: this.maxDestroyedName,
      stars,
      snapshot
    });
  }

  _failRun(reason, causeType = 'wall') {
    if (this.mode === 'gameover') return;
    this.mode = 'gameover';
    sound.stopMusic();
    sound.playDefeat();
    this._addShake(0.5);
    this.cb.onBossHud?.(false, 0, this.bossMaxHp, 0);
    this.cb.onBuildingSize?.(false, 0, '');
    this.cb.onTutorial?.('hide');

    this._hideInstancedCrowd();
    if (this.giantMesh) this.giantMesh.visible = false;
    if (this.troopBadge) this.troopBadge.visible = false;
    if (this.crowdEyes) {
      this.crowdEyes.visible = true;
      this.crowdEyes.position.set(this.playerX, 0.92, this.playerZ - 1.2);
      this.crowdEyes.scale.set(2.85, 1.6, 1);
      this.crowdEyes.userData.setMood('sad');
    }

    const progress = Math.max(0.05, Math.min(0.96, this.playerZ / this.level.length));
    this.cb.onRunEnd?.({
      victory: false,
      causeType,
      reason,
      progress,
      bossPower: this.level.bossHp,
      coinsEarned: Math.max(8, Math.floor(this.runCoins)),
      heightMeters: 0,
      stars: 0,
      snapshot: null
    });
  }

  captureLiveSnapshot() {
    return this._captureSnapshot();
  }

  _captureSnapshot() {
    try {
      this.renderer.render(this.scene, this.camera);
      return this.renderer.domElement.toDataURL('image/png');
    } catch {
      return null;
    }
  }

  _syncHud() {
    if (!this.level) return;
    const progress = Math.max(0, Math.min(1, this.playerZ / this.level.length));
    this.cb.onHudUpdate?.({
      troops: this.troopCount,
      progress,
      bossPower: this.level.bossHp,
      isGiant: this.isGiant,
      mode: this.mode
    });
  }

  _animate(now) {
    requestAnimationFrame(this._animate);
    if (this.paused) {
      this.lastFrame = now;
      this.renderer.render(this.scene, this.camera);
      return;
    }
    let dt = (now - this.lastFrame) / 1000;
    this.lastFrame = now;
    dt = Math.min(dt, 0.05);
    this.time += dt;

    // Level 12 Chaos Mix: dynamically morph sky, fog, ground & lights through all biomes!
    if (this.level?.isChaosMix && this.mode === 'running') {
      const progress = Math.max(0, Math.min(0.999, this.playerZ / this.level.length));
      const idx = Math.floor(progress * CHAOS_BIOME_CYCLE.length);
      const nextIdx = Math.min(CHAOS_BIOME_CYCLE.length - 1, idx + 1);
      const localT = progress * CHAOS_BIOME_CYCLE.length - idx;
      const bA = CHAOS_BIOME_CYCLE[idx];
      const bB = CHAOS_BIOME_CYCLE[nextIdx];
      const cA = new THREE.Color(bA.sky);
      const cB = new THREE.Color(bB.sky);
      cA.lerp(cB, localT);
      this.scene.background.copy(cA);
      this.scene.fog.color.copy(cA);
      if (this.city?.groundMat) {
        const gA = new THREE.Color(bA.ground);
        gA.lerp(new THREE.Color(bB.ground), localT);
        this.city.groundMat.color.copy(gA);
      }
    }

    if (this.hitStop > 0) {
      this.hitStop -= dt;
      this.renderer.render(this.scene, this.camera);
      return;
    }

    if (this.victoryBlvd) {
      for (const f of this.victoryBlvd.flags) {
        f.cloth.rotation.y = Math.sin(this.time * 4.5 + f.phase) * 0.22;
      }
    }

    for (const sm of this.snowMotes) {
      sm.mesh.position.y -= sm.speedY * dt;
      sm.mesh.position.x += Math.sin(this.time * 1.6 + sm.phase) * 0.4 * dt;
      if (sm.mesh.position.y < 0.2) sm.mesh.position.y = 10.5;
    }

    if (this.city) {
      for (const ip of this.city.interactiveProps) {
        if (ip.hit) {
          ip.vy -= 22 * dt;
          ip.obj.position.x += ip.vx * dt;
          ip.obj.position.y += ip.vy * dt;
          ip.obj.position.z += ip.vz * dt;
          ip.obj.rotation.x += ip.rx * dt;
          ip.obj.rotation.z += ip.rz * dt;
        }
      }
    }

    for (let i = this.debris.length - 1; i >= 0; i--) {
      const d = this.debris[i];
      d.vy -= 26 * dt;
      d.mesh.position.x += d.vx * dt;
      d.mesh.position.y += d.vy * dt;
      d.mesh.position.z += d.vz * dt;
      if (d.mesh.position.y < 0.25 && d.vy < 0) {
        d.mesh.position.y = 0.25;
        d.vy *= -0.35;
        d.vx *= 0.7;
        d.vz *= 0.7;
      }
      d.mesh.rotation.x += d.rx * dt;
      d.mesh.rotation.y += d.ry * dt;
      d.life -= dt;
      if (d.life <= 0) {
        this.worldGroup.remove(d.mesh);
        this.debris.splice(i, 1);
      }
    }

    for (let i = this.dustPuffs.length - 1; i >= 0; i--) {
      const dp = this.dustPuffs[i];
      dp.life -= dt;
      dp.mesh.position.x += dp.vx * dt;
      dp.mesh.position.y += dp.vy * dt;
      dp.mesh.position.z += dp.vz * dt;
      dp.scale += dt * 1.65;
      dp.mesh.scale.setScalar(dp.scale);
      dp.mesh.material.opacity = Math.max(0, (dp.life / dp.maxLife) * 0.75);
      if (dp.life <= 0) {
        this.worldGroup.remove(dp.mesh);
        dp.mesh.material.dispose();
        this.dustPuffs.splice(i, 1);
      }
    }

    for (let i = this.shockwaves.length - 1; i >= 0; i--) {
      const sw = this.shockwaves[i];
      sw.life -= dt;
      const t = 1 - Math.max(0, sw.life / sw.maxLife);
      sw.mesh.scale.setScalar(1 + t * 2.9);
      sw.mesh.material.opacity = (1 - t) * 0.85;
      if (sw.life <= 0) {
        this.worldGroup.remove(sw.mesh);
        this.shockwaves.splice(i, 1);
      }
    }

    for (let i = 0; i < this.confetti.length; i++) {
      const c = this.confetti[i];
      c.mesh.position.x += c.vx * dt;
      c.mesh.position.y += c.vy * dt;
      c.mesh.position.z += c.vz * dt;
      c.mesh.rotation.x += c.rx * dt;
      c.mesh.rotation.y += c.ry * dt;
      if (c.mesh.position.y < -0.5) c.mesh.position.y = 7.5;
    }

    if (this.mode === 'idle') {
      if (this.giantMesh) {
        this.giantMesh.rotation.y = Math.PI + Math.sin(this.time * 0.9) * 0.2;
        this.giantMesh.position.y = Math.sin(this.time * 2.4) * 0.08;
      }
      this.renderer.render(this.scene, this.camera);
      return;
    }

    if (this.mode === 'running') {
      if (this.keys.left) {
        this.targetX = this._clampWithDividers(this.targetX + 11 * dt);
        this.hasSteered = true;
        this.cb.onTutorial?.('hide');
      }
      if (this.keys.right) {
        this.targetX = this._clampWithDividers(this.targetX - 11 * dt);
        this.hasSteered = true;
        this.cb.onTutorial?.('hide');
      }
    }

    if (this.mode === 'running') {
      this._stepRunning(dt);
    } else if (this.mode === 'transforming') {
      this._stepTransforming(dt);
    } else if (this.mode === 'wall_ready') {
      this._stepWallReady();
    } else if (this.mode === 'wall_smash') {
      this._stepWallSmash(dt);
    } else if (this.mode === 'river_ready') {
      this._stepRiverReady();
    } else if (this.mode === 'river_leap') {
      this._stepRiverLeap(dt);
    } else if (this.mode === 'boss_fight') {
      this._stepBossFight(dt);
    } else if (this.mode === 'building_rampage') {
      this._stepBuildingRampage(dt);
    } else if (this.mode === 'victory') {
      if (this.giantMesh) {
        this.giantMesh.position.y = Math.abs(Math.sin(this.time * 3.8)) * 0.18;
      }
    }

    this.sunLight.position.set(this.playerX - 24, 28, this.playerZ + 6);
    this.sunLight.target.position.set(this.playerX, 0, this.playerZ + 4);

    this._updateCamera(dt);

    if (this.crowdEyes && !this.isGiant && this.mode !== 'gameover') {
      const bob = Math.abs(Math.sin(this.time * 11)) * 0.08;
      this.crowdEyes.position.set(this.playerX, this.playerY + 1.24 + bob, this.playerZ - 0.2);
    }
    if (this.troopBadge && this.troopBadge.visible) {
      const yOff = this.isGiant ? 4.45 * this.giantScale : this.playerY + 2.25;
      this.troopBadge.position.set(this.playerX, yOff, this.playerZ - 0.1);
    }

    if (this.bossMesh && this.bossMesh.visible) {
      const pom = this.bossMesh.userData.hat?.userData.pom;
      if (pom) pom.position.y = 1.24 * 1.18 + Math.sin(this.time * 6) * 0.06;
    }

    this._syncHud();
    this.renderer.render(this.scene, this.camera);
  }

  _stepRunning(dt) {
    this.playerZ += this.forwardSpeed * dt;

    // Icy Lateral Wind Zones
    for (const wz of this.windZones) {
      if (this.playerZ >= wz.zStart && this.playerZ <= wz.zEnd && !this.isJumping) {
        this.targetX = this._clampWithDividers(this.targetX + wz.dir * wz.force * dt);
      }
    }

    this.targetX = this._clampWithDividers(this.targetX);
    this.playerX += (this.targetX - this.playerX) * Math.min(1, dt * 12);

    // Jump Pad parabolic flight physics
    if (this.isJumping) {
      this.playerY += this.jumpVelY * dt;
      this.jumpVelY -= 28.0 * dt;
      if (this.playerY <= 0) {
        this.playerY = 0;
        this.jumpVelY = 0;
        this.isJumping = false;
        sound.playGiantStep();
        this._spawnDustCloud(this.playerX, 0.3, this.playerZ, 5, 0.9);
      }
    }

    this._renderInstancedCrowd(0);

    const crowdRadius = Math.min(2.6, 0.78 + Math.sqrt(this.troopCount) * 0.2);
    const casqueSave = Math.max(0.25, 1 - getUpgradeLevel(this.state, 'casque') * 0.16);
    const magnetRange = getUpgradeLevel(this.state, 'aimant') * 1.45;
    const clonageBonus = getUpgradeLevel(this.state, 'clonage') * 3;

    // Knockable roadside cones
    if (this.city && !this.isJumping) {
      for (const ip of this.city.interactiveProps) {
        if (!ip.hit && Math.abs(ip.z - this.playerZ) < 1.8 && Math.abs(ip.x - this.playerX) < crowdRadius + 0.7) {
          ip.hit = true;
          ip.vx = (ip.x >= 0 ? 1 : -1) * (6 + Math.random() * 4);
          ip.vy = 7 + Math.random() * 4;
          ip.vz = 8 + Math.random() * 4;
          ip.rx = 7;
          ip.rz = 9;
          this.runCoins += 2;
          sound.playSceneryBreak();
          this._spawnDustCloud(ip.x, 0.35, ip.z, 3, 0.6);
          this.cb.onCoinGain?.(2);
        }
      }
    }

    // Standard & Mystery Gates
    for (const g of this.gates) {
      if (!g.triggered && Math.abs(g.z - this.playerZ) < 1.15) {
        g.triggered = true;
        const chosen = this.playerX < 0 ? g.left : g.right;
        if (this._applyGateMath(chosen.cfg, chosen.isGood, g.z, casqueSave, clonageBonus)) return;
        g.group.visible = false;
      }
    }

    // Moving Sliding Gates
    for (const mg of this.movingGates) {
      mg.x += mg.speed * dt;
      if (Math.abs(mg.x) > mg.range) {
        mg.x = Math.sign(mg.x) * mg.range;
        mg.speed *= -1;
      }
      mg.mover.position.x = mg.x;

      if (!mg.triggered && Math.abs(mg.z - this.playerZ) < 1.15) {
        if (Math.abs(this.playerX - mg.x) <= mg.halfW + crowdRadius * 0.45) {
          mg.triggered = true;
          if (this._applyGateMath(mg.cfg, mg.isGood, mg.z, casqueSave, clonageBonus)) return;
          mg.group.visible = false;
        }
      }
    }

    // Moving Circular Buzzsaws
    for (const s of this.saws) {
      s.x += s.speed * dt;
      if (Math.abs(s.x) > s.range) {
        s.x = Math.sign(s.x) * s.range;
        s.speed *= -1;
      }
      s.bladeGroup.position.x = s.x;
      s.bladeGroup.rotation.z += dt * 14;
      if (s.cooldown > 0) s.cooldown -= dt;

      if (
        !this.isJumping &&
        s.cooldown <= 0 &&
        Math.abs(s.z - this.playerZ) < 1.3 &&
        Math.abs(s.x - this.playerX) < crowdRadius + 0.85
      ) {
        s.cooldown = 0.65;
        if (this._applyTrapDamage(s.dmg, 'Découpé par la scie')) return;
      }
    }

    // Giant Slamming Crusher Hammers
    for (const h of this.hammers) {
      const cycle = ((this.time + h.phase) % h.period) / h.period;
      // cycle 0..0.55 raise, 0.55..0.68 fast slam, 0.68..0.85 down on ground!
      let angle = 0;
      let isDown = false;
      if (cycle < 0.55) {
        angle = h.side * (cycle / 0.55) * 1.35;
      } else if (cycle < 0.68) {
        const t = (cycle - 0.55) / 0.13;
        angle = h.side * (1.35 * (1 - t));
      } else if (cycle < 0.86) {
        angle = 0;
        isDown = true;
      } else {
        const t = (cycle - 0.86) / 0.14;
        angle = h.side * (t * 0.35);
      }
      h.pivot.rotation.z = angle;
      h.warnRing.material.opacity = isDown ? 0.8 : 0.3 + cycle * 0.4;

      if (
        !h.hitDone &&
        isDown &&
        !this.isJumping &&
        Math.abs(h.z - this.playerZ) < 1.65 &&
        Math.abs(h.impactX - this.playerX) < crowdRadius + 1.25
      ) {
        h.hitDone = true;
        if (this._applyTrapDamage(h.dmg, 'Écrasé par le marteau')) return;
      }
    }

    // Rolling Explosive Red Bomb Barrels
    for (const b of this.barrels) {
      if (b.exploded) continue;
      if (!b.active && b.z - this.playerZ < 32) b.active = true;
      if (b.active) {
        b.z -= 11.5 * dt;
        b.group.position.z = b.z;
        b.barrel.rotation.x -= 9 * dt;
        if (
          !this.isJumping &&
          Math.abs(b.z - this.playerZ) < 1.4 &&
          Math.abs(b.x - this.playerX) < crowdRadius + 0.8
        ) {
          b.exploded = true;
          b.group.visible = false;
          this._spawnDustCloud(b.x, 0.8, b.z, 8, 1.5, 0xd4a373);
          if (this._applyTrapDamage(b.dmg, 'Explosé par un tonneau')) return;
        } else if (b.z < this.playerZ - 8) {
          b.exploded = true;
          b.group.visible = false;
        }
      }
    }

    // Rotating Spiked Half-Road Rollers
    for (const rl of this.rollers) {
      rl.rollerGroup.rotation.x -= dt * 7.5;
      if (
        !rl.hitDone &&
        !this.isJumping &&
        Math.abs(rl.z - this.playerZ) < 1.35 &&
        Math.abs(rl.x - this.playerX) < rl.halfW + crowdRadius * 0.45
      ) {
        rl.hitDone = true;
        if (this._applyTrapDamage(rl.dmg, 'Broyé par le rouleau')) return;
      }
    }

    // Spring Jump Pads + Deadly Chasms
    for (const jp of this.jumpPads) {
      if (
        !jp.used &&
        !this.isJumping &&
        Math.abs(jp.padZ - this.playerZ) < 1.65 &&
        Math.abs(jp.padX - this.playerX) < crowdRadius + 1.15
      ) {
        jp.used = true;
        this.isJumping = true;
        this.jumpVelY = 14.5;
        const jumpBonus = getUpgradeLevel(this.state, 'tremplinPlus') * 5;
        if (jumpBonus > 0) {
          this.troopCount += jumpBonus;
          this._updateTroopBadge();
        }
        sound.playSwipeWhoosh();
        sound.playGateGood();
        this._spawnShockwave(jp.padX, jp.padZ, 0xffc828);
      }

      // Check deadly chasm if NOT airborne!
      if (!this.isJumping && Math.abs(this.playerZ - jp.abyssZ) < jp.chasmHalf * 0.65) {
        this.troopCount = 0;
        this._failRun('Tombé dans le gouffre', 'wall');
        return;
      }
    }

    // Golden Keys & ×3 Armored Vault Gates
    for (const ky of this.keysItems) {
      if (!ky.collected) {
        ky.group.rotation.y += dt * 3.5;
        if (Math.abs(ky.z - this.playerZ) < 2.0 && Math.abs(ky.x - this.playerX) < crowdRadius + 1.1) {
          ky.collected = true;
          ky.group.visible = false;
          this.hasKey = true;
          sound.playCoin();
          this._spawnShockwave(ky.x, ky.z, 0xffc828);
          this.cb.onBanner?.('🔑 CLÉ D’OR RÉCUPÉRÉE !');
        }
      }
    }

    for (const vg of this.vaultGates) {
      if (!vg.triggered && Math.abs(vg.z - this.playerZ) < 1.4) {
        vg.triggered = true;
        if (this.hasKey) {
          this.hasKey = false;
          vg.group.visible = false;
          this.troopCount = Math.round(this.troopCount * vg.bonusMult);
          sound.playGateGood();
          this._spawnShockwave(0, vg.z, 0xffc828);
          this._spawnChips(0, 1.8, vg.z, 0xffc828, 16, 8);
          this._updateTroopBadge();
          this.cb.onBanner?.(`🔓 COFFRE-PORTAIL OUVERT : ×${vg.bonusMult} !`);
        } else {
          vg.group.visible = false;
          if (this._applyTrapDamage(vg.penaltyLoss, 'Porte blindée verrouillée')) return;
        }
      }
    }

    // Smashable Golden Chests
    for (const ch of this.chests) {
      if (!ch.opened && Math.abs(ch.z - this.playerZ) < 1.8 && Math.abs(ch.x - this.playerX) < crowdRadius + 1.0) {
        ch.opened = true;
        ch.group.visible = false;
        const extra = getUpgradeLevel(this.state, 'coffreOr') * 25;
        const gain = ch.coins + extra;
        this.runCoins += gain;
        sound.playCoin();
        this._spawnChips(ch.x, 1.0, ch.z, 0xffc828, 14, 7);
        this.cb.onCoinGain?.(gain);
      }
    }

    // Falling Boss Meteors
    for (const mt of this.meteors) {
      if (mt.impacted) continue;
      mt.ring.scale.setScalar(0.85 + Math.sin(this.time * 9) * 0.15);
      if (!mt.falling && mt.z - this.playerZ < 16) {
        mt.falling = true;
        mt.rock.visible = true;
      }
      if (mt.falling) {
        mt.rock.position.y -= 22 * dt;
        mt.rock.rotation.x += 5 * dt;
        if (mt.rock.position.y <= 0.6) {
          mt.impacted = true;
          mt.group.visible = false;
          sound.playWallSmash();
          this._addShake(0.35);
          this._spawnShockwave(mt.x, mt.z, 0xf03d33);
          this._spawnDustCloud(mt.x, 0.7, mt.z, 9, 1.6, 0xcab59f);
          if (
            !this.isJumping &&
            Math.abs(mt.z - this.playerZ) < 2.2 &&
            Math.abs(mt.x - this.playerX) < crowdRadius + 1.4
          ) {
            if (this._applyTrapDamage(mt.dmg, 'Écrasé par un météore')) return;
          }
        }
      }
    }

    // Neutral Grey Recruits (with Magnet pull + Charisma bonus!)
    const charismaBonus = getUpgradeLevel(this.state, 'charisme') * 2;
    for (const r of this.recruits) {
      if (!r.active) continue;
      const dz = r.z - this.playerZ;
      if (magnetRange > 0 && Math.abs(dz) < 8 + magnetRange && Math.abs(r.x - this.playerX) < 3.2 + magnetRange) {
        r.x += (this.playerX - r.x) * Math.min(1, dt * 6);
        r.z += (this.playerZ - r.z) * Math.min(1, dt * 5);
        r.group.position.set(r.x, 0, r.z);
      }
      if (Math.abs(r.z - this.playerZ) < 2.2 && Math.abs(r.x - this.playerX) < crowdRadius + 1.45) {
        r.active = false;
        r.group.visible = false;
        this.troopCount += r.count + charismaBonus;
        sound.playPop(3);
        this._spawnDustCloud(r.x, 0.45, r.z, 5, 0.9, 0xe4dfd8);
        this._spawnChips(r.x, 0.9, r.z, 0x1c7eff, 8, 5);
        this._updateTroopBadge();
      }
    }

    // Red Enemy Squads
    const pillageBonus = getUpgradeLevel(this.state, 'pillage') * 2;
    for (const en of this.enemies) {
      if (!en.active) continue;
      const dz = en.z - this.playerZ;
      if (dz > -1 && dz < 13) {
        en.x += (this.playerX - en.x) * 2.1 * dt;
        en.group.position.x = en.x;
      }
      if (!this.isJumping && Math.abs(dz) < 2.2 && Math.abs(en.x - this.playerX) < crowdRadius + 1.4) {
        en.active = false;
        en.group.visible = false;
        const gainCoins = Math.ceil(en.count * 0.6) + en.count * pillageBonus * 0.25;
        this.runCoins += Math.round(gainCoins);
        this._spawnDustCloud((this.playerX + en.x) * 0.5, 0.55, en.z, 9, 1.35, 0xcab59f);
        if (this._applyTrapDamage(en.count, 'Éliminé par les rouges')) return;

        if (this.crowdEyes) {
          this.crowdEyes.userData.setMood('angry');
          setTimeout(() => {
            if (!this.isGiant && this.mode === 'running' && this.crowdEyes) {
              this.crowdEyes.userData.setMood('happy');
            }
          }, 180);
          setTimeout(() => {
            if (!this.isGiant && this.mode === 'running' && this.crowdEyes) {
              this.crowdEyes.userData.setMood('normal');
            }
          }, 700);
        }
      }
    }

    // Troop Bridge Pits (+40 + fosseBonus)
    const pitExtra = getUpgradeLevel(this.state, 'fosseBonus') * 10;
    for (const pit of this.pits) {
      if (!pit.filled && Math.abs(pit.z - this.playerZ) < 3.4) {
        pit.filled = true;
        if (this.troopCount < pit.cost) {
          this.troopCount = 0;
          this._failRun('Troupes insuffisantes pour le pont', 'wall');
          return;
        }
        this.troopCount = this.troopCount - pit.cost + pit.reward + pitExtra;
        pit.bridge.visible = true;
        pit.badge.visible = false;
        sound.playBridgeFill();
        this._spawnDustCloud(0, 0.5, pit.z, 7, 1.3, 0xdce6f7);
        this._updateTroopBadge();
      }
    }

    // Brick Walls -> Transform into Giant Monster & wait for forward swipe!
    for (const w of this.walls) {
      if (!w.broken && w.z - this.playerZ < 4.6 && w.z > this.playerZ) {
        this.activeWall = w;
        this.targetX = 0;
        this.playerY = 0;
        this.isJumping = false;
        this.playerZ = w.z - 4.3;
        this._enterGiantMode('wall_ready');
        return;
      }
    }

    // Rivers -> Transform into Giant Monster & wait for forward swipe!
    for (const r of this.rivers) {
      if (!r.crossed && r.z - r.length / 2 - this.playerZ < 2.8 && r.z > this.playerZ) {
        this.activeRiver = r;
        this.playerY = 0;
        this.isJumping = false;
        this._enterGiantMode('river_ready');
        return;
      }
    }

    // BOSS ARENA: Immediately transform into Giant Colosse inside the red clash box & TAPOTE TO WIN!
    const bossArenaZ = this.level.length - 1.8;
    if (this.playerZ >= bossArenaZ) {
      this.playerZ = bossArenaZ;
      this.playerX = 0;
      this.targetX = 0;
      this.playerY = 0;
      this.isJumping = false;
      this._enterGiantMode('boss_fight');
    }
  }

  _applyGateMath(cfg, isGood, zPos, casqueSave, clonageBonus) {
    const { op, val } = cfg;
    let next = this.troopCount;
    if (op === '+') next += val + clonageBonus;
    else if (op === '-') next -= Math.max(1, Math.round(val * casqueSave));
    else if (op === 'x') next = Math.round(next * val) + clonageBonus;
    else if (op === '/') next = Math.floor(next / val);

    this.troopCount = Math.max(0, next);
    if (isGood) {
      sound.playGateGood();
      this._spawnChips(this.playerX, 1.3, zPos, 0x1c7eff, 12, 6);
    } else {
      sound.playGateBad();
      this._addShake(0.24);
      this._spawnChips(this.playerX, 1.3, zPos, 0xf03d33, 12, 6);
    }
    this._updateTroopBadge();
    if (this.troopCount <= 0) {
      this._failRun('Plus aucune troupe', 'enemy');
      return true;
    }
    return false;
  }

  _stepTransforming(dt) {
    this.transformTimer -= dt;
    this.playerX += (0 - this.playerX) * Math.min(1, dt * 10);

    const p = 1 - Math.max(0, this.transformTimer / 0.34);
    this._renderInstancedCrowd(p);

    this.giantMesh.position.set(this.playerX, 0, this.playerZ);
    const s = THREE.MathUtils.lerp(0.24, this.giantScale, Math.min(1, p * 1.15));
    this.giantMesh.scale.setScalar(s);

    if (this.transformTimer <= 0) {
      this._hideInstancedCrowd();
      this.giantMesh.scale.setScalar(this.giantScale);
      this.mode = this.pendingGiantMode;
      if (this.mode === 'wall_ready' || this.mode === 'river_ready') {
        this.cb.onTutorial?.('swipe');
      } else if (this.mode === 'boss_fight') {
        this.cb.onBossHud?.(true, this.bossHp, this.bossMaxHp, this.troopCount);
        this.cb.onTutorial?.('tap');
      }
    }
  }

  _stepWallReady() {
    this.giantMesh.position.set(this.playerX, 0, this.playerZ);
    const { bodyGroup, leftArm, rightArm } = this.giantMesh.userData;
    bodyGroup.position.y = Math.sin(this.time * 5.5) * 0.07;
    leftArm.rotation.set(-0.35 + Math.sin(this.time * 5.5) * 0.1, 0, 0);
    rightArm.rotation.set(-0.35 + Math.sin(this.time * 5.5) * 0.1, 0, 0);
  }

  _stepWallSmash(dt) {
    const w = this.activeWall;
    if (!w) {
      this._exitGiantMode();
      return;
    }

    this.playerZ += 24.0 * dt;
    this.giantMesh.position.set(0, 0, this.playerZ);
    const { leftArm, rightArm } = this.giantMesh.userData;
    leftArm.rotation.x = -1.45;
    rightArm.rotation.x = -1.45;

    if (this.playerZ >= w.z - 1.5) {
      const power = this._getGiantPower();
      if (power >= w.hp) {
        w.broken = true;
        w.badge.visible = false;

        for (const block of w.blocks) {
          const wp = new THREE.Vector3();
          block.getWorldPosition(wp);
          w.group.remove(block);
          block.position.copy(wp);
          this.worldGroup.add(block);
          this.debris.push({
            mesh: block,
            vx: wp.x * 2.1 + (Math.random() - 0.5) * 10,
            vy: 4.5 + Math.random() * 9,
            vz: 12 + Math.random() * 16,
            rx: (Math.random() - 0.5) * 14,
            ry: (Math.random() - 0.5) * 14,
            life: 1.35
          });
        }

        const casqueSave = Math.max(0.25, 1 - getUpgradeLevel(this.state, 'casque') * 0.16);
        const archSave = Math.max(0.2, 1 - getUpgradeLevel(this.state, 'architecte') * 0.22);
        const loss = Math.max(1, Math.floor(w.hp * 0.28 * casqueSave * archSave));
        this.troopCount = Math.max(1, this.troopCount - loss);
        this.runCoins += 10;
        if (this.state) this.state.stats.wallsSmashed += 1;

        sound.playWallSmash();
        this._addShake(0.62);
        this.hitStop = 0.075;
        this._spawnDustCloud(0, 0.9, w.z, 14, 2.2, 0xcab69f);
        this.cb.onCoinGain?.(10);
        this.playerZ = w.z + 1.0;
        this.activeWall = null;
        this._exitGiantMode();
      } else {
        sound.playWallFail();
        this._spawnDustCloud(0, 0.9, w.z - 1.2, 10, 1.6, 0xcab69f);
        this.troopCount = 0;
        this._failRun('Éliminé par le mur', 'wall');
      }
    }
  }

  _stepRiverReady() {
    this.giantMesh.position.set(this.playerX, 0, this.playerZ);
    const { bodyGroup, leftArm, rightArm } = this.giantMesh.userData;
    bodyGroup.position.y = Math.sin(this.time * 5.5) * 0.07;
    leftArm.rotation.set(-0.3, 0, 0);
    rightArm.rotation.set(-0.3, 0, 0);
  }

  _stepRiverLeap(dt) {
    const r = this.activeRiver;
    if (!r) {
      this._exitGiantMode();
      return;
    }

    this.leapProgress = Math.min(1, this.leapProgress + dt * 1.9);
    this.playerZ = THREE.MathUtils.lerp(this.leapStartZ, this.leapEndZ, this.leapProgress);
    const arcY = Math.sin(this.leapProgress * Math.PI) * 3.2;
    this.giantMesh.position.set(this.playerX, arcY, this.playerZ);

    const { leftArm, rightArm, leftLeg, rightLeg } = this.giantMesh.userData;
    leftArm.rotation.x = -1.2 * Math.sin(this.leapProgress * Math.PI);
    rightArm.rotation.x = -1.2 * Math.sin(this.leapProgress * Math.PI);
    leftLeg.rotation.x = 0.6;
    rightLeg.rotation.x = -0.5;

    if (this.leapProgress >= 0.5 && !r.checked) {
      r.checked = true;
      if (this.troopCount < r.minTroops) {
        this.troopCount = 0;
        this._failRun('Colosse trop petit pour la rivière', 'wall');
        return;
      }
    }

    if (this.leapProgress >= 1) {
      this.giantMesh.position.y = 0;
      r.crossed = true;
      r.badge.visible = false;
      sound.playGiantStep();
      this._addShake(0.32);
      this._spawnChips(this.playerX, 0.5, this.playerZ - 1.5, 0x60b8ff, 12, 6);
      this.runCoins += 10;
      this.cb.onCoinGain?.(10);
      this.activeRiver = null;
      this._exitGiantMode();
    }
  }

  // ===== LIVELY ANIMATED BOSS BRAWL (HARDER + ENRAGE AT 50% HP + COMBO!) =====
  _stepBossFight(dt) {
    if (this.bossComboTimer > 0) {
      this.bossComboTimer -= dt;
      if (this.bossComboTimer <= 0) {
        this.bossCombo = 0;
      }
    }

    if (this.bossFlashTimer > 0) {
      this.bossFlashTimer -= dt;
    }

    const atkInterval = this.bossEnraged ? 0.68 : 0.96;
    this.bossAttackTimer += dt;
    if (this.bossAttackTimer >= atkInterval) {
      this.bossAttackTimer = 0;
      this.bossPunchAnim = 1.0;
      this.playerRecoilAnim = 1.0;
      const casqueSave = Math.max(0.32, 1 - getUpgradeLevel(this.state, 'casque') * 0.14);
      const atkMult = (this.level.bossAtkMult || 1.0) * (this.bossEnraged ? 1.35 : 1.0);
      const bossDmg = Math.max(3, Math.ceil(this.level.bossHp * 0.055 * atkMult * casqueSave));
      this.troopCount = Math.max(0, this.troopCount - bossDmg);
      this._updateTroopBadge();
      this.cb.onBossHud?.(true, this.bossHp, this.bossMaxHp, this.troopCount);
      sound.playClash();
      this._addShake(this.bossEnraged ? 0.42 : 0.28);
      this._spawnShockwave(0, this.playerZ + 0.5, this.bossEnraged ? 0xff1f14 : 0xd7c5b2);
      this._spawnDustCloud(0, 0.6, this.playerZ + 0.5, 6, 1.1, 0xd7c5b2);

      if (this.troopCount <= 0) {
        if (this.revivesLeft > 0) {
          this.revivesLeft -= 1;
          this.troopCount = 10;
          this._updateTroopBadge();
          this.cb.onBanner?.('⚡ SECOND SOUFFLE !');
        } else {
          this._failRun('Éliminé par le Boss', 'boss');
          return;
        }
      }
    }

    // Decay punch & recoil animations smoothly
    this.playerPunchAnim = Math.max(0, this.playerPunchAnim - dt * 4.4);
    this.playerRecoilAnim = Math.max(0, this.playerRecoilAnim - dt * 5.0);
    this.bossPunchAnim = Math.max(0, this.bossPunchAnim - dt * 3.8);
    this.bossRecoilAnim = Math.max(0, this.bossRecoilAnim - dt * 5.0);
    this.bossPopY += (0 - this.bossPopY) * Math.min(1, dt * 10);

    // Expressive Colosse idle brawler bounce + power aura scale + 3-stage punch combo!
    const { leftArm, rightArm, leftLeg, rightLeg, bodyGroup } = this.giantMesh.userData;
    const idleBob = Math.abs(Math.sin(this.time * 7.5)) * 0.16;
    const idleSway = Math.sin(this.time * 3.75) * 0.12;
    const p = this.playerPunchAnim;
    const powerScale = 1 + Math.min(0.18, (this.bossCombo || 0) * 0.008);
    this.giantMesh.scale.setScalar(this.giantScale * powerScale);

    bodyGroup.position.y = idleBob + (this.comboIndex === 2 ? p * 0.55 : p * 0.18);
    bodyGroup.position.z = p * 0.55 - this.playerRecoilAnim * 0.45;
    leftLeg.rotation.x = Math.sin(this.time * 7.5) * 0.18;
    rightLeg.rotation.x = -Math.sin(this.time * 7.5) * 0.18;

    if (p > 0.02) {
      if (this.comboIndex === 0) {
        bodyGroup.rotation.y = p * 0.42;
        rightArm.rotation.set(-1.55 * p - 0.5, -p * 0.55, -0.2);
        leftArm.rotation.set(-0.65, 0, 0.25);
      } else if (this.comboIndex === 1) {
        bodyGroup.rotation.y = -p * 0.42;
        leftArm.rotation.set(-2.35 * p - 0.5, p * 0.45, 0.2);
        rightArm.rotation.set(-0.65, 0, -0.25);
      } else {
        bodyGroup.rotation.y = 0;
        const slamA = -Math.PI * 0.92 + (1 - p) * 1.15;
        leftArm.rotation.set(slamA, 0, 0.15);
        rightArm.rotation.set(slamA, 0, -0.15);
      }
    } else {
      bodyGroup.rotation.y = idleSway;
      leftArm.rotation.set(-0.95 + Math.sin(this.time * 7.5) * 0.22, 0, 0.18);
      rightArm.rotation.set(-0.95 - Math.sin(this.time * 7.5) * 0.22, 0, -0.18);
    }

    // Expressive Boss recoil, hit-flash scale pop & Enraged intimidation pulse!
    if (this.bossMesh) {
      const bBody = this.bossMesh.userData.bodyGroup;
      const bLArm = this.bossMesh.userData.leftArm;
      const bRArm = this.bossMesh.userData.rightArm;
      const windup = this.bossAttackTimer > atkInterval * 0.68 ? (this.bossAttackTimer - atkInterval * 0.68) / (atkInterval * 0.32) : 0;

      const enragePulse = this.bossEnraged ? 1.12 + Math.sin(this.time * 18) * 0.06 : 1.0;
      const flashSquash = this.bossFlashTimer > 0 ? 1.09 : 1.0;
      this.bossMesh.scale.setScalar(enragePulse * flashSquash);

      bBody.position.y = Math.max(0, this.bossPopY) + Math.abs(Math.cos(this.time * 6.5)) * 0.12;
      bBody.position.z = this.bossRecoilAnim * 0.55 - this.bossPunchAnim * 0.7 + windup * 0.35;
      bBody.rotation.z =
        this.bossRecoilAnim * (this.comboIndex === 0 ? 0.24 : this.comboIndex === 1 ? -0.24 : 0);
      bBody.rotation.x = -windup * 0.28 + this.bossPunchAnim * 0.35;

      const armSwing = -0.45 - windup * 1.2 + this.bossPunchAnim * 1.65;
      bLArm.rotation.x = armSwing;
      bRArm.rotation.x = armSwing;
    }
  }

  // ===== POST-BOSS PROGRESSIVE DESTRUCTIBLE BUILDINGS RAMPAGE! =====
  _stepBuildingRampage(dt) {
    if (this.reboundTimer > 0) {
      this.reboundTimer -= dt;
      this.playerZ -= 3.5 * dt * Math.max(0, this.reboundTimer);
      this.giantMesh.position.set(0, Math.abs(Math.sin(this.reboundTimer * 9)) * 0.4, this.playerZ);
      if (this.reboundTimer <= 0) {
        this._finishVictory();
      }
      return;
    }

    this.rampageTapBoost = Math.max(0, this.rampageTapBoost - dt * 1.15);
    const chargeSpeed = 15.5 + this.rampageTapBoost * 12.5;
    this.playerZ += chargeSpeed * dt;
    this.giantMesh.position.set(0, 0, this.playerZ);

    // Energetic stomping + punching animation down the avenue of 24 landmarks!
    const t = this.time * (14 + this.rampageTapBoost * 8);
    const { leftLeg, rightLeg, leftArm, rightArm, bodyGroup } = this.giantMesh.userData;
    leftLeg.rotation.x = Math.sin(t) * 0.72;
    rightLeg.rotation.x = -Math.sin(t) * 0.72;
    this.playerPunchAnim = Math.max(0, this.playerPunchAnim - dt * 4.2);
    leftArm.rotation.set(-0.9 - Math.sin(t) * 0.58 - this.playerPunchAnim * 0.85, 0, 0.12);
    rightArm.rotation.set(-0.9 + Math.sin(t) * 0.58 - this.playerPunchAnim * 0.85, 0, -0.12);
    bodyGroup.position.y = Math.abs(Math.cos(t)) * 0.22;
    bodyGroup.rotation.y = 0;

    // Check collision with each progressively taller landmark!
    for (const b of this.buildingLineup.buildings) {
      if (!b.destroyed && this.playerZ >= b.z - b.cfg.d * 0.55 - 1.2) {
        if (this.rampageEnergy >= b.cfg.hp || b.cfg.tier === 1) {
          this.rampageEnergy = Math.max(0, this.rampageEnergy - b.cfg.hp * 0.34);
          this._explodeBuilding(b);
          this._updateTroopBadge();
        } else {
          sound.playWallFail();
          this._addShake(0.55);
          this._spawnDustCloud(0, 1.5, b.z - b.cfg.d * 0.5, 10, 1.8, 0xcbb7a1);
          this.reboundTimer = 0.75;
          this.cb.onTutorial?.('hide');
          return;
        }
      }
    }

    // Destroyed all 24 landmarks up to the 1200 m Space Rocket!
    const lastB = this.buildingLineup.buildings[this.buildingLineup.buildings.length - 1];
    if (lastB && lastB.destroyed && this.playerZ >= lastB.z + 3.5) {
      this._finishVictory();
    }
  }

  _renderInstancedCrowd(swirlProgress = 0) {
    if (!this.crowdInst) return;
    const visCount = Math.min(this.troopCount, MAX_INSTANCES);
    const dummy = this._dummy;

    for (let i = 0; i < MAX_INSTANCES; i++) {
      if (i >= visCount) {
        dummy.scale.setScalar(0);
        dummy.updateMatrix();
        this.crowdInst.setMatrixAt(i, dummy.matrix);
        this.crowdEyeL.setMatrixAt(i, dummy.matrix);
        this.crowdEyeR.setMatrixAt(i, dummy.matrix);
        this.crowdPupilL.setMatrixAt(i, dummy.matrix);
        this.crowdPupilR.setMatrixAt(i, dummy.matrix);
        continue;
      }

      const off = this.troopOffsets[i];
      let x = this.playerX + off.ox * (1 - swirlProgress * 0.85);
      let z = this.playerZ + off.oz * (1 - swirlProgress * 0.85);
      let y = this.playerY + 0.4 + Math.abs(Math.sin(this.time * 12 + off.phase)) * 0.15;

      if (swirlProgress > 0) {
        const ang = swirlProgress * Math.PI * 3.5 + off.phase;
        const rad = (1 - swirlProgress) * 1.6;
        x = this.playerX + Math.cos(ang) * rad;
        z = this.playerZ + Math.sin(ang) * rad;
        y += swirlProgress * 2.2;
      }

      x = Math.max(-TRACK_HALF + 0.35, Math.min(TRACK_HALF - 0.35, x));

      dummy.position.set(x, y, z);
      dummy.rotation.set(0, 0, Math.sin(this.time * 12 + off.phase) * 0.09);
      dummy.scale.setScalar(1 - swirlProgress * 0.35);
      dummy.updateMatrix();
      this.crowdInst.setMatrixAt(i, dummy.matrix);

      dummy.rotation.set(0, 0, 0);
      dummy.scale.setScalar(1 - swirlProgress * 0.35);
      dummy.position.set(x - 0.088, y + 0.15, z - 0.22);
      dummy.updateMatrix();
      this.crowdEyeL.setMatrixAt(i, dummy.matrix);

      dummy.position.set(x + 0.088, y + 0.15, z - 0.22);
      dummy.updateMatrix();
      this.crowdEyeR.setMatrixAt(i, dummy.matrix);

      dummy.position.set(x - 0.088, y + 0.15, z - 0.275);
      dummy.updateMatrix();
      this.crowdPupilL.setMatrixAt(i, dummy.matrix);

      dummy.position.set(x + 0.088, y + 0.15, z - 0.275);
      dummy.updateMatrix();
      this.crowdPupilR.setMatrixAt(i, dummy.matrix);
    }

    this.crowdInst.instanceMatrix.needsUpdate = true;
    this.crowdEyeL.instanceMatrix.needsUpdate = true;
    this.crowdEyeR.instanceMatrix.needsUpdate = true;
    this.crowdPupilL.instanceMatrix.needsUpdate = true;
    this.crowdPupilR.instanceMatrix.needsUpdate = true;
  }

  _hideInstancedCrowd() {
    if (!this.crowdInst) return;
    const dummy = this._dummy;
    dummy.scale.setScalar(0);
    dummy.updateMatrix();
    for (let i = 0; i < MAX_INSTANCES; i++) {
      this.crowdInst.setMatrixAt(i, dummy.matrix);
      this.crowdEyeL.setMatrixAt(i, dummy.matrix);
      this.crowdEyeR.setMatrixAt(i, dummy.matrix);
      this.crowdPupilL.setMatrixAt(i, dummy.matrix);
      this.crowdPupilR.setMatrixAt(i, dummy.matrix);
    }
    this.crowdInst.instanceMatrix.needsUpdate = true;
    this.crowdEyeL.instanceMatrix.needsUpdate = true;
    this.crowdEyeR.instanceMatrix.needsUpdate = true;
    this.crowdPupilL.instanceMatrix.needsUpdate = true;
    this.crowdPupilR.instanceMatrix.needsUpdate = true;
  }

  _updateCamera(dt) {
    let targetCamX = this.playerX * 0.38;
    let targetCamY = this.isGiant ? 13.8 : 13.2;
    let targetCamZ = this.playerZ - (this.isGiant ? 13.8 : 12.2);
    let lookZ = this.playerZ + 5.8;
    let lookY = this.isGiant ? 1.8 : 0.6;
    let lookX = this.playerX * 0.2;

    if (this.mode === 'boss_fight' || (this.mode === 'transforming' && this.pendingGiantMode === 'boss_fight')) {
      // Exact screenshot framing inside the red double-outlined arena ring with red flags on right!
      targetCamX = 1.15;
      targetCamY = 12.8;
      targetCamZ = this.level.length - 12.5;
      lookZ = this.level.length + 1.15;
      lookY = 2.05;
      lookX = 0;
    } else if (this.mode === 'building_rampage') {
      // Dynamic 3/4 isometric city destruction angle showing upcoming taller buildings & flying floor chunks!
      targetCamX = 10.5;
      targetCamY = 16.5;
      targetCamZ = this.playerZ - 15.0;
      lookZ = this.playerZ + 7.5;
      lookY = 3.6;
      lookX = 0;
    } else if (this.mode === 'victory') {
      targetCamX = 1.4;
      targetCamY = 8.4;
      targetCamZ = this.playerZ - 13.8;
      lookZ = this.playerZ;
      lookY = 2.3;
      lookX = 0;
    } else if (this.mode === 'gameover') {
      targetCamX = this.playerX * 0.35;
      targetCamY = 11.4;
      targetCamZ = this.playerZ - 11.2;
      lookZ = this.playerZ + 4.2;
      lookY = 0.9;
    }

    this.camera.position.x += (targetCamX - this.camera.position.x) * Math.min(1, dt * 6.2);
    this.camera.position.y += (targetCamY - this.camera.position.y) * Math.min(1, dt * 6.2);
    this.camera.position.z += (targetCamZ - this.camera.position.z) * Math.min(1, dt * 6.5);

    if (this.shakeAmount > 0.01) {
      this.camera.position.x += (Math.random() - 0.5) * this.shakeAmount;
      this.camera.position.y += (Math.random() - 0.5) * this.shakeAmount;
      this.shakeAmount *= Math.pow(0.04, dt);
    } else {
      this.shakeAmount = 0;
    }

    this.camera.lookAt(lookX, lookY, lookZ);
  }
}
