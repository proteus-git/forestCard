                                                                                     

const CARD_DEFS                          = {
  berrycchi: {
    id: 'berrycchi',
    kind: 'creature',
    name: 'ベリーっち',
    spriteKey: 'berrycchi',
    hp: 60,
    isKirakira: false,
    points: 1,
    accentColor: 0xe85d75,
    cardBgColor: 0xfff3f5,
    attacks: [
      { name: 'ベリーぽん', cost: 1, damage: 20, animType: 'berry' },
    ],
  },
  donguriboya: {
    id: 'donguriboya',
    kind: 'creature',
    name: 'どんぐりぼーや',
    spriteKey: 'donguriboya',
    hp: 70,
    isKirakira: false,
    points: 1,
    accentColor: 0xb6763c,
    cardBgColor: 0xfff8ed,
    attacks: [
      { name: 'ころころ', cost: 1, damage: 20, animType: 'roll' },
      { name: 'どんぐりパンチ', cost: 2, damage: 40, animType: 'punch' },
    ],
  },
  kinokopyon: {
    id: 'kinokopyon',
    kind: 'creature',
    name: 'きのこぴょん',
    spriteKey: 'kinokopyon',
    hp: 60,
    isKirakira: false,
    points: 1,
    accentColor: 0xd94f4f,
    cardBgColor: 0xfff4f0,
    attacks: [
      { name: 'ぽよんジャンプ', cost: 1, damage: 30, animType: 'jump' },
    ],
  },
  mitsubachan: {
    id: 'mitsubachan',
    kind: 'creature',
    name: 'みつばちゃん',
    spriteKey: 'mitsubachan',
    hp: 60,
    isKirakira: false,
    points: 1,
    accentColor: 0x4ca95c,
    cardBgColor: 0xf1fcef,
    attacks: [
      { name: 'はっぱかぜ', cost: 1, damage: 20, animType: 'leaf_wind', healSelf: 10, desc: 'HP10かいふく' },
    ],
  },
  ohisamamaru: {
    id: 'ohisamamaru',
    kind: 'creature',
    name: 'おひさままる',
    spriteKey: 'ohisamamaru',
    hp: 70,
    isKirakira: false,
    points: 1,
    accentColor: 0xe69f1e,
    cardBgColor: 0xfffbe8,
    attacks: [
      { name: 'ぴかぴか', cost: 1, damage: 30, animType: 'sparkle' },
      { name: 'おひさまパワー', cost: 2, damage: 50, animType: 'sunbeam' },
    ],
  },
  kirakira_berrycchi: {
    id: 'kirakira_berrycchi',
    kind: 'creature',
    name: 'キラキラ ベリーっち',
    spriteKey: 'kirakira_berrycchi',
    hp: 110,
    isKirakira: true,
    points: 2,
    evolvesFrom: 'berrycchi',
    accentColor: 0xf59f00,
    cardBgColor: 0xfff5d6,
    attacks: [
      { name: 'スターベリー', cost: 1, damage: 40, animType: 'berry', isMega: true },
      { name: 'キラキラアタック', cost: 2, damage: 60, animType: 'sparkle', isMega: true },
    ],
  },
  kirakira_ohisamamaru: {
    id: 'kirakira_ohisamamaru',
    kind: 'creature',
    name: 'キラキラ おひさままる',
    spriteKey: 'kirakira_ohisamamaru',
    hp: 120,
    isKirakira: true,
    points: 2,
    evolvesFrom: 'ohisamamaru',
    accentColor: 0xf08c00,
    cardBgColor: 0xfff6cf,
    attacks: [
      { name: 'ひかりビーム', cost: 1, damage: 40, animType: 'sunbeam' },
      { name: 'サンシャイン', cost: 2, damage: 70, animType: 'sunbeam', isMega: true },
    ],
  },
  tanpopon: {
    id: 'tanpopon',
    kind: 'creature',
    name: 'たんぽぽん',
    spriteKey: 'tanpopon',
    hp: 60,
    isKirakira: false,
    points: 1,
    accentColor: 0xebba26,
    cardBgColor: 0xfffce6,
    attacks: [
      { name: 'わたげふわり', cost: 1, damage: 20, animType: 'leaf_wind' },
      { name: 'たんぽぽパワー', cost: 2, damage: 40, animType: 'sparkle' },
    ],
  },
  shizukurin: {
    id: 'shizukurin',
    kind: 'creature',
    name: 'しずくりん',
    spriteKey: 'shizukurin',
    hp: 70,
    isKirakira: false,
    points: 1,
    accentColor: 0x4aa3df,
    cardBgColor: 0xedf8ff,
    attacks: [
      { name: 'しずくぽちゃん', cost: 1, damage: 20, animType: 'berry', healSelf: 10, desc: 'HP10かいふく' },
      { name: 'あまつゆジャンプ', cost: 2, damage: 40, animType: 'jump' },
    ],
  },
  hanapoko: {
    id: 'hanapoko',
    kind: 'creature',
    name: 'はなぽこ',
    spriteKey: 'hanapoko',
    hp: 60,
    isKirakira: false,
    points: 1,
    accentColor: 0xe86fa8,
    cardBgColor: 0xfff0f7,
    attacks: [
      { name: 'はなびらダンス', cost: 1, damage: 30, animType: 'sparkle' },
    ],
  },
  giant_apple: {
    id: 'giant_apple',
    kind: 'fruit',
    name: 'おおきな りんご',
    spriteKey: 'giant_apple',
    heal: 30,
    maxHpBonus: 0,
    attackBonus: 10,
    accentColor: 0xe04848,
    cardBgColor: 0xfff0f0,
    shortDesc: 'HP+30・つよさ+10',
  },
  sweet_melon: {
    id: 'sweet_melon',
    kind: 'fruit',
    name: 'あまい メロン',
    spriteKey: 'sweet_melon',
    heal: 20,
    maxHpBonus: 20,
    attackBonus: 10,
    accentColor: 0x51a854,
    cardBgColor: 0xf0fcf0,
    shortDesc: 'HPふえる・つよさ+10',
  },
  rainbow_nectar: {
    id: 'rainbow_nectar',
    kind: 'helper',
    name: 'にじいろ みつ',
    spriteKey: 'rainbow_nectar',
    drawCount: 2,
    accentColor: 0x7b6ce0,
    cardBgColor: 0xf4f0ff,
    shortDesc: 'カードを 2まい ひく',
  },
};

