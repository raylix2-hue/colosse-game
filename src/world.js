import * as THREE from 'three';
import { getModelClone } from './modelLibrary.js';

export const TRACK_WIDTH = 9.4;
export const TRACK_HALF = TRACK_WIDTH / 2;

// Crisp cream-beige brick mortar texture for destructible walls (exact match to crop_01, crop_05, crop_15)
function createBrickTexture() {
  const c = document.createElement('canvas');
  c.width = 256;
  c.height = 128;
  const ctx = c.getContext('2d');
  ctx.fillStyle = '#EFE6DC';
  ctx.fillRect(0, 0, 256, 128);

  ctx.strokeStyle = '#C6B8AA';
  ctx.lineWidth = 5;
  const rows = 4;
  const rh = 128 / rows;
  for (let r = 0; r < rows; r++) {
    const y = r * rh;
    ctx.beginPath();
    ctx.moveTo(0, y);
    ctx.lineTo(256, y);
    ctx.stroke();

    const offset = r % 2 === 0 ? 0 : 32;
    for (let x = offset; x < 256; x += 64) {
      ctx.beginPath();
      ctx.moveTo(x, y);
      ctx.lineTo(x, y + rh);
      ctx.stroke();
    }
  }

  ctx.fillStyle = 'rgba(255,255,255,0.28)';
  for (let r = 0; r < rows; r++) {
    ctx.fillRect(0, r * rh + 2, 256, 5);
  }

  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

// Soft low-poly apartment window grid texture (matching crop_10 buildings)
function createWindowTexture(baseHex = '#E9DDD1', winHex = '#C6B5A6') {
  const c = document.createElement('canvas');
  c.width = 128;
  c.height = 256;
  const ctx = c.getContext('2d');
  ctx.fillStyle = baseHex;
  ctx.fillRect(0, 0, 128, 256);

  ctx.fillStyle = winHex;
  const cols = 3;
  const rows = 6;
  const cw = 22;
  const ch = 22;
  const gapX = (128 - cols * cw) / (cols + 1);
  const gapY = (256 - rows * ch) / (rows + 1);

  for (let r = 0; r < rows; r++) {
    for (let col = 0; col < cols; col++) {
      const x = gapX + col * (cw + gapX);
      const y = gapY + r * (ch + gapY);
      ctx.beginPath();
      ctx.roundRect(x, y, cw, ch, 3);
      ctx.fill();
    }
  }

  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

// Double-outlined rounded-rectangle Boss Arena Zone texture (exact match to crop_08 yellow & crop_09 red!)
function createDoubleZoneTexture(strokeHex = '#F5B82E', fillRgba = 'rgba(255, 208, 92, 0.22)') {
  const c = document.createElement('canvas');
  c.width = 512;
  c.height = 256;
  const ctx = c.getContext('2d');
  ctx.clearRect(0, 0, 512, 256);

  // Soft translucent interior fill
  ctx.fillStyle = fillRgba;
  ctx.beginPath();
  ctx.roundRect(18, 18, 476, 220, 48);
  ctx.fill();

  // Outer thick rounded border
  ctx.strokeStyle = strokeHex;
  ctx.lineWidth = 14;
  ctx.beginPath();
  ctx.roundRect(18, 18, 476, 220, 48);
  ctx.stroke();

  // Inner concentric rounded border
  ctx.lineWidth = 9;
  ctx.beginPath();
  ctx.roundRect(42, 42, 428, 172, 34);
  ctx.stroke();

  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

// Crisp outlined floating number badge — depthWrite:false prevents ALL transparency occlusion bugs!
export function makeTextTexture(text, {
  bg = null,
  color = '#FFFFFF',
  stroke = '#162955',
  strokeWidth = 16,
  fontSize = 92,
  width = 256,
  height = 128,
  radius = 28
} = {}) {
  const canvas = document.createElement('canvas');
  canvas.width = width;
  canvas.height = height;
  const ctx = canvas.getContext('2d');

  if (bg) {
    ctx.fillStyle = bg;
    ctx.beginPath();
    ctx.roundRect(10, 10, width - 20, height - 20, radius);
    ctx.fill();
    ctx.lineWidth = 8;
    ctx.strokeStyle = stroke || '#162955';
    ctx.stroke();
  }

  ctx.font = `700 ${fontSize}px "Fredoka", "Nunito", system-ui, -apple-system, sans-serif`;
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';

  if (stroke) {
    ctx.lineWidth = strokeWidth;
    ctx.strokeStyle = stroke;
    ctx.lineJoin = 'round';
    ctx.lineCap = 'round';
    ctx.strokeText(text, width / 2, height / 2 + 2);
  }
  ctx.fillStyle = color;
  ctx.fillText(text, width / 2, height / 2 + 2);

  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.needsUpdate = true;
  return tex;
}

export function makeSpriteLabel(text, opts = {}) {
  const tex = makeTextTexture(text, opts);
  const mat = new THREE.SpriteMaterial({
    map: tex,
    transparent: true,
    depthTest: opts.alwaysOnTop ? false : true,
    depthWrite: false
  });
  const sprite = new THREE.Sprite(mat);
  sprite.scale.set(opts.scaleX || 2.5, opts.scaleY || 1.25, 1);
  sprite.renderOrder = opts.alwaysOnTop ? 35 : 18;
  sprite.frustumCulled = false;
  return sprite;
}

// Draw the signature Blue-Lidded Glossy Cartoon Eyes matching crop_01..crop_15!
function drawEyeCanvas(mood = 'normal') {
  const c = document.createElement('canvas');
  c.width = 264;
  c.height = 148;
  const ctx = c.getContext('2d');
  ctx.clearRect(0, 0, 264, 148);

  const drawSingleEye = (cx, cy, side) => {
    ctx.save();
    if (mood === 'happy') {
      // Closed bright-blue circular eye with joyful curved dark-navy smiling arc (◠ ◠) — crop_07, crop_11, crop_12!
      ctx.fillStyle = '#2B95FF';
      ctx.strokeStyle = '#162955';
      ctx.lineWidth = 10;
      ctx.beginPath();
      ctx.arc(cx, cy + 2, 49, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();

      ctx.strokeStyle = '#162955';
      ctx.lineWidth = 12;
      ctx.lineCap = 'round';
      ctx.beginPath();
      ctx.arc(cx, cy + 16, 25, Math.PI * 1.13, Math.PI * 1.87, false);
      ctx.stroke();
      ctx.restore();
      return;
    }

    // Thick dark-navy border + pure white sclera
    ctx.fillStyle = '#FFFFFF';
    ctx.strokeStyle = '#162955';
    ctx.lineWidth = 11;
    ctx.beginPath();
    ctx.ellipse(cx, cy, 48, 50, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();

    ctx.save();
    ctx.beginPath();
    ctx.ellipse(cx, cy, 43, 45, 0, 0, Math.PI * 2);
    ctx.clip();

    // Soft cool blue bottom shading crescent inside sclera (seen in crop_03, crop_05, crop_15)
    ctx.fillStyle = '#D5E4FA';
    ctx.beginPath();
    ctx.ellipse(cx, cy + 36, 46, 20, 0, 0, Math.PI * 2);
    ctx.fill();

    // Big glossy dark-navy pupil
    const px = mood === 'normal' ? side * -3 : mood === 'angry' ? side * -6 : 0;
    const py = mood === 'normal' ? -3 : mood === 'angry' ? 3 : 6;
    const pr = 23;
    ctx.fillStyle = '#162955';
    ctx.beginPath();
    ctx.arc(cx + px, cy + py, pr, 0, Math.PI * 2);
    ctx.fill();

    // Crisp specular highlights
    ctx.fillStyle = '#FFFFFF';
    ctx.beginPath();
    ctx.arc(cx + px + 7, cy + py - 8, 8.5, 0, Math.PI * 2);
    ctx.fill();
    ctx.beginPath();
    ctx.arc(cx + px - 6, cy + py + 7, 3.8, 0, Math.PI * 2);
    ctx.fill();

    // Signature sky-blue eyelids from crop_03 (normal), crop_05 (angry), crop_15 (sad)!
    if (mood === 'normal') {
      ctx.fillStyle = '#3399FF';
      ctx.strokeStyle = '#162955';
      ctx.lineWidth = 6;
      ctx.beginPath();
      ctx.rect(cx - 54, cy - 58, 108, 25);
      ctx.fill();
      ctx.stroke();
    } else if (mood === 'angry') {
      ctx.fillStyle = '#3399FF';
      ctx.strokeStyle = '#162955';
      ctx.lineWidth = 7;
      ctx.beginPath();
      if (side < 0) {
        ctx.moveTo(cx - 56, cy - 42);
        ctx.lineTo(cx + 56, cy - 12);
        ctx.lineTo(cx + 56, cy - 62);
        ctx.lineTo(cx - 56, cy - 62);
      } else {
        ctx.moveTo(cx - 56, cy - 12);
        ctx.lineTo(cx + 56, cy - 42);
        ctx.lineTo(cx + 56, cy - 62);
        ctx.lineTo(cx - 56, cy - 62);
      }
      ctx.closePath();
      ctx.fill();
      ctx.stroke();
    } else if (mood === 'sad') {
      ctx.fillStyle = '#3399FF';
      ctx.strokeStyle = '#162955';
      ctx.lineWidth = 6;
      ctx.beginPath();
      ctx.rect(cx - 54, cy - 56, 108, 22);
      ctx.fill();
      ctx.stroke();
    }

    ctx.restore();

    // Re-stroke outer navy ring cleanly over clipped eyelid edges
    ctx.strokeStyle = '#162955';
    ctx.lineWidth = 10;
    ctx.beginPath();
    ctx.ellipse(cx, cy, 48, 50, 0, 0, Math.PI * 2);
    ctx.stroke();
    ctx.restore();
  };

  // Touching twin cartoon eyes (cx=84 and cx=180, radius 48 -> touching right at x=132!)
  drawSingleEye(84, 74, -1);
  drawSingleEye(180, 74, 1);

  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.needsUpdate = true;
  return tex;
}

export function createGiantEyesRig(scale = 1) {
  const textures = {
    normal: drawEyeCanvas('normal'),
    angry: drawEyeCanvas('angry'),
    happy: drawEyeCanvas('happy'),
    sad: drawEyeCanvas('sad')
  };
  const mat = new THREE.SpriteMaterial({
    map: textures.normal,
    transparent: true,
    depthTest: false,
    depthWrite: false
  });
  const sprite = new THREE.Sprite(mat);
  sprite.scale.set(2.45 * scale, 1.38 * scale, 1);
  sprite.renderOrder = 28;
  sprite.frustumCulled = false;

  sprite.userData = {
    textures,
    mood: 'normal',
    setMood(nextMood) {
      if (this.mood === nextMood || !this.textures[nextMood]) return;
      this.mood = nextMood;
      mat.map = this.textures[nextMood];
      mat.needsUpdate = true;
    }
  };
  return sprite;
}

// Cohesive Bumpy Multi-Eyed Giant Monster (Blue Colosse & Red Santa-Hat Boss)
// Combines a solid sculpted inner monster core (ZERO gaps!) with 54 packed mini eye-bodies!
function buildCohesiveMonster({
  bodyColor,
  darkColor,
  armsScale = 1,
  isBoss = false,
  hasHelmet = false,
  hasSneakers = false
}) {
  const root = new THREE.Group();
  const bodyGroup = new THREE.Group();
  root.add(bodyGroup);

  const bodyMat = new THREE.MeshStandardMaterial({
    color: new THREE.Color(bodyColor),
    roughness: 0.38,
    metalness: 0.04
  });
  const coreMat = new THREE.MeshStandardMaterial({
    color: new THREE.Color(darkColor || bodyColor),
    roughness: 0.48,
    metalness: 0.04
  });
  const eyeWhiteMat = new THREE.MeshBasicMaterial({ color: 0xffffff });
  const eyePupilMat = new THREE.MeshBasicMaterial({ color: 0x162955 });

  const beanGeo = new THREE.CapsuleGeometry(0.27, 0.34, 6, 10);
  const eyeWGeo = new THREE.SphereGeometry(0.088, 7, 7);
  const eyePGeo = new THREE.SphereGeometry(0.05, 6, 6);

  const addCluster = (parent, positions) => {
    const count = positions.length;
    const instBody = new THREE.InstancedMesh(beanGeo, bodyMat, count);
    instBody.castShadow = true;
    instBody.receiveShadow = true;
    instBody.frustumCulled = false;

    const instEyeL = new THREE.InstancedMesh(eyeWGeo, eyeWhiteMat, count);
    const instEyeR = new THREE.InstancedMesh(eyeWGeo, eyeWhiteMat, count);
    const instPupL = new THREE.InstancedMesh(eyePGeo, eyePupilMat, count);
    const instPupR = new THREE.InstancedMesh(eyePGeo, eyePupilMat, count);
    instEyeL.frustumCulled = false;
    instEyeR.frustumCulled = false;
    instPupL.frustumCulled = false;
    instPupR.frustumCulled = false;

    const dummy = new THREE.Object3D();
    positions.forEach((p, idx) => {
      const s = p.s || 1;
      dummy.position.set(p.x, p.y, p.z);
      dummy.rotation.set(p.rx || 0, p.ry || 0, p.rz || 0);
      dummy.scale.setScalar(s);
      dummy.updateMatrix();
      instBody.setMatrixAt(idx, dummy.matrix);

      if (p.showEyes === false) {
        dummy.scale.setScalar(0);
        dummy.updateMatrix();
        instEyeL.setMatrixAt(idx, dummy.matrix);
        instEyeR.setMatrixAt(idx, dummy.matrix);
        instPupL.setMatrixAt(idx, dummy.matrix);
        instPupR.setMatrixAt(idx, dummy.matrix);
        return;
      }

      const fz = p.fz !== undefined ? p.fz : -1;
      dummy.rotation.set(0, 0, 0);
      dummy.scale.setScalar(s);
      dummy.position.set(p.x - 0.088 * s, p.y + 0.07 * s, p.z + fz * 0.24 * s);
      dummy.updateMatrix();
      instEyeL.setMatrixAt(idx, dummy.matrix);

      dummy.position.set(p.x + 0.088 * s, p.y + 0.07 * s, p.z + fz * 0.24 * s);
      dummy.updateMatrix();
      instEyeR.setMatrixAt(idx, dummy.matrix);

      dummy.position.set(p.x - 0.088 * s, p.y + 0.07 * s, p.z + fz * 0.3 * s);
      dummy.updateMatrix();
      instPupL.setMatrixAt(idx, dummy.matrix);

      dummy.position.set(p.x + 0.088 * s, p.y + 0.07 * s, p.z + fz * 0.3 * s);
      dummy.updateMatrix();
      instPupR.setMatrixAt(idx, dummy.matrix);
    });

    parent.add(instBody, instEyeL, instEyeR, instPupL, instPupR);
  };

  const sc = isBoss ? 1.15 : 1.0;

  // Solid sculpted inner torso core so there are ZERO gaps between bumps!
  const torsoCore = new THREE.Mesh(new THREE.CapsuleGeometry(0.76 * sc, 0.95 * sc, 8, 14), coreMat);
  torsoCore.position.set(0, 2.08 * sc, 0);
  torsoCore.scale.set(1.18, 1.0, 0.82);
  torsoCore.castShadow = true;
  torsoCore.receiveShadow = true;
  bodyGroup.add(torsoCore);

  // Packed outer bumpy mini-soldiers across torso (front + back!)
  const torsoPos = [];
  const rings = [
    { y: 1.48, rx: 0.62, rz: 0.44, n: 7, s: 1.0 },
    { y: 1.98, rx: 0.78, rz: 0.54, n: 8, s: 1.08 },
    { y: 2.52, rx: 0.88, rz: 0.58, n: 9, s: 1.14 },
    { y: 2.95, rx: 0.58, rz: 0.44, n: 6, s: 1.05 }
  ];
  rings.forEach((r, ri) => {
    for (let i = 0; i < r.n; i++) {
      const a = (i / r.n) * Math.PI * 2 + ri * 0.45;
      const sinA = Math.sin(a);
      torsoPos.push({
        x: Math.cos(a) * r.rx * sc,
        y: r.y * sc,
        z: sinA * r.rz * sc,
        s: r.s * sc,
        fz: sinA >= 0 ? 1 : -1,
        rz: Math.cos(a) * -0.18,
        showEyes: (i + ri) % 2 === 0
      });
    }
  });
  addCluster(bodyGroup, torsoPos);

  // Sturdy sculpted legs + mini-soldier bumps
  const makeLeg = (side) => {
    const pivot = new THREE.Group();
    pivot.position.set(side * 0.52 * sc, 1.32 * sc, 0);

    const legCore = new THREE.Mesh(new THREE.CapsuleGeometry(0.36 * sc, 0.75 * sc, 6, 10), bodyMat);
    legCore.position.set(0, -0.56 * sc, 0);
    legCore.castShadow = true;
    pivot.add(legCore);

    const legPos = [
      { x: side * 0.08 * sc, y: -0.28 * sc, z: -0.14 * sc, s: 0.96 * sc, fz: -1, showEyes: true },
      { x: -side * 0.05 * sc, y: -0.66 * sc, z: 0.14 * sc, s: 0.95 * sc, fz: 1, showEyes: true },
      { x: 0, y: -0.96 * sc, z: -0.15 * sc, s: 0.96 * sc, fz: -1, showEyes: true }
    ];
    addCluster(pivot, legPos);

    if (hasSneakers && !isBoss) {
      const shoe = new THREE.Group();
      shoe.position.set(0, -1.16, 0.06);
      const sole = new THREE.Mesh(
        new THREE.BoxGeometry(0.72, 0.22, 1.08),
        new THREE.MeshStandardMaterial({ color: 0xffffff, roughness: 0.3 })
      );
      const upper = new THREE.Mesh(
        new THREE.BoxGeometry(0.66, 0.32, 0.88),
        new THREE.MeshStandardMaterial({ color: 0xffc828, roughness: 0.25 })
      );
      upper.position.set(0, 0.22, -0.04);
      shoe.add(sole, upper);
      pivot.add(shoe);
    }
    return pivot;
  };

  const leftLeg = makeLeg(-1);
  const rightLeg = makeLeg(1);
  bodyGroup.add(leftLeg, rightLeg);

  // Thick Gorilla Arms (matching crop_01, crop_05, crop_08, crop_09!)
  const makeArm = (side) => {
    const pivot = new THREE.Group();
    pivot.position.set(side * 1.02 * sc, 2.68 * sc, 0);
    const len = (isBoss ? 1.28 : armsScale) * sc;

    // Solid cohesive upper + forearm core angled slightly outward like crop_01 & crop_05!
    const armCore = new THREE.Mesh(new THREE.CapsuleGeometry(0.38 * sc, 1.05 * len, 6, 10), bodyMat);
    armCore.position.set(side * 0.36 * sc, -0.68 * len, 0);
    armCore.rotation.z = side * 0.26;
    armCore.castShadow = true;
    pivot.add(armCore);

    // Big chunky monster fist at the end
    const fistCore = new THREE.Mesh(new THREE.SphereGeometry(0.46 * sc, 10, 10), bodyMat);
    fistCore.position.set(side * 0.56 * sc, -1.32 * len, 0.06);
    fistCore.castShadow = true;
    pivot.add(fistCore);

    const armPos = [
      { x: side * 0.2 * sc, y: -0.22 * len, z: -0.14, s: 0.96 * sc, fz: -1, showEyes: true },
      { x: side * 0.38 * sc, y: -0.66 * len, z: 0.14, s: 0.96 * sc, fz: 1, showEyes: true },
      { x: side * 0.5 * sc, y: -1.04 * len, z: -0.15, s: 1.0 * sc, fz: -1, showEyes: true },
      { x: side * 0.58 * sc, y: -1.32 * len, z: 0.16, s: 1.02 * sc, fz: 1, showEyes: true }
    ];
    addCluster(pivot, armPos);
    return pivot;
  };

  const leftArm = makeArm(-1);
  const rightArm = makeArm(1);
  bodyGroup.add(leftArm, rightArm);

  if (hasHelmet && !isBoss) {
    const helmet = new THREE.Group();
    helmet.position.set(0, 3.85, 0);
    const dome = new THREE.Mesh(
      new THREE.SphereGeometry(0.76, 16, 12, 0, Math.PI * 2, 0, Math.PI * 0.58),
      new THREE.MeshStandardMaterial({ color: 0xffc828, roughness: 0.24 })
    );
    dome.castShadow = true;
    const brim = new THREE.Mesh(
      new THREE.CylinderGeometry(0.92, 0.96, 0.14, 18),
      new THREE.MeshStandardMaterial({ color: 0xffb300, roughness: 0.3 })
    );
    brim.position.y = 0.04;
    helmet.add(dome, brim);
    bodyGroup.add(helmet);
  }

  let hat = null;
  if (isBoss) {
    hat = createChristmasHat(1.18);
    hat.position.set(0, 3.45 * sc, 0.05);
    bodyGroup.add(hat);
  }

  root.userData = { bodyGroup, leftLeg, rightLeg, leftArm, rightArm, hat };
  return root;
}

export function createColosseGiant(skin, bonuses = {}) {
  const armsLevel = bonuses.grandsBras || 0;
  const hasHelmet = (bonuses.casque || 0) > 0;
  const hasSneakers = (bonuses.baskets || 0) > 0;
  const armsScale = 1 + armsLevel * 0.18;

  const giant = buildCohesiveMonster({
    bodyColor: skin.primary,
    darkColor: skin.secondary || '#125BD1',
    armsScale,
    isBoss: false,
    hasHelmet,
    hasSneakers
  });

  // Big expressive eyes nestled right onto the shoulders/head of the Colosse (crop_01, crop_05, crop_11!)
  const eyes = createGiantEyesRig(0.96);
  eyes.position.set(0, 3.38, 0);
  giant.add(eyes);
  giant.userData.eyes = eyes;
  return giant;
}

export function createChristmasHat(scale = 1) {
  const hat = new THREE.Group();
  const brimMat = new THREE.MeshStandardMaterial({ color: 0xffffff, roughness: 0.72 });
  const redMat = new THREE.MeshStandardMaterial({ color: 0xf03d33, roughness: 0.4 });

  const brim = new THREE.Mesh(new THREE.TorusGeometry(0.62 * scale, 0.2 * scale, 10, 20), brimMat);
  brim.rotation.x = Math.PI / 2;
  brim.castShadow = true;
  hat.add(brim);

  const cone = new THREE.Mesh(new THREE.ConeGeometry(0.6 * scale, 1.28 * scale, 16), redMat);
  cone.position.set(0.12 * scale, 0.62 * scale, -0.04 * scale);
  cone.rotation.z = -0.24;
  cone.castShadow = true;
  hat.add(cone);

  const pom = new THREE.Mesh(new THREE.SphereGeometry(0.24 * scale, 12, 10), brimMat);
  pom.position.set(0.3 * scale, 1.24 * scale, -0.06 * scale);
  pom.castShadow = true;
  hat.add(pom);

  hat.userData.pom = pom;
  return hat;
}

export function createFinalBoss(bossHp) {
  const boss = buildCohesiveMonster({
    bodyColor: '#F03D33',
    darkColor: '#C82219',
    armsScale: 1.28,
    isBoss: true
  });

  // Forward-leaning gorilla knuckle stance as seen in crop_08!
  boss.userData.leftArm.rotation.x = -0.35;
  boss.userData.rightArm.rotation.x = -0.35;

  const label = makeSpriteLabel(`${bossHp}`, {
    color: '#FF6B63',
    stroke: '#162955',
    strokeWidth: 18,
    fontSize: 94,
    width: 220,
    height: 120,
    scaleX: 2.25,
    scaleY: 1.22
  });
  label.position.set(0, 5.4, 0);
  boss.add(label);

  boss.userData.label = label;
  return boss;
}

// Cream-beige Brick Destructible Wall topped with bright CORAL-RED cap (#F2543D) — crop_01, crop_05
const sharedBrickTex = createBrickTexture();

export function createDestructibleWall(zPos, hp) {
  const group = new THREE.Group();
  group.position.set(0, 0, zPos);

  const cols = 6;
  const rows = 3;
  const blockW = TRACK_WIDTH / cols;
  const blockH = 0.96;
  const blockD = 1.12;

  const brickMat = new THREE.MeshStandardMaterial({
    map: sharedBrickTex,
    color: 0xf5ece2,
    roughness: 0.8
  });
  const capMat = new THREE.MeshStandardMaterial({
    color: 0xf2543d,
    roughness: 0.42
  });

  const blocks = [];
  const blockGeo = new THREE.BoxGeometry(blockW - 0.03, blockH - 0.03, blockD);
  for (let r = 0; r < rows; r++) {
    for (let c = 0; c < cols; c++) {
      const m = new THREE.Mesh(blockGeo, brickMat);
      m.position.set(-TRACK_HALF + blockW * (c + 0.5), blockH * (r + 0.5), 0);
      m.castShadow = true;
      m.receiveShadow = true;
      group.add(m);
      blocks.push(m);
    }
  }

  const capGeo = new THREE.BoxGeometry(blockW - 0.02, 0.38, blockD + 0.18);
  for (let c = 0; c < cols; c++) {
    const cap = new THREE.Mesh(capGeo, capMat);
    cap.position.set(-TRACK_HALF + blockW * (c + 0.5), rows * blockH + 0.18, 0);
    cap.castShadow = true;
    group.add(cap);
    blocks.push(cap);
  }

  // Zebra crosswalk right in front of the wall (exact match to crop_01 & crop_05!)
  const zebraMat = new THREE.MeshStandardMaterial({ color: 0xc8beb2, roughness: 0.95 });
  const zebraGeo = new THREE.BoxGeometry(0.68, 0.03, 1.85);
  for (let i = -2.5; i <= 2.5; i += 1) {
    const bar = new THREE.Mesh(zebraGeo, zebraMat);
    bar.position.set(i * 1.42, 0.016, -4.6);
    bar.receiveShadow = true;
    group.add(bar);
  }

  const badge = makeSpriteLabel(`${hp}`, {
    color: '#FFFFFF',
    stroke: '#162955',
    strokeWidth: 17,
    fontSize: 94,
    width: 220,
    height: 120,
    scaleX: 2.25,
    scaleY: 1.2
  });
  badge.position.set(0, rows * blockH + 1.35, -0.4);
  group.add(badge);

  return { group, blocks, badge, hp, broken: false, z: zPos };
}

// Multiplier Gates — depthWrite:false guarantees transparent panes NEVER hide crowds or sprites!
export function createGatePair(zPos, leftCfg, rightCfg) {
  const group = new THREE.Group();
  group.position.set(0, 0, zPos);

  const buildSingle = (cfg, side) => {
    const isGood = cfg.op === '+' || cfg.op === 'x';
    const g = new THREE.Group();
    const xPos = side * (TRACK_HALF * 0.5);
    g.position.set(xPos, 0, 0);

    const w = TRACK_HALF - 0.35;
    const h = 2.95;

    const paneMat = new THREE.MeshBasicMaterial({
      color: isGood ? 0x2b8eff : 0xf03d33,
      transparent: true,
      opacity: 0.28,
      depthWrite: false,
      side: THREE.DoubleSide
    });
    const pane = new THREE.Mesh(new THREE.PlaneGeometry(w, h), paneMat);
    pane.position.y = h / 2;
    pane.renderOrder = 4;
    g.add(pane);

    const frameMat = new THREE.MeshStandardMaterial({
      color: isGood ? 0x162955 : 0xb91c1c,
      roughness: 0.35
    });
    const postGeo = new THREE.BoxGeometry(0.22, h + 0.16, 0.26);
    const p1 = new THREE.Mesh(postGeo, frameMat);
    p1.position.set(-w / 2, h / 2, 0);
    p1.castShadow = true;
    const p2 = new THREE.Mesh(postGeo, frameMat);
    p2.position.set(w / 2, h / 2, 0);
    p2.castShadow = true;
    const topBar = new THREE.Mesh(new THREE.BoxGeometry(w + 0.24, 0.24, 0.3), frameMat);
    topBar.position.set(0, h + 0.06, 0);
    topBar.castShadow = true;
    g.add(p1, p2, topBar);

    const text = `${cfg.op === 'x' ? '×' : cfg.op === '/' ? '÷' : cfg.op}${cfg.val}`;
    const sprite = makeSpriteLabel(text, {
      color: '#FFFFFF',
      stroke: isGood ? '#162955' : '#991B1B',
      strokeWidth: 16,
      fontSize: 92,
      scaleX: 2.5,
      scaleY: 1.25
    });
    sprite.position.set(0, h * 0.54, -0.2);
    g.add(sprite);

    return { group: g, cfg, isGood };
  };

  const left = buildSingle(leftCfg, -1);
  const right = buildSingle(rightCfg, 1);
  group.add(left.group, right.group);
  return { group, left, right, z: zPos, triggered: false };
}

// Troop Bridge Pit ("+40")
export function createTroopPit(zPos, cost = 10, reward = 40) {
  const group = new THREE.Group();
  group.position.set(0, 0, zPos);

  const pitLen = 5.8;
  const abyss = new THREE.Mesh(
    new THREE.BoxGeometry(TRACK_WIDTH - 0.35, 0.14, pitLen),
    new THREE.MeshStandardMaterial({ color: 0x26344d, roughness: 0.92 })
  );
  abyss.position.y = 0.02;
  group.add(abyss);

  const rimMat = new THREE.MeshStandardMaterial({ color: 0xf2543d, roughness: 0.42 });
  [-pitLen / 2, pitLen / 2].forEach((dz) => {
    const bar = new THREE.Mesh(new THREE.BoxGeometry(TRACK_WIDTH, 0.2, 0.36), rimMat);
    bar.position.set(0, 0.06, dz);
    group.add(bar);
  });

  const bridge = new THREE.Mesh(
    new THREE.BoxGeometry(TRACK_WIDTH - 0.4, 0.22, pitLen),
    new THREE.MeshStandardMaterial({ color: 0x1c7eff, roughness: 0.35 })
  );
  bridge.position.y = 0.06;
  bridge.visible = false;
  group.add(bridge);

  const badge = makeSpriteLabel(`+${reward}`, {
    bg: '#162955',
    color: '#FFC828',
    stroke: '#162955',
    strokeWidth: 4,
    fontSize: 64,
    width: 240,
    height: 100,
    scaleX: 2.6,
    scaleY: 1.08
  });
  badge.position.set(0, 2.0, 0);
  group.add(badge);

  return { group, bridge, badge, z: zPos, cost, reward, filled: false };
}

// Sky-Blue River Obstacle — depthWrite:false prevents water transparency bugs!
export function createRiver(zPos, minTroops = 16) {
  const group = new THREE.Group();
  group.position.set(0, 0, zPos);

  const riverLen = 8.4;
  const water = new THREE.Mesh(
    new THREE.BoxGeometry(TRACK_WIDTH + 34, 0.18, riverLen),
    new THREE.MeshStandardMaterial({
      color: 0x5ab5ff,
      roughness: 0.18,
      transparent: true,
      opacity: 0.84,
      depthWrite: false
    })
  );
  water.position.y = 0.03;
  water.renderOrder = 2;
  group.add(water);

  const foamMat = new THREE.MeshBasicMaterial({
    color: 0xffffff,
    transparent: true,
    opacity: 0.72,
    depthWrite: false
  });
  [-riverLen / 2 + 0.28, riverLen / 2 - 0.28].forEach((dz) => {
    const foam = new THREE.Mesh(new THREE.BoxGeometry(TRACK_WIDTH + 34, 0.2, 0.32), foamMat);
    foam.position.set(0, 0.04, dz);
    foam.renderOrder = 3;
    group.add(foam);
  });

  const badge = makeSpriteLabel(`${minTroops}+`, {
    bg: '#1C7EFF',
    color: '#FFFFFF',
    stroke: '#162955',
    strokeWidth: 10,
    fontSize: 64,
    width: 220,
    height: 100,
    scaleX: 2.3,
    scaleY: 1.05
  });
  badge.position.set(0, 2.1, -riverLen / 2 - 0.4);
  group.add(badge);

  return { group, water, badge, z: zPos, length: riverLen, minTroops, crossed: false };
}

// Circular White Boss Plaza with double-outlined golden & red rounded zones (crop_08 & crop_09!)
const yellowZoneTex = createDoubleZoneTexture('#F5B82E', 'rgba(255, 208, 92, 0.20)');
const redZoneTex = createDoubleZoneTexture('#EB3B30', 'rgba(240, 61, 51, 0.18)');

export function createBossArena(centerZ) {
  const group = new THREE.Group();
  group.position.set(0, 0, centerZ);

  const plaza = new THREE.Mesh(
    new THREE.CylinderGeometry(11.8, 11.8, 0.9, 48),
    new THREE.MeshStandardMaterial({ color: 0xf9f7f3, roughness: 0.88 })
  );
  plaza.position.y = -0.45;
  plaza.receiveShadow = true;
  group.add(plaza);

  const lineMat = new THREE.MeshBasicMaterial({ color: 0xc9c0b7, depthWrite: false });
  [4.1, 7.4, 10.8].forEach((radius) => {
    const ring = new THREE.Mesh(new THREE.RingGeometry(radius - 0.13, radius + 0.13, 48), lineMat);
    ring.rotation.x = -Math.PI / 2;
    ring.position.y = 0.02;
    group.add(ring);
  });

  for (let i = 0; i < 8; i++) {
    const spoke = new THREE.Mesh(new THREE.PlaneGeometry(0.2, 21.6), lineMat);
    spoke.rotation.x = -Math.PI / 2;
    spoke.rotation.z = (i * Math.PI) / 4;
    spoke.position.y = 0.018;
    group.add(spoke);
  }

  // Yellow double-outlined charge zone (crop_08)
  const chargeZone = new THREE.Mesh(
    new THREE.PlaneGeometry(7.2, 3.1),
    new THREE.MeshBasicMaterial({
      map: yellowZoneTex,
      transparent: true,
      depthWrite: false
    })
  );
  chargeZone.rotation.x = -Math.PI / 2;
  chargeZone.position.set(0, 0.04, -3.8);
  chargeZone.renderOrder = 5;
  group.add(chargeZone);

  // Red double-outlined slam zone spanning player & boss (crop_09!)
  const fightZone = new THREE.Mesh(
    new THREE.PlaneGeometry(4.4, 7.8),
    new THREE.MeshBasicMaterial({
      map: redZoneTex,
      transparent: true,
      depthWrite: false
    })
  );
  fightZone.rotation.x = -Math.PI / 2;
  fightZone.position.set(0, 0.045, -0.6);
  fightZone.renderOrder = 5;
  fightZone.visible = false;
  group.add(fightZone);

  return { group, chargeZone, fightZone };
}

// Red-Flag Victory Boulevard with striped barrier rails & stepped city blocks (exact match to crop_10!)
export function createVictoryBoulevard(startZ) {
  const group = new THREE.Group();
  const poleMat = new THREE.MeshStandardMaterial({ color: 0xf4f6fa, roughness: 0.45 });
  const flagMat = new THREE.MeshStandardMaterial({ color: 0xf03d33, roughness: 0.45, side: THREE.DoubleSide });
  const railRedMat = new THREE.MeshStandardMaterial({ color: 0xf03d33, roughness: 0.5 });

  const flags = [];
  for (let i = 0; i < 16; i++) {
    const z = startZ + 11 + i * 5.2;
    [-1, 1].forEach((side) => {
      const x = side * (TRACK_HALF + 0.55);
      const f = new THREE.Group();
      f.position.set(x, 0, z);

      const pole = new THREE.Mesh(new THREE.CylinderGeometry(0.08, 0.1, 3.7, 8), poleMat);
      pole.position.y = 1.85;
      pole.castShadow = true;

      const finial = new THREE.Mesh(new THREE.BoxGeometry(0.24, 0.24, 0.24), railRedMat);
      finial.position.y = 3.72;

      const cloth = new THREE.Mesh(new THREE.PlaneGeometry(1.45, 1.05), flagMat);
      cloth.position.set(side * 0.75, 2.95, 0);
      cloth.castShadow = true;

      // Red-and-white barrier rail connecting flagpoles along the sidewalk (crop_10!)
      const rail = new THREE.Mesh(new THREE.BoxGeometry(0.14, 0.14, 5.2), i % 2 === 0 ? railRedMat : poleMat);
      rail.position.set(0, 0.55, 2.6);

      f.add(pole, finial, cloth, rail);
      group.add(f);
      flags.push({ cloth, phase: i * 0.9 + side });
    });
  }
  return { group, flags };
}

// Helper: crisp low-poly wooden park bench facing the road
function createStreetBench(side) {
  const g = new THREE.Group();
  const wood = new THREE.MeshStandardMaterial({ color: 0xb8743b, roughness: 0.78 });
  const iron = new THREE.MeshStandardMaterial({ color: 0x334155, roughness: 0.48, metalness: 0.4 });
  const seat = new THREE.Mesh(new THREE.BoxGeometry(0.62, 0.1, 1.7), wood);
  seat.position.set(0, 0.46, 0);
  seat.castShadow = true;
  const back = new THREE.Mesh(new THREE.BoxGeometry(0.1, 0.52, 1.7), wood);
  back.position.set(side * 0.27, 0.76, 0);
  back.castShadow = true;
  [-0.68, 0.68].forEach((lz) => {
    const leg = new THREE.Mesh(new THREE.BoxGeometry(0.56, 0.44, 0.1), iron);
    leg.position.set(0, 0.22, lz);
    leg.castShadow = true;
    g.add(leg);
  });
  g.add(seat, back);
  return g;
}

// Helper: modern glass bus stop shelter facing the road
function createBusStop(side) {
  const g = new THREE.Group();
  const metal = new THREE.MeshStandardMaterial({ color: 0x334155, roughness: 0.45, metalness: 0.35 });
  const roofMat = new THREE.MeshStandardMaterial({ color: 0x1c7eff, roughness: 0.4 });
  const glass = new THREE.MeshStandardMaterial({
    color: 0xbde0ff,
    transparent: true,
    opacity: 0.42,
    depthWrite: false,
    roughness: 0.15
  });
  const signMat = new THREE.MeshStandardMaterial({ color: 0xffc828, roughness: 0.35 });

  // Back glass panel
  const back = new THREE.Mesh(new THREE.BoxGeometry(0.08, 2.0, 2.8), glass);
  back.position.set(side * 0.45, 1.15, 0);
  g.add(back);

  // Two metal posts + roof canopy
  [-1.3, 1.3].forEach((pz) => {
    const post = new THREE.Mesh(new THREE.BoxGeometry(0.1, 2.25, 0.1), metal);
    post.position.set(side * 0.45, 1.12, pz);
    post.castShadow = true;
    g.add(post);
  });
  const roof = new THREE.Mesh(new THREE.BoxGeometry(1.3, 0.16, 3.15), roofMat);
  roof.position.set(0, 2.28, 0);
  roof.castShadow = true;
  g.add(roof);

  // Small bench inside shelter
  const bench = new THREE.Mesh(
    new THREE.BoxGeometry(0.42, 0.1, 1.8),
    new THREE.MeshStandardMaterial({ color: 0xd99b52, roughness: 0.75 })
  );
  bench.position.set(side * 0.12, 0.46, 0);
  bench.castShadow = true;
  g.add(bench);

  // Yellow bus-stop pole sign next to shelter
  const pole = new THREE.Mesh(new THREE.CylinderGeometry(0.06, 0.06, 2.4, 8), metal);
  pole.position.set(-side * 0.25, 1.2, 1.75);
  pole.castShadow = true;
  const sign = new THREE.Mesh(new THREE.BoxGeometry(0.1, 0.48, 0.42), signMat);
  sign.position.set(-side * 0.25, 2.35, 1.75);
  sign.castShadow = true;
  g.add(pole, sign);
  return g;
}

// Helper: wooden flower planter with colorful blooms
function createFlowerPlanter(accentHex) {
  const g = new THREE.Group();
  const box = new THREE.Mesh(
    new THREE.BoxGeometry(0.75, 0.42, 1.15),
    new THREE.MeshStandardMaterial({ color: 0xa1623b, roughness: 0.85 })
  );
  box.position.y = 0.21;
  box.castShadow = true;
  const bush = new THREE.Mesh(
    new THREE.DodecahedronGeometry(0.42, 0),
    new THREE.MeshStandardMaterial({ color: 0x38a169, roughness: 0.8 })
  );
  bush.scale.set(0.85, 0.65, 1.2);
  bush.position.y = 0.56;
  bush.castShadow = true;
  g.add(box, bush);
  [-0.28, 0.05, 0.3].forEach((fz, i) => {
    const flower = new THREE.Mesh(
      new THREE.SphereGeometry(0.12, 7, 6),
      new THREE.MeshStandardMaterial({ color: i === 1 ? 0xffd84d : accentHex, roughness: 0.5 })
    );
    flower.position.set((i % 2 === 0 ? -0.1 : 0.12), 0.78, fz);
    g.add(flower);
  });
  return g;
}

// Helper: small park trash bin
function createTrashBin() {
  const g = new THREE.Group();
  const body = new THREE.Mesh(
    new THREE.CylinderGeometry(0.22, 0.19, 0.68, 10),
    new THREE.MeshStandardMaterial({ color: 0x2f855a, roughness: 0.55 })
  );
  body.position.y = 0.34;
  body.castShadow = true;
  const rim = new THREE.Mesh(
    new THREE.TorusGeometry(0.21, 0.04, 6, 12),
    new THREE.MeshStandardMaterial({ color: 0x1e293b, roughness: 0.4 })
  );
  rim.rotation.x = Math.PI / 2;
  rim.position.y = 0.68;
  g.add(body, rim);
  return g;
}

// Themed Low-Poly City supporting 12 distinct visual biomes, guaranteed ZERO road overlap,
// with charming sidewalk diversity (benches, bus stops, flower planters, trash bins, trees, fountains & fallen leaves!)
export function createCreamCity(scene, trackLength, biome = null) {
  const b = biome || {
    ground: 0xf2ede6,
    bldgA: '#EDE2D6',
    bldgB: '#E5D8CB',
    bldgC: 0xf5efe8,
    winHex: '#C6B5A6',
    roof: 0xeb5e47,
    roofAlt: 0xf7f5f2,
    lamp: 0xb9aa9c,
    trunk: 0x9c8b7d,
    leaf: 0x45b87a,
    prop: 0xf2543d
  };

  const cityGroup = new THREE.Group();
  const interactiveProps = [];

  const totalLen = trackLength + 290;
  const roadMat = new THREE.MeshStandardMaterial({
    color: b.id === 'starlight' || b.id === 'chaos' ? 0x3b4866 : 0xfaf4eb,
    roughness: 0.92,
    metalness: 0.01
  });
  const road = new THREE.Mesh(new THREE.BoxGeometry(TRACK_WIDTH, 1.0, totalLen), roadMat);
  road.position.set(0, -0.5, totalLen / 2 - 20);
  road.receiveShadow = true;
  cityGroup.add(road);

  // Dashed center lane markings
  const stripeMat = new THREE.MeshStandardMaterial({
    color: b.id === 'starlight' || b.id === 'chaos' ? 0x7c8db5 : 0xc7bdb1,
    roughness: 0.95
  });
  const stripeGeo = new THREE.BoxGeometry(0.22, 0.03, 2.6);
  for (let z = -10; z < trackLength - 11; z += 5.8) {
    const s = new THREE.Mesh(stripeGeo, stripeMat);
    s.position.set(0, 0.015, z);
    s.receiveShadow = true;
    cityGroup.add(s);
  }

  // Zebra crosswalks along the avenue
  const zebraGeo = new THREE.BoxGeometry(0.68, 0.032, 1.85);
  for (let z = 14; z < trackLength - 18; z += 34) {
    for (let i = -2.5; i <= 2.5; i += 1) {
      const bar = new THREE.Mesh(zebraGeo, stripeMat);
      bar.position.set(i * 1.42, 0.016, z);
      bar.receiveShadow = true;
      cityGroup.add(bar);
    }
  }

  // Wide clean sidewalks (from TRACK_HALF = 4.7 to 7.6) on BOTH sides
  const sidewalkW = 2.9;
  const curbMat = new THREE.MeshStandardMaterial({
    color: b.id === 'starlight' || b.id === 'chaos' ? 0x475569 : 0xe8e0d5,
    roughness: 0.88
  });
  [-1, 1].forEach((side) => {
    const curb = new THREE.Mesh(new THREE.BoxGeometry(sidewalkW, 0.34, totalLen), curbMat);
    curb.position.set(side * (TRACK_HALF + sidewalkW / 2), 0.14, totalLen / 2 - 20);
    curb.receiveShadow = true;
    curb.castShadow = true;
    cityGroup.add(curb);
  });

  // Expansive themed ground plane
  const groundMat = new THREE.MeshStandardMaterial({ color: b.ground, roughness: 1 });
  const ground = new THREE.Mesh(new THREE.PlaneGeometry(260, totalLen + 160), groundMat);
  ground.rotation.x = -Math.PI / 2;
  ground.position.set(0, -0.05, totalLen / 2);
  ground.receiveShadow = true;
  cityGroup.add(ground);

  const winTexA = createWindowTexture(b.bldgA, b.winHex);
  const winTexB = createWindowTexture(b.bldgB, b.winHex);
  const bldgMats = [
    new THREE.MeshStandardMaterial({ map: winTexA, roughness: 0.82 }),
    new THREE.MeshStandardMaterial({ map: winTexB, roughness: 0.84 }),
    new THREE.MeshStandardMaterial({ color: b.bldgC, roughness: 0.86 })
  ];

  let seed = 108;
  const rand = () => {
    seed = (seed * 16807) % 2147483647;
    return (seed - 1) / 2147483646;
  };

  // Helper: place any scaled GLB strictly outside innerEdgeX using its REAL measured Box3 width!
  const placeStrictlyOutside = (model, side, innerEdgeX, zPos, yPos = 0) => {
    const holder = new THREE.Group();
    model.rotation.y = side > 0 ? -Math.PI / 2 : Math.PI / 2;
    holder.add(model);
    holder.updateMatrixWorld(true);
    const box = new THREE.Box3().setFromObject(holder);
    const halfW = (box.max.x - box.min.x) / 2;
    holder.position.set(side * (innerEdgeX + halfW), yPos - box.min.y, zPos);
    cityGroup.add(holder);
    return holder;
  };

  const suburbanKeys = ['subA', 'subB', 'subC', 'subE', 'subF', 'subG', 'subH'];
  const commercialKeys = ['comA', 'comB', 'comC', 'comD', 'comE'];
  const skyKeys = ['skyA', 'skyB'];

  // Building setback starts STRICTLY AFTER the 2.9-unit sidewalk (zero overlap onto road!)
  const sidewalkY = 0.31;
  const BLDG_SETBACK = TRACK_HALF + sidewalkW + 0.45;
  let bzCursor = -6;
  let bIndex = 0;
  while (bzCursor < totalLen - 12) {
    const stepZ = 14.5;
    [-1, 1].forEach((side) => {
      if (Math.abs(bzCursor - trackLength) < 12) return;

      // Alternate clean suburban houses (banlieue) with crisp modern low-rise apartment buildings!
      const isApartment = (bIndex + (side > 0 ? 1 : 0)) % 3 === 0;
      const key = isApartment
        ? commercialKeys[(bIndex + (side > 0 ? 2 : 0)) % commercialKeys.length]
        : suburbanKeys[(bIndex + (side > 0 ? 3 : 0)) % suburbanKeys.length];
      const targetH = isApartment ? 8.8 + rand() * 3.6 : 5.6 + rand() * 2.1;

      const glbBldg = getModelClone(key, targetH, null);
      if (glbBldg) {
        placeStrictlyOutside(glbBldg, side, BLDG_SETBACK + rand() * 0.6, bzCursor, -0.02);
      }

      // Low white suburban fence segment between curb & front yard
      if (!isApartment) {
        const fence = getModelClone('fenceLow', 0.85, null);
        if (fence) {
          placeStrictlyOutside(fence, side, BLDG_SETBACK - 0.55, bzCursor, sidewalkY - 0.02);
        }
      }

      // Far skyline with clean modern skyscrapers!
      if (bIndex % 2 === 0) {
        const farKey = skyKeys[(bIndex + (side > 0 ? 1 : 0)) % skyKeys.length];
        const farH = 18 + rand() * 14;
        const farGlb = getModelClone(farKey, farH, null);
        if (farGlb) {
          placeStrictlyOutside(farGlb, side, BLDG_SETBACK + 12.5 + rand() * 4.5, bzCursor, -0.05);
        }
      }
    });

    // Floating CC0 Kenney low-poly clouds far above
    if (bIndex % 3 === 0) {
      const cloud = getModelClone('cloud', 3.4 + rand() * 2.2);
      if (cloud) {
        cloud.position.set((rand() - 0.5) * 32, 24 + rand() * 8, bzCursor);
        cityGroup.add(cloud);
      }
    }

    bzCursor += stepZ;
    bIndex += 1;
  }

  // ===== RICH SUBURBAN CURBSIDE & ROAD DETAILS =====
  const lampMat = new THREE.MeshStandardMaterial({ color: b.lamp, roughness: 0.6 });
  const bulbMat = new THREE.MeshBasicMaterial({ color: 0xfff5b8 });
  const coneMat = new THREE.MeshStandardMaterial({ color: b.prop, roughness: 0.45 });
  const trunkMat = new THREE.MeshStandardMaterial({ color: b.trunk, roughness: 0.8 });
  const leafPalette =
    b.id === 'glacier'
      ? [0xe0f2fe, 0xbae6fd, 0xffffff]
      : b.id === 'golden' || b.id === 'canyon'
        ? [0xf59e0b, 0xd97706, 0xea580c]
        : [0xea580c, 0xf59e0b, 0xd97706, 0xca8a04, 0x65a30d];
  const leafGeo = new THREE.BoxGeometry(0.24, 0.025, 0.16);

  for (let z = 8; z < trackLength - 14; z += 11) {
    [-1, 1].forEach((side) => {
      const slot = Math.floor((z + (side > 0 ? 11 : 0)) / 11) % 6;
      const sx = side * (TRACK_HALF + 1.45);

      if (slot === 0) {
        // Wooden & iron park bench facing road near curb
        const bench = createStreetBench(side);
        bench.position.set(side * (TRACK_HALF + 0.92), sidewalkY, z);
        cityGroup.add(bench);
      } else if (slot === 1) {
        // Real Kenney Suburban v2.0 tree!
        const treeKey = rand() > 0.45 ? 'treeLarge' : 'treeSmall';
        const treeGlb = getModelClone(treeKey, treeKey === 'treeLarge' ? 3.8 : 2.9, null);
        if (treeGlb) {
          placeStrictlyOutside(treeGlb, side, TRACK_HALF + 0.65, z, sidewalkY);
        }
      } else if (slot === 2) {
        // Glass bus stop shelter RIGHT ON THE EDGE OF THE ROAD (curbside flush)!
        const busStop = createBusStop(side);
        busStop.position.set(side * (TRACK_HALF + 0.56), sidewalkY, z);
        cityGroup.add(busStop);
      } else if (slot === 3) {
        // Real Kenney Suburban planter.glb + park trash bin
        const planterGlb = getModelClone('planter', 0.95, null);
        if (planterGlb) {
          placeStrictlyOutside(planterGlb, side, TRACK_HALF + 0.65, z - 0.9, sidewalkY);
        }
        const bin = createTrashBin();
        bin.position.set(side * (TRACK_HALF + 0.72), sidewalkY, z + 1.15);
        cityGroup.add(bin);
      } else if (slot === 4) {
        // Sleek streetlamp right on the curb edge casting shadow over the road
        const lamp = new THREE.Group();
        lamp.position.set(side * (TRACK_HALF + 0.38), sidewalkY, z);
        const post = new THREE.Mesh(new THREE.CylinderGeometry(0.08, 0.1, 3.85, 8), lampMat);
        post.position.y = 1.92;
        post.castShadow = true;
        const arm = new THREE.Mesh(new THREE.BoxGeometry(1.15, 0.11, 0.12), lampMat);
        arm.position.set(-side * 0.52, 3.76, 0);
        arm.castShadow = true;
        const bulb = new THREE.Mesh(new THREE.SphereGeometry(0.14, 8, 8), bulbMat);
        bulb.position.set(-side * 0.95, 3.64, 0);
        lamp.add(post, arm, bulb);
        cityGroup.add(lamp);
      } else {
        // Charming fountain plaza neatly on outer sidewalk
        const fountain = getModelClone('fountain', 1.85, null);
        if (fountain) {
          placeStrictlyOutside(fountain, side, TRACK_HALF + 0.68, z, sidewalkY);
        }
      }

      // Scattered colorful fallen leaves directly ON THE ROAD (edges + drifted across asphalt!)
      for (let li = 0; li < 5; li++) {
        const lColor = leafPalette[Math.floor(rand() * leafPalette.length)];
        const leaf = new THREE.Mesh(leafGeo, new THREE.MeshBasicMaterial({ color: lColor }));
        const onCurbEdge = li < 3;
        const lx = onCurbEdge
          ? side * (TRACK_HALF - 0.35 - rand() * 1.45)
          : side * (rand() * (TRACK_HALF - 0.6));
        leaf.position.set(lx, 0.026, z + (rand() - 0.5) * 9.5);
        leaf.rotation.y = rand() * Math.PI * 2;
        cityGroup.add(leaf);
      }
      // Plus a few leaves on the sidewalk near the trees/benches
      for (let si = 0; si < 3; si++) {
        const lColor = leafPalette[Math.floor(rand() * leafPalette.length)];
        const leaf = new THREE.Mesh(leafGeo, new THREE.MeshBasicMaterial({ color: lColor }));
        leaf.position.set(
          side * (TRACK_HALF + 0.35 + rand() * (sidewalkW - 0.7)),
          sidewalkY + 0.02,
          z + (rand() - 0.5) * 8.5
        );
        leaf.rotation.y = rand() * Math.PI * 2;
        cityGroup.add(leaf);
      }
    });

    // Small knockable traffic cone near curb
    if (z % 22 === 8) {
      const side = z % 44 === 8 ? 1 : -1;
      const px = -side * (TRACK_HALF - 0.55);
      const prop = new THREE.Group();
      prop.position.set(px, 0, z + 3.5);
      const cone = new THREE.Mesh(new THREE.ConeGeometry(0.26, 0.68, 10), coneMat);
      cone.position.y = 0.34;
      cone.castShadow = true;
      const base = new THREE.Mesh(new THREE.BoxGeometry(0.56, 0.09, 0.56), trunkMat);
      base.position.y = 0.045;
      prop.add(cone, base);
      cityGroup.add(prop);
      interactiveProps.push({ obj: prop, x: px, z: z + 3.5, hit: false, vx: 0, vy: 0, vz: 0, rx: 0, rz: 0 });
    }
  }

  scene.add(cityGroup);
  return { cityGroup, interactiveProps, groundMat, roadMat, curbMat };
}

// ===== NEW LEVEL MECHANICS & POST-BOSS DESTRUCTIBLE BUILDINGS =====

// 1. Center Concrete Lane Divider (splits road into tactical left vs right route forks!)
export function createCenterDivider(zPos, length = 20) {
  const group = new THREE.Group();
  group.position.set(0, 0, zPos);

  const wallMat = new THREE.MeshStandardMaterial({ color: 0xdfd6cb, roughness: 0.8 });
  const capMat = new THREE.MeshStandardMaterial({ color: 0xf2543d, roughness: 0.45 });

  const body = new THREE.Mesh(new THREE.BoxGeometry(0.85, 1.05, length), wallMat);
  body.position.set(0, 0.52, length / 2);
  body.castShadow = true;
  body.receiveShadow = true;

  const cap = new THREE.Mesh(new THREE.BoxGeometry(0.95, 0.24, length + 0.2), capMat);
  cap.position.set(0, 1.14, length / 2);
  cap.castShadow = true;

  const nose = new THREE.Mesh(new THREE.CylinderGeometry(0.45, 0.5, 1.2, 12), capMat);
  nose.position.set(0, 0.6, 0);
  nose.castShadow = true;

  group.add(body, cap, nose);
  return { group, zStart: zPos - 0.6, zEnd: zPos + length + 0.4, halfW: 0.58 };
}

// 2. Moving Circular Buzzsaw
export function createMovingSaw(zPos, speed = 3.5, range = 3.2, dmg = 8) {
  const group = new THREE.Group();
  group.position.set(0, 0, zPos);

  const slot = new THREE.Mesh(
    new THREE.BoxGeometry(range * 2 + 1.2, 0.08, 0.46),
    new THREE.MeshStandardMaterial({ color: 0x334155, roughness: 0.85 })
  );
  slot.position.y = 0.02;
  group.add(slot);

  const bladeGroup = new THREE.Group();
  const disc = new THREE.Mesh(
    new THREE.CylinderGeometry(1.15, 1.15, 0.16, 20),
    new THREE.MeshStandardMaterial({ color: 0xe2e8f0, metalness: 0.55, roughness: 0.3 })
  );
  disc.rotation.x = Math.PI / 2;
  disc.rotation.z = Math.PI / 2;
  disc.castShadow = true;

  const rim = new THREE.Mesh(
    new THREE.TorusGeometry(1.12, 0.12, 8, 18),
    new THREE.MeshStandardMaterial({ color: 0xf03d33, roughness: 0.4 })
  );
  const hub = new THREE.Mesh(
    new THREE.CylinderGeometry(0.32, 0.32, 0.24, 12),
    new THREE.MeshStandardMaterial({ color: 0x162955, roughness: 0.4 })
  );
  hub.rotation.x = Math.PI / 2;
  bladeGroup.add(disc, rim, hub);
  bladeGroup.position.y = 0.72;
  group.add(bladeGroup);

  return { group, bladeGroup, z: zPos, x: 0, speed, range, dmg, cooldown: 0 };
}

// 3. Sliding Multiplier Gate
export function createMovingGate(zPos, cfg, speed = 3.4) {
  const group = new THREE.Group();
  group.position.set(0, 0, zPos);

  const isGood = cfg.op === '+' || cfg.op === 'x';
  const w = 3.6;
  const h = 2.9;

  const pane = new THREE.Mesh(
    new THREE.PlaneGeometry(w, h),
    new THREE.MeshBasicMaterial({
      color: isGood ? 0x2b8eff : 0xf03d33,
      transparent: true,
      opacity: 0.32,
      depthWrite: false,
      side: THREE.DoubleSide
    })
  );
  pane.position.y = h / 2;
  pane.renderOrder = 4;

  const frameMat = new THREE.MeshStandardMaterial({ color: isGood ? 0x162955 : 0xb91c1c, roughness: 0.35 });
  const p1 = new THREE.Mesh(new THREE.BoxGeometry(0.22, h + 0.16, 0.26), frameMat);
  p1.position.set(-w / 2, h / 2, 0);
  const p2 = new THREE.Mesh(new THREE.BoxGeometry(0.22, h + 0.16, 0.26), frameMat);
  p2.position.set(w / 2, h / 2, 0);
  const top = new THREE.Mesh(new THREE.BoxGeometry(w + 0.24, 0.24, 0.3), frameMat);
  top.position.set(0, h + 0.06, 0);

  const text = `${cfg.op === 'x' ? '×' : cfg.op === '/' ? '÷' : cfg.op}${cfg.val}`;
  const sprite = makeSpriteLabel(text, {
    color: '#FFFFFF',
    stroke: isGood ? '#162955' : '#991B1B',
    strokeWidth: 16,
    fontSize: 90,
    scaleX: 2.3,
    scaleY: 1.15
  });
  sprite.position.set(0, h * 0.54, -0.2);

  const mover = new THREE.Group();
  mover.add(pane, p1, p2, top, sprite);
  group.add(mover);

  return { group, mover, cfg, isGood, z: zPos, x: 0, halfW: w / 2, speed, range: TRACK_HALF - w / 2 - 0.3, triggered: false };
}

// 4. Giant Slamming Crusher Hammer
export function createSlamHammer(zPos, side = -1, period = 1.6, phase = 0, dmg = 12) {
  const group = new THREE.Group();
  group.position.set(0, 0, zPos);

  const baseMat = new THREE.MeshStandardMaterial({ color: 0x334155, roughness: 0.6 });
  const headMat = new THREE.MeshStandardMaterial({ color: 0xffc828, roughness: 0.35 });
  const redMat = new THREE.MeshStandardMaterial({ color: 0xf03d33, roughness: 0.4 });

  const baseX = side * (TRACK_HALF + 0.45);
  const post = new THREE.Mesh(new THREE.BoxGeometry(0.9, 2.2, 0.9), baseMat);
  post.position.set(baseX, 1.1, 0);
  post.castShadow = true;
  group.add(post);

  const pivot = new THREE.Group();
  pivot.position.set(baseX, 2.0, 0);

  const shaft = new THREE.Mesh(new THREE.CylinderGeometry(0.16, 0.16, 3.6, 10), baseMat);
  shaft.rotation.z = side * (Math.PI / 2);
  shaft.position.x = -side * 1.8;
  shaft.castShadow = true;

  const head = new THREE.Mesh(new THREE.CylinderGeometry(0.85, 0.85, 1.6, 14), headMat);
  head.position.set(-side * 3.1, 0, 0);
  head.castShadow = true;

  const cap = new THREE.Mesh(new THREE.CylinderGeometry(0.9, 0.9, 0.28, 14), redMat);
  cap.position.set(-side * 3.1, -0.75, 0);
  pivot.add(shaft, head, cap);
  group.add(pivot);

  const warnRing = new THREE.Mesh(
    new THREE.RingGeometry(0.9, 1.35, 24),
    new THREE.MeshBasicMaterial({ color: 0xf03d33, transparent: true, opacity: 0.45, depthWrite: false, side: THREE.DoubleSide })
  );
  warnRing.rotation.x = -Math.PI / 2;
  warnRing.position.set(-side * 2.2, 0.04, 0);
  warnRing.renderOrder = 5;
  group.add(warnRing);

  return { group, pivot, warnRing, z: zPos, side, impactX: -side * 2.2, period, phase, dmg, hitDone: false };
}

// 5. Rolling Explosive Red Bomb Barrel
export function createRollingBarrel(xPos, zStart, dmg = 12) {
  const group = new THREE.Group();
  const spawnZ = zStart + 22;
  group.position.set(xPos, 0.58, spawnZ);

  const barrel = new THREE.Mesh(
    new THREE.CylinderGeometry(0.56, 0.56, 1.35, 14),
    new THREE.MeshStandardMaterial({ color: 0xf03d33, roughness: 0.4 })
  );
  barrel.rotation.z = Math.PI / 2;
  barrel.castShadow = true;

  const bandMat = new THREE.MeshStandardMaterial({ color: 0xffc828, roughness: 0.35 });
  [-0.38, 0.38].forEach((bx) => {
    const band = new THREE.Mesh(new THREE.CylinderGeometry(0.6, 0.6, 0.16, 14), bandMat);
    band.rotation.z = Math.PI / 2;
    band.position.x = bx;
    group.add(band);
  });
  group.add(barrel);

  return { group, barrel, x: xPos, z: spawnZ, triggerZ: zStart, active: false, exploded: false, dmg };
}

// 6. Golden "?" Mystery Gate Pair
export function createMysteryGates(zPos, leftCfg, rightCfg) {
  const g = createGatePair(zPos, leftCfg, rightCfg);
  // Replace gate labels with golden "?" until triggered!
  [g.left, g.right].forEach((sideObj) => {
    sideObj.group.children.forEach((ch) => {
      if (ch.isSprite) {
        const tex = makeTextTexture('?', {
          color: '#FFE066',
          stroke: '#162955',
          strokeWidth: 18,
          fontSize: 102
        });
        ch.material.map.dispose();
        ch.material.map = tex;
      } else if (ch.material && ch.material.transparent) {
        ch.material.color.setHex(0xffc828);
      }
    });
  });
  return g;
}

// 7. Smashable Golden Treasure Chest
export function createGoldenChest(zPos, xPos, coins = 40) {
  const group = new THREE.Group();
  group.position.set(xPos, 0, zPos);

  const goldMat = new THREE.MeshStandardMaterial({ color: 0xffc828, roughness: 0.28, metalness: 0.2 });
  const trimMat = new THREE.MeshStandardMaterial({ color: 0x162955, roughness: 0.45 });

  const box = new THREE.Mesh(new THREE.BoxGeometry(1.35, 0.85, 0.95), goldMat);
  box.position.y = 0.42;
  box.castShadow = true;

  const lid = new THREE.Mesh(new THREE.CylinderGeometry(0.48, 0.48, 1.35, 12, 1, false, 0, Math.PI), goldMat);
  lid.rotation.z = Math.PI / 2;
  lid.rotation.y = Math.PI / 2;
  lid.position.y = 0.84;
  lid.castShadow = true;

  const latch = new THREE.Mesh(new THREE.BoxGeometry(0.28, 0.34, 1.02), trimMat);
  latch.position.y = 0.78;

  const badge = makeSpriteLabel(`+${coins}`, {
    color: '#FFE066',
    stroke: '#162955',
    strokeWidth: 15,
    fontSize: 78,
    scaleX: 1.9,
    scaleY: 0.95
  });
  badge.position.set(0, 1.95, 0);

  group.add(box, lid, latch, badge);
  return { group, x: xPos, z: zPos, coins, opened: false };
}

// 8. Rotating Spiked Half-Road Roller
export function createSpikedRoller(zPos, side = -1, dmg = 15) {
  const group = new THREE.Group();
  const xPos = side * (TRACK_HALF * 0.48);
  group.position.set(xPos, 0, zPos);

  const w = TRACK_HALF - 0.3;
  const rollerGroup = new THREE.Group();
  rollerGroup.position.y = 0.68;

  const cyl = new THREE.Mesh(
    new THREE.CylinderGeometry(0.55, 0.55, w, 14),
    new THREE.MeshStandardMaterial({ color: 0x334155, roughness: 0.5, metalness: 0.35 })
  );
  cyl.rotation.z = Math.PI / 2;
  cyl.castShadow = true;
  rollerGroup.add(cyl);

  const spikeGeo = new THREE.ConeGeometry(0.16, 0.42, 6);
  const spikeMat = new THREE.MeshStandardMaterial({ color: 0xf03d33, roughness: 0.38 });
  for (let i = -3; i <= 3; i++) {
    for (let a = 0; a < 4; a++) {
      const sp = new THREE.Mesh(spikeGeo, spikeMat);
      const ang = (a * Math.PI) / 2 + (i % 2) * 0.4;
      sp.position.set(i * 0.52, Math.cos(ang) * 0.68, Math.sin(ang) * 0.68);
      sp.rotation.x = ang;
      rollerGroup.add(sp);
    }
  }
  group.add(rollerGroup);
  return { group, rollerGroup, x: xPos, z: zPos, halfW: w / 2, dmg, hitDone: false };
}

// 9. Spring Jump Pad + Deadly Road Chasm
export function createJumpPadAndAbyss(padZ, padX, abyssZ) {
  const group = new THREE.Group();

  const pad = new THREE.Group();
  pad.position.set(padX, 0, padZ);
  const base = new THREE.Mesh(
    new THREE.CylinderGeometry(1.35, 1.48, 0.22, 20),
    new THREE.MeshStandardMaterial({ color: 0x162955, roughness: 0.4 })
  );
  base.position.y = 0.11;
  const top = new THREE.Mesh(
    new THREE.CylinderGeometry(1.18, 1.25, 0.26, 20),
    new THREE.MeshStandardMaterial({ color: 0xffc828, roughness: 0.25 })
  );
  top.position.y = 0.26;
  top.castShadow = true;

  const badge = makeSpriteLabel('JUMP !', {
    bg: '#1C7EFF',
    color: '#FFFFFF',
    stroke: '#162955',
    strokeWidth: 8,
    fontSize: 56,
    width: 240,
    height: 92,
    scaleX: 2.3,
    scaleY: 0.88
  });
  badge.position.set(0, 1.75, 0);
  pad.add(base, top, badge);
  group.add(pad);

  // Wide deadly chasm across the road at abyssZ
  const chasmLen = 7.4;
  const chasm = new THREE.Mesh(
    new THREE.BoxGeometry(TRACK_WIDTH - 0.1, 0.16, chasmLen),
    new THREE.MeshStandardMaterial({ color: 0x0f172a, roughness: 0.95 })
  );
  chasm.position.set(0, 0.03, abyssZ);
  const rimMat = new THREE.MeshStandardMaterial({ color: 0xf03d33, roughness: 0.4 });
  [-chasmLen / 2, chasmLen / 2].forEach((dz) => {
    const rim = new THREE.Mesh(new THREE.BoxGeometry(TRACK_WIDTH, 0.22, 0.34), rimMat);
    rim.position.set(0, 0.08, abyssZ + dz);
    group.add(rim);
  });
  group.add(chasm);

  return { group, pad, top, padX, padZ, abyssZ, chasmHalf: chasmLen / 2 - 0.5, used: false };
}

// 10. Giant Spinning Golden Key + Armored ×3 Vault Gate
export function createGoldenKey(zPos, xPos) {
  const group = new THREE.Group();
  group.position.set(xPos, 1.35, zPos);

  const goldMat = new THREE.MeshStandardMaterial({ color: 0xffc828, roughness: 0.22, metalness: 0.35 });
  const ring = new THREE.Mesh(new THREE.TorusGeometry(0.45, 0.14, 10, 18), goldMat);
  ring.position.y = 0.55;
  const shaft = new THREE.Mesh(new THREE.CylinderGeometry(0.11, 0.11, 1.1, 10), goldMat);
  shaft.position.y = -0.25;
  const tooth1 = new THREE.Mesh(new THREE.BoxGeometry(0.36, 0.14, 0.14), goldMat);
  tooth1.position.set(0.18, -0.55, 0);
  const tooth2 = new THREE.Mesh(new THREE.BoxGeometry(0.28, 0.14, 0.14), goldMat);
  tooth2.position.set(0.14, -0.75, 0);
  group.add(ring, shaft, tooth1, tooth2);

  return { group, x: xPos, z: zPos, collected: false };
}

export function createVaultGate(zPos, bonusMult = 3, penaltyLoss = 18) {
  const group = new THREE.Group();
  group.position.set(0, 0, zPos);

  const frameMat = new THREE.MeshStandardMaterial({ color: 0xffc828, roughness: 0.3, metalness: 0.25 });
  const doorMat = new THREE.MeshStandardMaterial({ color: 0x334155, roughness: 0.5, metalness: 0.4 });

  const h = 3.2;
  const door = new THREE.Mesh(new THREE.BoxGeometry(TRACK_WIDTH - 0.6, h, 0.32), doorMat);
  door.position.y = h / 2;
  door.castShadow = true;

  const arch = new THREE.Mesh(new THREE.BoxGeometry(TRACK_WIDTH, 0.38, 0.48), frameMat);
  arch.position.y = h + 0.16;

  const badge = makeSpriteLabel(`🔑 ×${bonusMult}`, {
    bg: '#162955',
    color: '#FFE066',
    stroke: '#162955',
    strokeWidth: 4,
    fontSize: 64,
    width: 280,
    height: 100,
    scaleX: 3.0,
    scaleY: 1.1
  });
  badge.position.set(0, h + 1.0, -0.2);

  group.add(door, arch, badge);
  return { group, door, badge, z: zPos, bonusMult, penaltyLoss, triggered: false };
}

// 11. Icy Lateral Wind Zone
export function createWindZone(zPos, dir = 1, force = 3.6, length = 24) {
  const group = new THREE.Group();
  group.position.set(0, 0, zPos);

  const ice = new THREE.Mesh(
    new THREE.PlaneGeometry(TRACK_WIDTH - 0.4, length),
    new THREE.MeshBasicMaterial({
      color: 0x93c5fd,
      transparent: true,
      opacity: 0.34,
      depthWrite: false
    })
  );
  ice.rotation.x = -Math.PI / 2;
  ice.position.set(0, 0.028, length / 2);
  ice.renderOrder = 3;
  group.add(ice);

  const arrowTxt = dir > 0 ? '💨 ⬅️⬅️' : '➡️➡️ 💨';
  const badge = makeSpriteLabel(arrowTxt, {
    color: '#FFFFFF',
    stroke: '#162955',
    strokeWidth: 12,
    fontSize: 64,
    width: 300,
    height: 96,
    scaleX: 2.8,
    scaleY: 0.9
  });
  badge.position.set(0, 1.8, length * 0.35);
  group.add(badge);

  return { group, zStart: zPos, zEnd: zPos + length, dir, force };
}

// 12. Falling Boss Meteor Strike
export function createBossMeteor(zPos, xPos, dmg = 18) {
  const group = new THREE.Group();
  group.position.set(xPos, 0, zPos);

  const ring = new THREE.Mesh(
    new THREE.RingGeometry(1.15, 1.55, 28),
    new THREE.MeshBasicMaterial({
      color: 0xf03d33,
      transparent: true,
      opacity: 0.65,
      depthWrite: false,
      side: THREE.DoubleSide
    })
  );
  ring.rotation.x = -Math.PI / 2;
  ring.position.y = 0.04;
  ring.renderOrder = 5;

  const rock = new THREE.Mesh(
    new THREE.DodecahedronGeometry(0.95, 0),
    new THREE.MeshStandardMaterial({ color: 0xdc2626, emissive: 0x7f1d1d, roughness: 0.5 })
  );
  rock.position.y = 18;
  rock.visible = false;
  rock.castShadow = true;

  group.add(ring, rock);
  return { group, ring, rock, x: xPos, z: zPos, dmg, falling: false, impacted: false };
}

// 13. Post-Boss Progressive Destructible Landmarks Lineup (24 structures: Kiosque 2,5 m -> Tour Eiffel 330 m -> Fusée 1200 m!)
export function createDestructibleBuildingsLineup(startZ, buildingConfigs) {
  const group = new THREE.Group();
  const buildings = [];

  const winTex = createWindowTexture('#F2E9DF', '#9FB3C8');

  const addBlock = (bGroup, blocks, geo, mat, x, y, z) => {
    const m = new THREE.Mesh(geo, mat);
    m.position.set(x, y, z);
    m.castShadow = true;
    m.receiveShadow = true;
    bGroup.add(m);
    blocks.push(m);
  };

  buildingConfigs.forEach((cfg, idx) => {
    const z = startZ + 14 + idx * 9.8;
    const bGroup = new THREE.Group();
    bGroup.position.set(0, 0, z);

    const blocks = [];
    const wallMat = new THREE.MeshStandardMaterial({
      map: cfg.style === 'box' || cfg.style === 'spire' || cfg.style === 'burj' ? winTex : null,
      color: cfg.color,
      roughness: cfg.style === 'pyramid' ? 0.25 : 0.72,
      metalness: cfg.style === 'eiffel' || cfg.style === 'pyramid' ? 0.35 : 0.05
    });
    const roofMat = new THREE.MeshStandardMaterial({
      color: cfg.roof,
      roughness: 0.42
    });

    if (cfg.style === 'arch') {
      // Iconic Arc de Triomphe with twin pillars & crowned lintel!
      const pw = cfg.w * 0.26;
      const ph = cfg.h * 0.65;
      addBlock(bGroup, blocks, new THREE.BoxGeometry(pw, ph, cfg.d), wallMat, -cfg.w * 0.32, ph / 2, 0);
      addBlock(bGroup, blocks, new THREE.BoxGeometry(pw, ph, cfg.d), wallMat, cfg.w * 0.32, ph / 2, 0);
      addBlock(bGroup, blocks, new THREE.BoxGeometry(cfg.w, cfg.h * 0.24, cfg.d), wallMat, 0, ph + cfg.h * 0.12, 0);
      addBlock(bGroup, blocks, new THREE.BoxGeometry(cfg.w + 0.35, 0.55, cfg.d + 0.35), roofMat, 0, ph + cfg.h * 0.28, 0);
    } else if (cfg.style === 'eiffel') {
      // Iconic Tour Eiffel lattice tiers + golden tip!
      const legMat = new THREE.MeshStandardMaterial({ color: 0xb88b5a, metalness: 0.45, roughness: 0.4 });
      const legH = cfg.h * 0.32;
      [
        [-1.9, -1.2],
        [1.9, -1.2],
        [-1.9, 1.2],
        [1.9, 1.2]
      ].forEach(([lx, lz]) => {
        const leg = new THREE.Mesh(new THREE.BoxGeometry(0.95, legH, 0.95), legMat);
        leg.position.set(lx, legH / 2, lz);
        leg.rotation.z = lx > 0 ? 0.14 : -0.14;
        leg.castShadow = true;
        bGroup.add(leg);
        blocks.push(leg);
      });
      addBlock(bGroup, blocks, new THREE.BoxGeometry(4.4, 0.7, 3.2), roofMat, 0, legH + 0.3, 0);
      addBlock(bGroup, blocks, new THREE.CylinderGeometry(1.15, 1.9, cfg.h * 0.26, 4), legMat, 0, legH + cfg.h * 0.16, 0);
      addBlock(bGroup, blocks, new THREE.BoxGeometry(2.6, 0.6, 2.2), roofMat, 0, legH + cfg.h * 0.31, 0);
      addBlock(bGroup, blocks, new THREE.CylinderGeometry(0.32, 0.95, cfg.h * 0.32, 4), legMat, 0, legH + cfg.h * 0.49, 0);
      addBlock(bGroup, blocks, new THREE.CylinderGeometry(0.08, 0.2, 2.4, 8), new THREE.MeshStandardMaterial({ color: 0xffd54a }), 0, cfg.h - 0.3, 0);
    } else if (cfg.style === 'burj') {
      // Stepped supertall Burj Khalifa glass skyscraper
      const tiers = 6;
      let cy = 0;
      for (let i = 0; i < tiers; i++) {
        const frac = 1 - i / (tiers + 0.5);
        const th = cfg.h / tiers;
        const tw = cfg.w * frac;
        const td = cfg.d * frac;
        addBlock(bGroup, blocks, new THREE.BoxGeometry(tw, th - 0.06, td), wallMat, 0, cy + th / 2, 0);
        addBlock(bGroup, blocks, new THREE.BoxGeometry(tw + 0.12, 0.22, td + 0.12), roofMat, 0, cy + th, 0);
        cy += th;
      }
      addBlock(bGroup, blocks, new THREE.CylinderGeometry(0.1, 0.28, 3.2, 8), roofMat, 0, cy + 1.5, 0);
    } else if (cfg.style === 'rocket') {
      // Giant Space Rocket with red nosecone & 4 boosters!
      const bodyH = cfg.h * 0.68;
      addBlock(bGroup, blocks, new THREE.CylinderGeometry(1.45, 1.55, bodyH, 12), wallMat, 0, bodyH / 2 + 1.2, 0);
      addBlock(bGroup, blocks, new THREE.ConeGeometry(1.5, cfg.h * 0.26, 12), roofMat, 0, bodyH + 1.2 + cfg.h * 0.13, 0);
      [
        [-1.8, 0],
        [1.8, 0],
        [0, -1.6],
        [0, 1.6]
      ].forEach(([bx, bz]) => {
        addBlock(bGroup, blocks, new THREE.BoxGeometry(0.95, 3.2, 0.95), roofMat, bx, 1.6, bz);
      });
    } else if (cfg.style === 'pyramid') {
      const levels = 5;
      const lh = cfg.h / levels;
      for (let i = 0; i < levels; i++) {
        const s = 1 - i * 0.18;
        addBlock(bGroup, blocks, new THREE.BoxGeometry(cfg.w * s, lh - 0.05, cfg.d * s), wallMat, 0, lh * (i + 0.5), 0);
      }
    } else if (cfg.style === 'obelisk') {
      addBlock(bGroup, blocks, new THREE.CylinderGeometry(0.75, 1.45, cfg.h - 1.8, 4), wallMat, 0, (cfg.h - 1.8) / 2, 0);
      addBlock(bGroup, blocks, new THREE.ConeGeometry(0.85, 2.0, 4), roofMat, 0, cfg.h - 0.9, 0);
    } else if (cfg.style === 'watertower') {
      addBlock(bGroup, blocks, new THREE.CylinderGeometry(0.9, 1.35, cfg.h * 0.62, 8), roofMat, 0, cfg.h * 0.31, 0);
      addBlock(bGroup, blocks, new THREE.CylinderGeometry(2.3, 2.1, cfg.h * 0.36, 12), wallMat, 0, cfg.h * 0.8, 0);
    } else if (cfg.style === 'church') {
      addBlock(bGroup, blocks, new THREE.BoxGeometry(cfg.w, cfg.h * 0.58, cfg.d), wallMat, 0, cfg.h * 0.29, 0);
      addBlock(bGroup, blocks, new THREE.BoxGeometry(1.4, cfg.h * 0.38, 1.4), wallMat, -cfg.w * 0.3, cfg.h * 0.72, 0);
      addBlock(bGroup, blocks, new THREE.BoxGeometry(1.4, cfg.h * 0.38, 1.4), wallMat, cfg.w * 0.3, cfg.h * 0.72, 0);
      addBlock(bGroup, blocks, new THREE.ConeGeometry(0.95, 2.2, 4), roofMat, -cfg.w * 0.3, cfg.h * 0.96, 0);
      addBlock(bGroup, blocks, new THREE.ConeGeometry(0.95, 2.2, 4), roofMat, cfg.w * 0.3, cfg.h * 0.96, 0);
    } else if (cfg.style === 'spire') {
      addBlock(bGroup, blocks, new THREE.BoxGeometry(cfg.w, cfg.h * 0.58, cfg.d), wallMat, 0, cfg.h * 0.29, 0);
      addBlock(bGroup, blocks, new THREE.BoxGeometry(cfg.w * 0.68, cfg.h * 0.26, cfg.d * 0.68), wallMat, 0, cfg.h * 0.7, 0);
      addBlock(bGroup, blocks, new THREE.ConeGeometry(cfg.w * 0.35, cfg.h * 0.24, 6), roofMat, 0, cfg.h * 0.94, 0);
    } else {
      // Use real CC0 Voodoo-style Kenney Suburban & Commercial v2 GLBs!
      const glbKeys = ['subH', 'subA', 'subC', 'subB', 'comA', 'comB', 'comC', 'comD', 'comE'];
      const chosenKey = glbKeys[idx % glbKeys.length];
      const realBldg = getModelClone(chosenKey, cfg.h, null);
      if (realBldg) {
        bGroup.add(realBldg);
        realBldg.traverse((m) => {
          if (m.isMesh) blocks.push(m);
        });
      } else {
        const cols = 3;
        const rows = Math.min(cfg.floors + 1, 7);
        const bw = cfg.w / cols;
        const bh = cfg.h / rows;
        const bd = cfg.d;
        const cellGeo = new THREE.BoxGeometry(bw - 0.05, bh - 0.05, bd);
        for (let r = 0; r < rows; r++) {
          for (let c = 0; c < cols; c++) {
            addBlock(bGroup, blocks, cellGeo, wallMat, (c - 1) * bw, bh * (r + 0.5), 0);
          }
        }
        const capGeo = new THREE.BoxGeometry(bw + 0.14, 0.45, bd + 0.28);
        for (let c = 0; c < cols; c++) {
          addBlock(bGroup, blocks, capGeo, roofMat, (c - 1) * bw, cfg.h + 0.22, 0);
        }
      }
    }

    const meterStr = `${String(cfg.meters).replace('.', ',')} m`;
    const badge = makeSpriteLabel(`${cfg.name} · ${meterStr}`, {
      bg: '#162955',
      color: '#FFE066',
      stroke: '#162955',
      strokeWidth: 4,
      fontSize: 48,
      width: 390,
      height: 92,
      scaleX: 4.1,
      scaleY: 0.98
    });
    badge.position.set(0, cfg.h + 1.85, -cfg.d * 0.42);
    bGroup.add(badge);

    group.add(bGroup);
    buildings.push({
      cfg,
      group: bGroup,
      blocks,
      badge,
      z,
      destroyed: false
    });
  });

  return { group, buildings };
}
