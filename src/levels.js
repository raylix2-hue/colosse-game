// 12 non-linear, genuinely challenging progressive levels where EVERY level introduces a new mechanic,
// mapped onto the winding stone path of our Nano Banana illustrated World Map!

export const LEVELS = [
  {
    id: 1,
    name: 'Village Côtier',
    newFeature: 'Voies divisées & Murs de briques',
    mapPos: { x: 56, y: 91 },
    length: 195,
    bossHp: 24,
    bossName: 'Garde Noël',
    coinReward: 43,
    startTroops: 12,
    events: [
      { z: 22, type: 'recruits', x: 1.8, count: 6 },
      { z: 34, type: 'divider', length: 18 },
      { z: 34, type: 'recruits', x: -2.1, count: 9 },
      { z: 42, type: 'enemies', x: -2.1, count: 5 },
      { z: 60, type: 'wall', hp: 18 },
      { z: 88, type: 'gates', left: { op: 'x', val: 2 }, right: { op: '-', val: 6 } },
      { z: 118, type: 'enemies', x: 1.2, count: 12 },
      { z: 144, type: 'recruits', x: -1.8, count: 8 },
      { z: 164, type: 'enemies', x: 0, count: 14 }
    ]
  },
  {
    id: 2,
    name: 'Place Fontaine',
    newFeature: 'NOUVEAU : Scies Circulaires Mobiles !',
    mapPos: { x: 33, y: 82 },
    length: 215,
    bossHp: 38,
    bossName: 'Scieur Noël',
    coinReward: 55,
    startTroops: 12,
    events: [
      { z: 22, type: 'recruits', x: -1.7, count: 8 },
      { z: 42, type: 'saw', speed: 3.4, range: 3.2, dmg: 7 },
      { z: 64, type: 'gates', left: { op: '+', val: 14 }, right: { op: 'x', val: 2 } },
      { z: 90, type: 'saw', speed: -4.0, range: 3.3, dmg: 8 },
      { z: 112, type: 'wall', hp: 28 },
      { z: 138, type: 'recruits', x: 2.0, count: 10 },
      { z: 158, type: 'saw', speed: 4.3, range: 3.4, dmg: 9 },
      { z: 180, type: 'enemies', x: 0, count: 16 }
    ]
  },
  {
    id: 3,
    name: 'Carrefour Double',
    newFeature: 'NOUVEAU : Portails Mouvants & Fosse +40 !',
    mapPos: { x: 56, y: 73 },
    length: 225,
    bossHp: 54,
    bossName: 'Sentinelle Noël',
    coinReward: 68,
    startTroops: 13,
    events: [
      { z: 24, type: 'recruits', x: 1.6, count: 9 },
      { z: 48, type: 'moving_gate', cfg: { op: 'x', val: 2 }, speed: 3.2 },
      { z: 76, type: 'pit', cost: 12, reward: 40 },
      { z: 104, type: 'saw', speed: 3.8, range: 3.3, dmg: 10 },
      { z: 126, type: 'wall', hp: 38 },
      { z: 154, type: 'moving_gate', cfg: { op: '-', val: 14 }, speed: -3.8 },
      { z: 174, type: 'recruits', x: -1.9, count: 12 },
      { z: 194, type: 'enemies', x: 0.4, count: 20 }
    ]
  },
  {
    id: 4,
    name: 'Chantier des Grues',
    newFeature: 'NOUVEAU : Marteaux Écraseurs Géants !',
    mapPos: { x: 35, y: 63 },
    length: 240,
    bossHp: 72,
    bossName: 'Contremaître Noël',
    coinReward: 82,
    startTroops: 14,
    events: [
      { z: 22, type: 'gates', left: { op: '+', val: 14 }, right: { op: '-', val: 8 } },
      { z: 48, type: 'hammer', side: -1, period: 1.7, phase: 0, dmg: 12 },
      { z: 66, type: 'hammer', side: 1, period: 1.7, phase: 0.85, dmg: 12 },
      { z: 88, type: 'recruits', x: -2.0, count: 12 },
      { z: 112, type: 'wall', hp: 44 },
      { z: 140, type: 'divider', length: 24 },
      { z: 144, type: 'saw', speed: 3.6, range: 3.0, dmg: 11 },
      { z: 168, type: 'moving_gate', cfg: { op: 'x', val: 2 }, speed: 3.6 },
      { z: 192, type: 'hammer', side: -1, period: 1.5, phase: 0.3, dmg: 14 },
      { z: 212, type: 'enemies', x: 0, count: 24 }
    ]
  },
  {
    id: 5,
    name: 'Usine Rouge',
    newFeature: 'NOUVEAU : Tonneaux Explosifs & Rivière !',
    mapPos: { x: 56, y: 54 },
    length: 250,
    bossHp: 90,
    bossName: 'Artilleur Noël',
    coinReward: 98,
    startTroops: 14,
    events: [
      { z: 22, type: 'recruits', x: -1.6, count: 10 },
      { z: 50, type: 'barrel_spawner', x: -1.6, dmg: 12 },
      { z: 68, type: 'barrel_spawner', x: 1.6, dmg: 12 },
      { z: 88, type: 'gates', left: { op: 'x', val: 2 }, right: { op: '/', val: 2 } },
      { z: 116, type: 'river', minTroops: 22 },
      { z: 150, type: 'barrel_spawner', x: 0, dmg: 14 },
      { z: 170, type: 'wall', hp: 52 },
      { z: 198, type: 'recruits', x: 2.0, count: 14 },
      { z: 220, type: 'enemies', x: -0.6, count: 26 }
    ]
  },
  {
    id: 6,
    name: 'Pont de Pierre',
    newFeature: 'NOUVEAU : Coffres d’Or & Portails "?" !',
    mapPos: { x: 47, y: 46 },
    length: 260,
    bossHp: 110,
    bossName: ' Banquier Noël',
    coinReward: 115,
    startTroops: 15,
    events: [
      { z: 24, type: 'mystery_gates', left: { op: 'x', val: 2 }, right: { op: '-', val: 8 } },
      { z: 50, type: 'divider', length: 22 },
      { z: 54, type: 'chest', x: 2.2, coins: 40 },
      { z: 54, type: 'saw', speed: 3.5, range: 3.2, dmg: 12 },
      { z: 82, type: 'pit', cost: 16, reward: 45 },
      { z: 114, type: 'wall', hp: 60 },
      { z: 144, type: 'chest', x: -2.2, coins: 45 },
      { z: 148, type: 'hammer', side: 1, period: 1.5, phase: 0.2, dmg: 15 },
      { z: 178, type: 'mystery_gates', left: { op: '+', val: 28 }, right: { op: 'x', val: 2 } },
      { z: 208, type: 'enemies', x: 1.0, count: 28 },
      { z: 232, type: 'saw', speed: -4.4, range: 3.4, dmg: 13 }
    ]
  },
  {
    id: 7,
    name: 'Quai des Bateaux',
    newFeature: 'NOUVEAU : Rouleaux Épineux en Chicane !',
    mapPos: { x: 27, y: 41 },
    length: 270,
    bossHp: 132,
    bossName: 'Amiral Noël',
    coinReward: 135,
    startTroops: 16,
    events: [
      { z: 24, type: 'recruits', x: 1.7, count: 12 },
      { z: 46, type: 'roller', side: -1, dmg: 15 },
      { z: 66, type: 'roller', side: 1, dmg: 15 },
      { z: 88, type: 'moving_gate', cfg: { op: 'x', val: 2 }, speed: 3.8 },
      { z: 116, type: 'wall', hp: 68 },
      { z: 144, type: 'roller', side: -1, dmg: 16 },
      { z: 162, type: 'chest', x: -2.1, coins: 50 },
      { z: 180, type: 'gates', left: { op: '/', val: 2 }, right: { op: '+', val: 32 } },
      { z: 210, type: 'barrel_spawner', x: 1.2, dmg: 15 },
      { z: 236, type: 'enemies', x: 0, count: 32 }
    ]
  },
  {
    id: 8,
    name: 'Arche du Canal',
    newFeature: 'NOUVEAU : Tremplins Sauteurs au-dessus du Vide !',
    mapPos: { x: 77, y: 36 },
    length: 280,
    bossHp: 156,
    bossName: 'Acrobate Noël',
    coinReward: 155,
    startTroops: 16,
    events: [
      { z: 24, type: 'gates', left: { op: '+', val: 18 }, right: { op: 'x', val: 2 } },
      { z: 54, type: 'jump_pad', x: -1.6, abyssZ: 64 },
      { z: 92, type: 'recruits', x: 1.8, count: 14 },
      { z: 118, type: 'wall', hp: 74 },
      { z: 148, type: 'jump_pad', x: 1.6, abyssZ: 158 },
      { z: 186, type: 'saw', speed: 4.5, range: 3.4, dmg: 15 },
      { z: 208, type: 'moving_gate', cfg: { op: 'x', val: 2 }, speed: -4.0 },
      { z: 242, type: 'enemies', x: 0, count: 36 }
    ]
  },
  {
    id: 9,
    name: 'Route de la Falaise',
    newFeature: 'NOUVEAU : Clé d’Or & Coffre-Portail ×3 !',
    mapPos: { x: 58, y: 28 },
    length: 290,
    bossHp: 184,
    bossName: 'Gardien des Clés',
    coinReward: 180,
    startTroops: 18,
    events: [
      { z: 24, type: 'recruits', x: -1.8, count: 12 },
      { z: 48, type: 'divider', length: 24 },
      { z: 54, type: 'key', x: 2.1 },
      { z: 56, type: 'saw', speed: 3.8, range: 3.1, dmg: 14 },
      { z: 88, type: 'vault_gate', bonusMult: 3, penaltyLoss: 18 },
      { z: 120, type: 'wall', hp: 86 },
      { z: 150, type: 'roller', side: 1, dmg: 18 },
      { z: 174, type: 'pit', cost: 20, reward: 52 },
      { z: 208, type: 'hammer', side: -1, period: 1.45, phase: 0.1, dmg: 18 },
      { z: 232, type: 'barrel_spawner', x: -1.3, dmg: 16 },
      { z: 256, type: 'enemies', x: 0, count: 40 }
    ]
  },
  {
    id: 10,
    name: 'Remparts Enneigés',
    newFeature: 'NOUVEAU : Rafales de Vent Glacé & Double Mur !',
    mapPos: { x: 35, y: 22 },
    length: 300,
    bossHp: 215,
    bossName: 'Yéti de Noël',
    coinReward: 210,
    startTroops: 18,
    events: [
      { z: 24, type: 'gates', left: { op: 'x', val: 2 }, right: { op: '+', val: 22 } },
      { z: 54, type: 'wind_zone', dir: 1, force: 3.6, length: 24 },
      { z: 62, type: 'roller', side: -1, dmg: 18 },
      { z: 94, type: 'wall', hp: 72 },
      { z: 124, type: 'recruits', x: 1.8, count: 16 },
      { z: 152, type: 'wind_zone', dir: -1, force: 3.8, length: 24 },
      { z: 160, type: 'saw', speed: 4.5, range: 3.4, dmg: 16 },
      { z: 190, type: 'moving_gate', cfg: { op: 'x', val: 2 }, speed: 4.2 },
      { z: 224, type: 'wall', hp: 98 },
      { z: 260, type: 'enemies', x: 0, count: 44 }
    ]
  },
  {
    id: 11,
    name: 'Cour des Sapins',
    newFeature: 'NOUVEAU : Pluie de Météores du Boss !',
    mapPos: { x: 51, y: 15 },
    length: 310,
    bossHp: 250,
    bossName: 'Seigneur Boréal',
    coinReward: 250,
    startTroops: 20,
    events: [
      { z: 24, type: 'mystery_gates', left: { op: 'x', val: 2 }, right: { op: '+', val: 25 } },
      { z: 52, type: 'meteor', x: -1.4, dmg: 18 },
      { z: 76, type: 'meteor', x: 1.5, dmg: 18 },
      { z: 98, type: 'jump_pad', x: 0, abyssZ: 108 },
      { z: 136, type: 'wall', hp: 94 },
      { z: 164, type: 'meteor', x: 0, dmg: 20 },
      { z: 186, type: 'pit', cost: 22, reward: 58 },
      { z: 218, type: 'moving_gate', cfg: { op: 'x', val: 2 }, speed: -4.4 },
      { z: 246, type: 'meteor', x: -1.2, dmg: 20 },
      { z: 272, type: 'enemies', x: 0, count: 48 }
    ]
  },
  {
    id: 12,
    name: 'Château Père Colosse',
    newFeature: 'CITADELLE FINALE : L’Épreuve Ultime !',
    mapPos: { x: 62, y: 7 },
    length: 325,
    bossHp: 310,
    bossName: 'Empereur Noël',
    coinReward: 350,
    startTroops: 22,
    events: [
      { z: 24, type: 'gates', left: { op: 'x', val: 2 }, right: { op: '+', val: 28 } },
      { z: 50, type: 'key', x: -2.2 },
      { z: 52, type: 'saw', speed: 4.6, range: 3.4, dmg: 18 },
      { z: 82, type: 'vault_gate', bonusMult: 3, penaltyLoss: 22 },
      { z: 112, type: 'wall', hp: 105 },
      { z: 140, type: 'jump_pad', x: 1.5, abyssZ: 150 },
      { z: 178, type: 'meteor', x: -1.3, dmg: 22 },
      { z: 200, type: 'hammer', side: 1, period: 1.4, phase: 0.4, dmg: 20 },
      { z: 224, type: 'chest', x: 2.0, coins: 80 },
      { z: 248, type: 'wall', hp: 135 },
      { z: 284, type: 'enemies', x: 0, count: 55 }
    ]
  }
];

export function getLevel(id) {
  return LEVELS.find((l) => l.id === id) || LEVELS[0];
}
