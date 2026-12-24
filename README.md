# COLOSSE — *Ta foule devient un géant vivant*

[![Android](https://img.shields.io/badge/Android-APK-3DDC84)](https://github.com/raylix2-hue/colosse-game/raw/main/COLOSSE.apk)

## 🔗 Liens

- **Dépôt GitHub** : https://github.com/raylix2-hue/colosse-game
- **Télécharger l'APK Android (v3.0)** : https://github.com/raylix2-hue/colosse-game/raw/main/COLOSSE.apk

## 📲 Installer sur Android

1. Ouvre le lien de l'APK ci-dessus sur ton téléphone et télécharge le fichier.
2. Ouvre `COLOSSE.apk`. Android te demande d'autoriser l'installation depuis cette source : accepte.
3. Appuie sur **Installer**, puis lance **COLOSSE**.

La v3.0 s'installe par-dessus la v2.0 et garde ta progression.

## 🎮 Commandes

| Phase | Geste |
|---|---|
| Course | Glisser le doigt à gauche ou à droite |
| Mur ou rivière | Glisser le doigt vers l'avant (comme un scroll) |
| Boss | Taper très vite |
| Immeubles | Taper pour accélérer et détruire |
| Clavier (web) | Flèches ou `Q`/`D` pour bouger, `Espace` pour frapper |

Jeu mobile hyper-casual 3D (portrait, en français), inspiré du jeu créé par Claude dans la vidéo d'Aywen (https://youtu.be/4DoaH3PeLIM). Il fonctionne dans le navigateur (Three.js) et s'installe sur Android sous forme d'APK (WebView).

## Le concept

1. **Course** : tu fais glisser le doigt à gauche/droite pour guider ta foule bleue dans la rue. Elle ramasse des recrues grises et passe des portails (`+14`, `×2`, `-6`, `÷2`). Elle évite ou affronte les foules rouges.
2. **Murs et rivières** : devant un mur de briques ou une rivière, la foule devient un **géant**. Tu fais glisser le doigt **vers l'avant** (comme un scroll) pour le frapper ou sauter par-dessus. Il faut assez de troupes, sinon tu perds.
3. **Boss de Noël** : le combat commence tout de suite dans l'arène cerclée de rouge. Tu **tapotes** pour enchaîner les coups (crochet, uppercut, double smash). Le boss riposte. Une barre de tir à la corde bleu/rouge montre qui gagne.
4. **Rampage d'immeubles** : après le boss, une avenue d'immeubles de plus en plus hauts t'attend, de `2,5 m` (kiosque) à `45 m` (gratte-ciel). Tu tapotes pour les raser. La taille détruite s'affiche en direct et sur la règle de victoire.
5. **Bonus** : à la fin de chaque niveau, tu choisis **1 carte parmi 3**, tirées au hasard dans **20 améliorations** (renforts, grands bras, casque, aimant, bouclier, critique, second souffle, titan suprême…). Un bouton permet de relancer le tirage (25 pièces). La boutique propose les mêmes 20 bonus et 6 skins.
6. **Carte du monde** : 12 niveaux sur une carte illustrée (générée avec Nano Banana). Chaque niveau apporte une nouvelle mécanique : scies, portails mobiles, marteaux, tonneaux, coffres, rouleaux, tremplins, clé et coffre-fort, vent, météores…

## Lancer le jeu

```bash
npm install
npm run dev        # développement
npm run build      # produit dist/index.html (fichier unique)
npm run preview -- --port 5173 --host 0.0.0.0
```

## Structure

| Fichier | Rôle |
|---|---|
| `src/game.js` | Moteur de jeu 3D : course, géant, boss, immeubles, collisions |
| `src/world.js` | Construction de la ville et de tous les obstacles 3D |
| `src/levels.js` | Les 12 niveaux et leurs positions sur la carte |
| `src/state.js` | Sauvegarde, 20 bonus, skins, récompenses quotidiennes |
| `src/main.js` | Interface : menus, carte, boutique, victoire, tirage de bonus |
| `src/styles.css` | Style cartoon (contours bleu marine, boutons glossy) |
| `src/assets/` | Illustrations (icônes, carte du monde) |
| `android-app/` | Projet Android natif (WebView plein écran, vibrations, partage) |

## Construire l'APK

1. Lance `npm run build`.
2. Copie `dist/index.html` vers `android-app/assets/index.html`.
3. Compile avec les build-tools Android (aapt2, d8, zipalign), puis signe avec `apksigner`. La clé de signature n'est pas dans le dépôt.

## Technologies

Three.js, Vite (vite-plugin-singlefile), JavaScript, Android WebView. Le tout est gratuit, sans serveur.
