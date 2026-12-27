// Real CC0 Voodoo-style hyper-casual 3D assets from Kenney.nl (2025 releases):
// - City Kit Suburban v2.0 (building-type-a..h, tree-large, tree-small, planter, fence-low)
// - City Kit Commercial v2.1 (building-a..e, building-skyscraper-a/b)
// - Starter Kit City Builder (pavement-fountain) & 3D Platformer (cloud)
// Bundled 100% offline with their real color-variation atlas textures!
import * as THREE from 'three';
import { GLTFLoader } from 'three/examples/jsm/loaders/GLTFLoader.js';

// Color-variation atlas PNGs
import subBaseUrl from './assets/models/voodoo/textures/suburban_base.png';
import subWarmUrl from './assets/models/voodoo/textures/suburban_warm.png';
import subBlueUrl from './assets/models/voodoo/textures/suburban_blue.png';
import comBaseUrl from './assets/models/voodoo/textures/commercial_base.png';
import comCreamUrl from './assets/models/voodoo/textures/commercial_cream.png';
import comWarmUrl from './assets/models/voodoo/textures/commercial_warm.png';
import cityLegacyUrl from './assets/models/textures/city_colormap.png';
import platLegacyUrl from './assets/models/textures/plat_colormap.png';

// Suburban v2.0 GLBs
import subAUrl from './assets/models/voodoo/suburban/building-type-a.glb?url';
import subBUrl from './assets/models/voodoo/suburban/building-type-b.glb?url';
import subCUrl from './assets/models/voodoo/suburban/building-type-c.glb?url';
import subEUrl from './assets/models/voodoo/suburban/building-type-e.glb?url';
import subFUrl from './assets/models/voodoo/suburban/building-type-f.glb?url';
import subGUrl from './assets/models/voodoo/suburban/building-type-g.glb?url';
import subHUrl from './assets/models/voodoo/suburban/building-type-h.glb?url';
import subTreeLUrl from './assets/models/voodoo/suburban/tree-large.glb?url';
import subTreeSUrl from './assets/models/voodoo/suburban/tree-small.glb?url';
import subPlanterUrl from './assets/models/voodoo/suburban/planter.glb?url';
import subFenceUrl from './assets/models/voodoo/suburban/fence-low.glb?url';

// Commercial v2.1 GLBs
import comAUrl from './assets/models/voodoo/commercial/building-a.glb?url';
import comBUrl from './assets/models/voodoo/commercial/building-b.glb?url';
import comCUrl from './assets/models/voodoo/commercial/building-c.glb?url';
import comDUrl from './assets/models/voodoo/commercial/building-d.glb?url';
import comEUrl from './assets/models/voodoo/commercial/building-e.glb?url';
import comSkyAUrl from './assets/models/voodoo/commercial/building-skyscraper-a.glb?url';
import comSkyBUrl from './assets/models/voodoo/commercial/building-skyscraper-b.glb?url';

// Extra fountain & cloud
import fountainUrl from './assets/models/pavement-fountain.glb?url';
import cloudUrl from './assets/models/cloud.glb?url';

const ATLAS_URLS = {
  subBase: subBaseUrl,
  subWarm: subWarmUrl,
  subBlue: subBlueUrl,
  comBase: comBaseUrl,
  comCream: comCreamUrl,
  comWarm: comWarmUrl,
  cityLegacy: cityLegacyUrl,
  platLegacy: platLegacyUrl
};

const MODEL_DEFS = {
  subA: { url: subAUrl, atlas: 'subWarm' },
  subB: { url: subBUrl, atlas: 'subBlue' },
  subC: { url: subCUrl, atlas: 'subWarm' },
  subE: { url: subEUrl, atlas: 'subBase' },
  subF: { url: subFUrl, atlas: 'subWarm' },
  subG: { url: subGUrl, atlas: 'subBlue' },
  subH: { url: subHUrl, atlas: 'subWarm' },
  treeLarge: { url: subTreeLUrl, atlas: 'subBase' },
  treeSmall: { url: subTreeSUrl, atlas: 'subWarm' },
  planter: { url: subPlanterUrl, atlas: 'subWarm' },
  fenceLow: { url: subFenceUrl, atlas: 'subWarm' },

  comA: { url: comAUrl, atlas: 'comCream' },
  comB: { url: comBUrl, atlas: 'comWarm' },
  comC: { url: comCUrl, atlas: 'comCream' },
  comD: { url: comDUrl, atlas: 'comBase' },
  comE: { url: comEUrl, atlas: 'comWarm' },
  skyA: { url: comSkyAUrl, atlas: 'comCream' },
  skyB: { url: comSkyBUrl, atlas: 'comBase' },

  fountain: { url: fountainUrl, atlas: 'cityLegacy' },
  cloud: { url: cloudUrl, atlas: 'platLegacy' }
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
        roughness: 0.62,
        metalness: 0.03,
        side: THREE.DoubleSide
      });
    }
  });
  return root;
}

export function preloadModels() {
  if (loadPromise) return loadPromise;
  loadPromise = (async () => {
    const atlasEntries = await Promise.all(
      Object.entries(ATLAS_URLS).map(async ([k, u]) => [k, await loadAtlasTexture(u)])
    );
    atlasEntries.forEach(([k, t]) => {
      atlases[k] = t;
    });

    await Promise.all(
      Object.entries(MODEL_DEFS).map(async ([key, def]) => {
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

export function getModelClone(key, targetHeight = null, tintHex = null, atlasOverride = null) {
  const src = cache[key];
  if (!src) return null;
  const clone = src.clone(true);

  const overrideTex = atlasOverride ? atlases[atlasOverride] : null;
  clone.traverse((obj) => {
    if (obj.isMesh && obj.material) {
      obj.material = obj.material.clone();
      if (overrideTex) obj.material.map = overrideTex;
      if (tintHex !== null && tintHex !== undefined) {
        const tint = new THREE.Color(tintHex);
        obj.material.color.setHex(0xffffff).lerp(tint, 0.14);
      }
    }
  });

  if (targetHeight !== null && targetHeight > 0) {
    const box = new THREE.Box3().setFromObject(clone);
    const size = new THREE.Vector3();
    box.getSize(size);
    if (size.y > 0.001) {
      clone.scale.setScalar(targetHeight / size.y);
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
