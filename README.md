# COLOSSE — *Ta foule devient un géant vivant*

[![Android](https://img.shields.io/badge/Android-APK%20v5.0-3DDC84)](https://github.com/raylix2-hue/colosse-game/raw/main/COLOSSE.apk)

## 🔗 Liens

- **Dépôt GitHub** : https://github.com/raylix2-hue/colosse-game
- **Télécharger l'APK Android (v5.0 Kotlin + Kenney 3D)** : https://github.com/raylix2-hue/colosse-game/raw/main/COLOSSE.apk

## 📲 Installer sur Android

1. Ouvre le lien de l'APK ci-dessus sur ton téléphone et télécharge le fichier.
2. Ouvre `COLOSSE.apk`. Android te demande d'autoriser l'installation depuis cette source : accepte.
3. Appuie sur **Installer**, puis lance **COLOSSE**.

La v5.0 est signée avec la même clé que les versions précédentes : elle s'installe par-dessus et garde ta progression.

## 🆕 Nouveautés v5.0

- **Vrais assets 3D low-poly CC0 (Kenney.nl)** : 13 modèles `.glb` + leurs textures couleur `colormap.png` intégrés hors-ligne (immeubles `building-small-a..d`, `building-garage`, arbres, fontaines, nuages, personnage, pièce, drapeau, brique).
- **Shell Android migré en Kotlin 2.1.0 (`MainActivity.kt`)** : meilleure stabilité, accélération matérielle WebView et **vraies vibrations Android 12+/13+** (`VibratorManager`, `VibrationAttributes.USAGE_TOUCH`, `AudioAttributes.USAGE_GAME` et `performHapticFeedback` sur le thread UI).

## Nouveautés v4.0

- **12 biomes visuels uniques + Niveau 12 Chaos Mix** : chaque niveau a son propre thème 3D (ciel, brouillard, lumière, bâtiments, arbres, toits) et sa mécanique exclusive (`Voies divisées`, `Scies mobiles`, `Portails mouvants`, `Marteaux écraseurs`, `Tonneaux explosifs`, `Portails mystère ? & Coffres`, `Rouleaux épineux`, `Tremplins`, `Clé d'or & Coffre-fort`, `Vent glacé`, `Pluie de météores`). Le **Niveau 12 (Château Chaos)** change dynamiquement de biome en pleine course et enchaîne toutes les mécaniques !
- **24 monuments destructibles après le Boss** : `Kiosque (2,5 m)` → `Maisonnette` → `Villa` → `Haussmann` → `Château d'eau` → `Cathédrale` → `Arc de Triomphe (50 m)` → `Obélisque` → `Pyramide de Verre` → `Gratte-Ciel` → **`Tour Eiffel (330 m)`** → **`Burj Khalifa (828 m)`** → **`Fusée Spatiale (1200 m)`** !
- **Boss vraiment plus durs + Phase d'énervement** : niveaux 1–3 accessibles pour apprendre, puis grosse montée de difficulté à partir du niveau 4. À **50 % de PV**, le Boss s'énerve (aura rouge, secousses, attaques +35 % plus fortes et plus rapides !).
- **Vraie impression de force** : chiffres de dégâts rouges flottants (`+1`, `-X`, `CRIT!`) qui jaillissent autour du boss à chaque tap, compteur **COMBO ×N** dynamique, et Colosse qui grossit avec ta cadence !
- **Vrai Menu Pause** : le bouton `||` fige immédiatement la partie et ouvre un menu Pause complet (**Reprendre**, **Recommencer**, toggles **Son / Musique / Vibrations**, **Accueil**).

## 🎮 Commandes

| Phase | Geste |
|---|---|
| Course | Glisser le doigt à gauche ou à droite |
| Mur ou rivière | Glisser le doigt vers l'avant (comme un scroll) |
| Boss | Taper très vite (enchaîne les combos !) |
| Monuments (24 paliers) | Taper pour accélérer et exploser plus de structures |
| Clavier (web) | Flèches ou `Q`/`D` pour bouger, `Espace` pour frapper |

## Lancer le jeu en local

```bash
npm install
npm run dev        # développement
npm run build      # produit dist/index.html (fichier unique)
npm run preview -- --port 5173 --host 0.0.0.0
```

## Structure

| Fichier | Rôle |
|---|---|
| `src/game.js` | Moteur 3D : course, pause, morphing Chaos, boss + enrage, 24 monuments |
| `src/world.js` | Ville thématique (12 biomes), obstacles 3D et monuments (Tour Eiffel, Arc, Fusée...) |
| `src/levels.js` | Les 12 biomes, 12 niveaux exclusifs et courbe de difficulté |
| `src/state.js` | Sauvegarde, 20 bonus, skins, 24 structures et paliers de hauteur |
| `src/main.js` | Interface : menus, Pause, dégâts flottants, carte du monde, boutique, tirage 3/20 |
| `src/styles.css` | Style cartoon (contours bleu marine, boutons glossy) |
| `android-app/` | Projet Android natif (WebView plein écran, vibrations, partage) |
