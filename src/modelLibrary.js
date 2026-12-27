// Real CC0 low-poly 3D assets from Kenney.nl (City Builder & 3D Platformer Starter Kits)
// Includes bundled offline colormap.png textures so every model renders in full vibrant low-poly color!
import * as THREE from 'three';
import { GLTFLoader } from 'three/examples/jsm/loaders/GLTFLoader.js';

import cityColormapUrl from './assets/models/textures/city_colormap.png';
import platColormapUrl from './assets/models/textures/plat_colormap.png';

import buildingGarageUrl from './assets/models/building-garage.glb?url';
import buildingSmallAUrl from './assets/models/building-small-a.glb?url';
import buildingSmallBUrl from './assets/models/building-small-b.glb?url';
import buildingSmallCUrl from './assets/models/building-small-c.glb?url';
import buildingSmallDUrl from './assets/models/building-small-d.glb?url';
import grassTreesUrl from './assets/models/grass-trees.glb?url';
import grassTreesTallUrl from './assets/models/grass-trees-tall.glb?url';
import pavementFountainUrl from './assets/models/pavement-fountain.glb?url';
import characterUrl from './assets/models/character.glb?url';
import cloudUrl from './assets/models/cloud.glb?url';
import coinUrl from './assets/models/coin.glb?url';
import flagUrl from './assets/models/flag.glb?url';
import brickUrl from './assets/models/brick.glb?url';

const MODEL_DEFS = {
  buildingGarage: { url: buildingGarageUrl, atlas: 'city' },
  buildingSmallA: { url: buildingSmallAUrl, atlas: 'city' },
  buildingSmallB: { url: buildingSmallBUrl, atlas: 'city' },
  buildingSmallC: { url: buildingSmallCUrl, atlas: 'city' },
  buildingSmallD: { url: buildingSmallDUrl, atlas: 'city' },
  grassTrees: { url: grassTreesUrl, atlas: 'city' },
  grassTreesTall: { url: grassTreesTallUrl, atlas: 'city' },
  pavementFountain: { url: pavementFountainUrl, atlas: 'city' },
  character: { url: characterUrl, atlas: 'plat' },
  cloud: { url: cloudUrl, atlas: 'plat' },
  coin: { url: coinUrl, atlas: 'plat' },
  flag: { url: flagUrl, atlas: 'plat' },
  brick: { url: brickUrl, atlas: 'plat' }
};

const loader = new GLTFLoader();
const texLoader = new THREE.TextureLoader();
const cache = {};
const atlases = {};
let loadPromise = null;

function dataUrlToArrayBuffer(url) {
  if (url.startsWith('data:')) {
    const base64 = url.slice(url.indexOf(',') + 1);
    const binary = atob(base64);
    const bytes = new Uint8Array(binary.length);
    for (let i = 0; i < binary.length; i++) {
      bytes[i] = binary.charCodeAt(i);
    }
    return Promise.resolve(bytes.buffer);
  }
  return fetch(url).then((r) => r.arrayBuffer());
}

function loadAtlasTexture(url) {
  return new Promise((resolve) => {
    texLoader.load(
      url,
      (tex) => {
        // glTF UV origin is top-left, so flipY MUST be false!
        tex.flipY = false;
        tex.colorSpace = THREE.SRGBColorSpace;
        tex.magFilter = THREE.LinearFilter;
        tex.minFilter = THREE.LinearMipmapLinearFilter;
        tex.needsUpdate = true;
        resolve(tex);
      },
      undefined,
      () => resolve(null)
    );
  });
}

function normalizeAndPrepare(root, atlasTex) {
  root.traverse((obj) => {
    if (obj.isMesh) {
      obj.castShadow = true;
      obj.receiveShadow = true;
      obj.material = new THREE.MeshStandardMaterial({
        map: atlasTex || null,
        color: 0xffffff,
        roughness: 0.72,
        metalness: 0.04,
        side: THREE.DoubleSide
      });
    }
  });
  return root;
}

export function preloadModels() {
  if (loadPromise) return loadPromise;
  loadPromise = (async () => {
    const [cityTex, platTex] = await Promise.all([
      loadAtlasTexture(cityColormapUrl),
      loadAtlasTexture(platColormapUrl)
    ]);
    atlases.city = cityTex;
    atlases.plat = platTex;

    const entries = Object.entries(MODEL_DEFS);
    await Promise.all(
      entries.map(async ([key, def]) => {
        try {
          const buf = await dataUrlToArrayBuffer(def.url);
          const gltf = await new Promise((resolve, reject) => {
            loader.parse(buf, '', resolve, reject);
          });
          cache[key] = normalizeAndPrepare(gltf.scene, atlases[def.atlas]);
        } catch (err) {
          console.warn('[modelLibrary] Failed to load', key, err);
          cache[key] = null;
        }
      })
    );
    return cache;
  })();
  return loadPromise;
}

export function getModelClone(key, targetHeight = null, tintHex = null) {
  const src = cache[key];
  if (!src) return null;
  const clone = src.clone(true);

  if (tintHex !== null && tintHex !== undefined) {
    const tint = new THREE.Color(tintHex);
    clone.traverse((obj) => {
      if (obj.isMesh && obj.material) {
        obj.material = obj.material.clone();
        // Gently blend tint with pure white so Kenney's vibrant atlas colors always shine through!
        obj.material.color.setHex(0xffffff).lerp(tint, 0.25);
      }
    });
  }

  if (targetHeight !== null && targetHeight > 0) {
    const box = new THREE.Box3().setFromObject(clone);
    const size = new THREE.Vector3();
    box.getSize(size);
    if (size.y > 0.001) {
      const s = targetHeight / size.y;
      clone.scale.setScalar(s);
    }
    clone.updateMatrixWorld(true);
    box.setFromObject(clone);
    const center = new THREE.Vector3();
    box.getCenter(center);
    box.getSize(size);
    clone.position.x -= center.x;
    clone.position.z -= center.z;
    clone.position.y -= box.min.y;
    clone.userData.size = size;
  }

  return clone;
}