/**
 * 20-card pre-built deck (max 2 copies of any card, 0 energy cards, 14 creatures including
 * 10 basics across all 8 basic creatures + 4 kirakira evolutions, plus 6 fruit/helper cards).
 */
const DECK_RECIPE           = [
  'berrycchi', 'berrycchi',
  'ohisamamaru', 'ohisamamaru',
  'donguriboya',
  'kinokopyon',
  'mitsubachan',
  'tanpopon',
  'shizukurin',
  'hanapoko',
  'kirakira_berrycchi', 'kirakira_berrycchi',
  'kirakira_ohisamamaru', 'kirakira_ohisamamaru',
  'giant_apple', 'giant_apple',
  'sweet_melon', 'sweet_melon',
  'rainbow_nectar', 'rainbow_nectar',
];

let uidCounter = 1;

function createShuffledDeck(ownerPrefix        )                 {
  const deck                 = DECK_RECIPE.map((id) => ({
    uid: `${ownerPrefix}_${id}_${uidCounter++}`,
    def: CARD_DEFS[id],
  }));
  // Fisher-Yates shuffle
  for (let i = deck.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [deck[i], deck[j]] = [deck[j], deck[i]];
  }
  return deck;
}

/**
 * Draws the opening 5-card hand, guaranteeing at least 1 basic creature ("なかま").
 */
function drawOpeningHand(deck                )                 {
  const hasBasic = (cards                ) =>
    cards.some((c) => c.def.kind === 'creature' && !c.def.isKirakira);

  for (let attempt = 0; attempt < 20; attempt++) {
    const hand = deck.slice(0, 5);
    if (hasBasic(hand)) {
      deck.splice(0, 5);
      return hand;
    }
    // Re-shuffle and try again
    for (let i = deck.length - 1; i > 0; i--) {
      const j = Math.floor(Math.random() * (i + 1));
      [deck[i], deck[j]] = [deck[j], deck[i]];
    }
  }

  // Deterministic fallback: ensure first basic creature is in the top 5
  const basicIdx = deck.findIndex((c) => c.def.kind === 'creature' && !c.def.isKirakira);
  if (basicIdx > 0) {
    const [basic] = deck.splice(basicIdx, 1);
    deck.unshift(basic);
  }
  return deck.splice(0, 5);
}

function createFieldCreature(card              , turnNumber        )                {
  const def = card.def                   ;
  return {
    uid: card.uid,
    def,
    hp: def.hp,
    maxHp: def.hp,
    energy: 0,
    bonusAttack: 0,
    fruitCount: 0,
    playedOnTurn: turnNumber,
  };
}
