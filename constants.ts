import { Pokemon, ElementType, EvolutionStage, Move } from './types';

// Helper to construct PokeAPI URLs
export const getFrontSprite = (id: number) => `https://raw.githubusercontent.com/PokeAPI/sprites/master/sprites/pokemon/${id}.png`;
export const getBackSprite = (id: number) => `https://raw.githubusercontent.com/PokeAPI/sprites/master/sprites/pokemon/back/${id}.png`;

// UI Configuration for Types
export const TYPE_CONFIG: Record<string, { bg: string, border: string, icon: string, text: string, label: string }> = {
  [ElementType.Fire]: { 
    bg: 'bg-gradient-to-br from-orange-500 to-red-600', 
    border: 'border-orange-700',
    icon: '🔥',
    text: 'text-orange-100',
    label: '火系'
  },
  [ElementType.Water]: { 
    bg: 'bg-gradient-to-br from-blue-500 to-blue-700', 
    border: 'border-blue-800',
    icon: '💧',
    text: 'text-blue-100',
    label: '水系'
  },
  [ElementType.Grass]: { 
    bg: 'bg-gradient-to-br from-green-500 to-emerald-600', 
    border: 'border-green-800',
    icon: '🌿',
    text: 'text-green-100',
    label: '草系'
  },
  [ElementType.Electric]: { 
    bg: 'bg-gradient-to-br from-yellow-400 to-amber-500', 
    border: 'border-yellow-700',
    icon: '⚡',
    text: 'text-yellow-900',
    label: '电系'
  },
  [ElementType.Normal]: { 
    bg: 'bg-gradient-to-br from-stone-400 to-stone-500', 
    border: 'border-stone-600',
    icon: '⚪',
    text: 'text-stone-100',
    label: '一般系'
  },
  [ElementType.Psychic]: { 
    bg: 'bg-gradient-to-br from-pink-500 to-purple-600', 
    border: 'border-pink-800',
    icon: '🔮',
    text: 'text-purple-100',
    label: '超能系'
  },
};

// Simplified Lookup for our specific 6 types context to ensure gameplay feels right
export const GAME_TYPE_CHART: Record<string, Record<string, number>> = {
  [ElementType.Normal]: {
    [ElementType.Normal]: 1, [ElementType.Fire]: 1, [ElementType.Water]: 1, 
    [ElementType.Grass]: 1, [ElementType.Electric]: 1, [ElementType.Psychic]: 1
  },
  [ElementType.Fire]: {
    [ElementType.Normal]: 1, [ElementType.Fire]: 0.5, [ElementType.Water]: 0.5, 
    [ElementType.Grass]: 2, [ElementType.Electric]: 1, [ElementType.Psychic]: 1
  },
  [ElementType.Water]: {
    [ElementType.Normal]: 1, [ElementType.Fire]: 2, [ElementType.Water]: 0.5, 
    [ElementType.Grass]: 0.5, [ElementType.Electric]: 1, [ElementType.Psychic]: 1
  },
  [ElementType.Grass]: {
    [ElementType.Normal]: 1, [ElementType.Fire]: 0.5, [ElementType.Water]: 2, 
    [ElementType.Grass]: 0.5, [ElementType.Electric]: 1, [ElementType.Psychic]: 1
  },
  [ElementType.Electric]: {
    [ElementType.Normal]: 1, [ElementType.Fire]: 1, [ElementType.Water]: 2, 
    [ElementType.Grass]: 0.5, [ElementType.Electric]: 0.5, [ElementType.Psychic]: 1
  },
  [ElementType.Psychic]: {
    [ElementType.Normal]: 1, [ElementType.Fire]: 1, [ElementType.Water]: 1, 
    [ElementType.Grass]: 1, [ElementType.Electric]: 1, [ElementType.Psychic]: 0.5
  }
};

export const getEffectiveness = (moveType: string, targetType: string): number => {
  const chart = GAME_TYPE_CHART[moveType];
  if (!chart) return 1;
  return chart[targetType] ?? 1;
};

// --- MOVE POOL FOR LEARNING ---
export const MASTER_MOVE_POOL: Record<string, Move[]> = {
  [ElementType.Normal]: [
    { name: '撞击 (Tackle)', type: ElementType.Normal, power: 40 },
    { name: '抓 (Scratch)', type: ElementType.Normal, power: 40 },
    { name: '电光一闪 (Quick Attack)', type: ElementType.Normal, power: 40 },
    { name: '百万吨重拳 (Mega Punch)', type: ElementType.Normal, power: 80 },
    { name: '破坏光线 (Hyper Beam)', type: ElementType.Normal, power: 150 },
    { name: '必杀门牙 (Hyper Fang)', type: ElementType.Normal, power: 80 },
    { name: '泰山压顶 (Body Slam)', type: ElementType.Normal, power: 85 },
    { name: '大声咆哮 (Snarl)', type: ElementType.Normal, power: 55 },
    { name: '瞬间失忆 (Amnesia)', type: ElementType.Psychic, power: 0 }, // Buff move
    { name: '守住 (Protect)', type: ElementType.Normal, power: 0 },
  ],
  [ElementType.Fire]: [
    { name: '火花 (Ember)', type: ElementType.Fire, power: 40 },
    { name: '火焰轮 (Flame Wheel)', type: ElementType.Fire, power: 60 },
    { name: '喷射火焰 (Flamethrower)', type: ElementType.Fire, power: 90 },
    { name: '大字爆炎 (Fire Blast)', type: ElementType.Fire, power: 110 },
    { name: '闪焰冲锋 (Flare Blitz)', type: ElementType.Fire, power: 120 },
    { name: '火焰拳 (Fire Punch)', type: ElementType.Fire, power: 75 },
  ],
  [ElementType.Water]: [
    { name: '水枪 (Water Gun)', type: ElementType.Water, power: 40 },
    { name: '泡沫光线 (Bubble Beam)', type: ElementType.Water, power: 65 },
    { name: '冲浪 (Surf)', type: ElementType.Water, power: 90 },
    { name: '水炮 (Hydro Pump)', type: ElementType.Water, power: 110 },
    { name: '水流尾 (Aqua Tail)', type: ElementType.Water, power: 90 },
    { name: '加农水炮 (Hydro Cannon)', type: ElementType.Water, power: 150 },
  ],
  [ElementType.Grass]: [
    { name: '藤鞭 (Vine Whip)', type: ElementType.Grass, power: 45 },
    { name: '飞叶快刀 (Razor Leaf)', type: ElementType.Grass, power: 55 },
    { name: '能量球 (Energy Ball)', type: ElementType.Grass, power: 90 },
    { name: '日光束 (Solar Beam)', type: ElementType.Grass, power: 120 },
    { name: '疯狂植物 (Frenzy Plant)', type: ElementType.Grass, power: 150 },
    { name: '终极吸取 (Giga Drain)', type: ElementType.Grass, power: 75 },
  ],
  [ElementType.Electric]: [
    { name: '电击 (Thunder Shock)', type: ElementType.Electric, power: 40 },
    { name: '电球 (Electro Ball)', type: ElementType.Electric, power: 60 },
    { name: '十万伏特 (Thunderbolt)', type: ElementType.Electric, power: 90 },
    { name: '打雷 (Thunder)', type: ElementType.Electric, power: 110 },
    { name: '伏特替换 (Volt Switch)', type: ElementType.Electric, power: 70 },
    { name: '雷电拳 (Thunder Punch)', type: ElementType.Electric, power: 75 },
  ],
  [ElementType.Psychic]: [
    { name: '念力 (Confusion)', type: ElementType.Psychic, power: 50 },
    { name: '幻象光线 (Psybeam)', type: ElementType.Psychic, power: 65 },
    { name: '精神强念 (Psychic)', type: ElementType.Psychic, power: 90 },
    { name: '预知未来 (Future Sight)', type: ElementType.Psychic, power: 120 },
    { name: '精神冲击 (Psyshock)', type: ElementType.Psychic, power: 80 },
    { name: '暗影球 (Shadow Ball)', type: ElementType.Psychic, power: 80 },
  ]
};

// Evolution Chains Definitions
const CHAIN_CHARMANDER: EvolutionStage = {
  speciesId: 4, name: '小火龙',
  evolvesTo: [{
    speciesId: 5, name: '火恐龙', trigger: 'Lv. 16',
    evolvesTo: [{ speciesId: 6, name: '喷火龙', trigger: 'Lv. 36' }]
  }]
};

const CHAIN_SQUIRTLE: EvolutionStage = {
  speciesId: 7, name: '杰尼龟',
  evolvesTo: [{
    speciesId: 8, name: '卡咪龟', trigger: 'Lv. 16',
    evolvesTo: [{ speciesId: 9, name: '水箭龟', trigger: 'Lv. 36' }]
  }]
};

const CHAIN_BULBASAUR: EvolutionStage = {
  speciesId: 1, name: '妙蛙种子',
  evolvesTo: [{
    speciesId: 2, name: '妙蛙草', trigger: 'Lv. 16',
    evolvesTo: [{ speciesId: 3, name: '妙蛙花', trigger: 'Lv. 32' }]
  }]
};

const CHAIN_PIKACHU: EvolutionStage = {
  speciesId: 172, name: '皮丘',
  evolvesTo: [{
    speciesId: 25, name: '皮卡丘', trigger: '亲密度',
    evolvesTo: [{ speciesId: 26, name: '雷丘', trigger: '雷之石' }]
  }]
};

const CHAIN_EEVEE: EvolutionStage = {
  speciesId: 133, name: '伊布',
  evolvesTo: [
    { speciesId: 134, name: '水伊布', trigger: '水之石' },
    { speciesId: 135, name: '雷伊布', trigger: '雷之石' },
    { speciesId: 136, name: '火伊布', trigger: '火之石' }
  ]
};

const CHAIN_MACHOP: EvolutionStage = {
  speciesId: 66, name: '腕力',
  evolvesTo: [{
    speciesId: 67, name: '豪力', trigger: 'Lv. 28',
    evolvesTo: [{ speciesId: 68, name: '怪力', trigger: '通信交换' }]
  }]
};

const CHAIN_JIGGLYPUFF: EvolutionStage = {
  speciesId: 174, name: '宝宝丁',
  evolvesTo: [{
    speciesId: 39, name: '胖丁', trigger: '亲密度',
    evolvesTo: [{ speciesId: 40, name: '胖可丁', trigger: '月之石' }]
  }]
};

const CHAIN_GEODUDE: EvolutionStage = {
  speciesId: 74, name: '小拳石',
  evolvesTo: [{
    speciesId: 75, name: '隆隆石', trigger: 'Lv. 25',
    evolvesTo: [{ speciesId: 76, name: '隆隆岩', trigger: '通信交换' }]
  }]
};

const CHAIN_MAGIKARP: EvolutionStage = {
  speciesId: 129, name: '鲤鱼王',
  evolvesTo: [{ speciesId: 130, name: '暴鲤龙', trigger: 'Lv. 20' }]
};

const CHAIN_GASTLY: EvolutionStage = {
  speciesId: 92, name: '鬼斯',
  evolvesTo: [{
    speciesId: 93, name: '鬼斯通', trigger: 'Lv. 25',
    evolvesTo: [{ speciesId: 94, name: '耿鬼', trigger: '通信交换' }]
  }]
};

const CHAIN_MUNCHLAX: EvolutionStage = {
  speciesId: 446, name: '小卡比兽',
  evolvesTo: [{ speciesId: 143, name: '卡比兽', trigger: '亲密度' }]
};

const CHAIN_GROWLITHE: EvolutionStage = {
  speciesId: 58, name: '卡蒂狗',
  evolvesTo: [{ speciesId: 59, name: '风速狗', trigger: '火之石' }]
};

const CHAIN_ODDISH: EvolutionStage = {
  speciesId: 43, name: '走路草',
  evolvesTo: [{
    speciesId: 44, name: '臭臭花', trigger: 'Lv. 21',
    evolvesTo: [{ speciesId: 45, name: '霸王花', trigger: '叶之石' }]
  }]
};

const CHAIN_MEWTWO: EvolutionStage = {
  speciesId: 150, name: '超梦'
};

const DEFAULT_STATS = {
  level: 5,
  xp: 0,
  toNextLevel: 100,
  attack: 15,
  defense: 10
};

export const STARTER_POKEMON: Pokemon[] = [
  {
    id: 4,
    name: '小火龙 (Charmander)',
    type: ElementType.Fire,
    maxHp: 100,
    currentHp: 100,
    spriteFront: getFrontSprite(4),
    spriteBack: getBackSprite(4),
    color: 'bg-orange-500',
    evolutionChain: CHAIN_CHARMANDER,
    moves: [
      { name: '抓 (Scratch)', type: ElementType.Normal, power: 40 },
      { name: '火花 (Ember)', type: ElementType.Fire, power: 40 },
      { name: '火焰牙 (Fire Fang)', type: ElementType.Fire, power: 65 },
      { name: '烟幕 (Smokescreen)', type: ElementType.Normal, power: 0 },
    ],
    ...DEFAULT_STATS
  },
  {
    id: 7,
    name: '杰尼龟 (Squirtle)',
    type: ElementType.Water,
    maxHp: 110,
    currentHp: 110,
    spriteFront: getFrontSprite(7),
    spriteBack: getBackSprite(7),
    color: 'bg-blue-500',
    evolutionChain: CHAIN_SQUIRTLE,
    moves: [
      { name: '撞击 (Tackle)', type: ElementType.Normal, power: 40 },
      { name: '水枪 (Water Gun)', type: ElementType.Water, power: 40 },
      { name: '水之波动 (Water Pulse)', type: ElementType.Water, power: 60 },
      { name: '缩入壳中 (Withdraw)', type: ElementType.Water, power: 0 },
    ],
    ...DEFAULT_STATS
  },
  {
    id: 1,
    name: '妙蛙种子 (Bulbasaur)',
    type: ElementType.Grass,
    maxHp: 120,
    currentHp: 120,
    spriteFront: getFrontSprite(1),
    spriteBack: getBackSprite(1),
    color: 'bg-green-500',
    evolutionChain: CHAIN_BULBASAUR,
    moves: [
      { name: '撞击 (Tackle)', type: ElementType.Normal, power: 40 },
      { name: '藤鞭 (Vine Whip)', type: ElementType.Grass, power: 45 },
      { name: '飞叶快刀 (Razor Leaf)', type: ElementType.Grass, power: 55 },
      { name: '寄生种子 (Leech Seed)', type: ElementType.Grass, power: 10 },
    ],
    ...DEFAULT_STATS
  },
  {
    id: 25,
    name: '皮卡丘 (Pikachu)',
    type: ElementType.Electric,
    maxHp: 90,
    currentHp: 90,
    spriteFront: getFrontSprite(25),
    spriteBack: getBackSprite(25),
    color: 'bg-yellow-500',
    evolutionChain: CHAIN_PIKACHU,
    moves: [
      { name: '电击 (Thunder Shock)', type: ElementType.Electric, power: 40 },
      { name: '电光一闪 (Quick Attack)', type: ElementType.Normal, power: 40 },
      { name: '十万伏特 (Thunderbolt)', type: ElementType.Electric, power: 90 },
      { name: '电磁波 (Thunder Wave)', type: ElementType.Electric, power: 0 },
    ],
    ...DEFAULT_STATS
  },
  {
    id: 133,
    name: '伊布 (Eevee)',
    type: ElementType.Normal,
    maxHp: 100,
    currentHp: 100,
    spriteFront: getFrontSprite(133),
    spriteBack: getBackSprite(133),
    color: 'bg-amber-700',
    evolutionChain: CHAIN_EEVEE,
    moves: [
      { name: '电光一闪 (Quick Attack)', type: ElementType.Normal, power: 40 },
      { name: '咬住 (Bite)', type: ElementType.Normal, power: 60 },
      { name: '舍身冲撞 (Take Down)', type: ElementType.Normal, power: 90 },
      { name: '泼沙 (Sand Attack)', type: ElementType.Normal, power: 0 },
    ],
    ...DEFAULT_STATS
  },
  {
    id: 66,
    name: '腕力 (Machop)',
    type: ElementType.Normal,
    maxHp: 115,
    currentHp: 115,
    spriteFront: getFrontSprite(66),
    spriteBack: getBackSprite(66),
    color: 'bg-gray-500',
    evolutionChain: CHAIN_MACHOP,
    moves: [
      { name: '手刀 (Karate Chop)', type: ElementType.Normal, power: 50 },
      { name: '下盘踢 (Low Kick)', type: ElementType.Normal, power: 50 },
      { name: '地球上投 (Seismic Toss)', type: ElementType.Normal, power: 70 },
      { name: '聚气 (Focus Energy)', type: ElementType.Normal, power: 0 },
    ],
    ...DEFAULT_STATS
  },
  {
    id: 39,
    name: '胖丁 (Jigglypuff)',
    type: ElementType.Normal,
    maxHp: 130,
    currentHp: 130,
    spriteFront: getFrontSprite(39),
    spriteBack: getBackSprite(39),
    color: 'bg-pink-400',
    evolutionChain: CHAIN_JIGGLYPUFF,
    moves: [
      { name: '唱歌 (Sing)', type: ElementType.Normal, power: 0 },
      { name: '拍击 (Pound)', type: ElementType.Normal, power: 40 },
      { name: '魅惑之声 (Disarming Voice)', type: ElementType.Normal, power: 40 },
      { name: '连环巴掌 (Double Slap)', type: ElementType.Normal, power: 15 },
    ],
    ...DEFAULT_STATS
  },
  {
    id: 74,
    name: '小拳石 (Geodude)',
    type: ElementType.Normal,
    maxHp: 100,
    currentHp: 100,
    spriteFront: getFrontSprite(74),
    spriteBack: getBackSprite(74),
    color: 'bg-stone-600',
    evolutionChain: CHAIN_GEODUDE,
    moves: [
      { name: '撞击 (Tackle)', type: ElementType.Normal, power: 40 },
      { name: '落石 (Rock Throw)', type: ElementType.Normal, power: 50 },
      { name: '震级 (Magnitude)', type: ElementType.Normal, power: 70 },
      { name: '变圆 (Defense Curl)', type: ElementType.Normal, power: 0 },
    ],
    ...DEFAULT_STATS
  },
  {
    id: 92,
    name: '鬼斯 (Gastly)',
    type: ElementType.Psychic,
    maxHp: 80,
    currentHp: 80,
    spriteFront: getFrontSprite(92),
    spriteBack: getBackSprite(92),
    color: 'bg-purple-800',
    evolutionChain: CHAIN_GASTLY,
    moves: [
      { name: '舌舔 (Lick)', type: ElementType.Psychic, power: 30 },
      { name: '暗影球 (Shadow Ball)', type: ElementType.Psychic, power: 80 },
      { name: '奇异之光 (Confuse Ray)', type: ElementType.Psychic, power: 0 },
      { name: '突袭 (Sucker Punch)', type: ElementType.Normal, power: 70 },
    ],
    ...DEFAULT_STATS,
    attack: 20,
    defense: 5
  },
  {
    id: 58,
    name: '卡蒂狗 (Growlithe)',
    type: ElementType.Fire,
    maxHp: 110,
    currentHp: 110,
    spriteFront: getFrontSprite(58),
    spriteBack: getBackSprite(58),
    color: 'bg-orange-600',
    evolutionChain: CHAIN_GROWLITHE,
    moves: [
      { name: '火花 (Ember)', type: ElementType.Fire, power: 40 },
      { name: '咬住 (Bite)', type: ElementType.Normal, power: 60 },
      { name: '火焰轮 (Flame Wheel)', type: ElementType.Fire, power: 60 },
      { name: '猛撞 (Take Down)', type: ElementType.Normal, power: 90 },
    ],
    ...DEFAULT_STATS,
    attack: 18
  },
  {
    id: 43,
    name: '走路草 (Oddish)',
    type: ElementType.Grass,
    maxHp: 100,
    currentHp: 100,
    spriteFront: getFrontSprite(43),
    spriteBack: getBackSprite(43),
    color: 'bg-indigo-600',
    evolutionChain: CHAIN_ODDISH,
    moves: [
      { name: '溶解液 (Acid)', type: ElementType.Normal, power: 40 },
      { name: '飞叶快刀 (Razor Leaf)', type: ElementType.Grass, power: 55 },
      { name: '终极吸取 (Giga Drain)', type: ElementType.Grass, power: 75 },
      { name: '剧毒 (Toxic)', type: ElementType.Normal, power: 0 },
    ],
    ...DEFAULT_STATS
  }
];

// Stronger defaults for opponents
const OPPONENT_STATS = {
  level: 8,
  xp: 0,
  toNextLevel: 100,
  attack: 18,
  defense: 12
};

export const OPPONENT_POOL = [
  ...STARTER_POKEMON.map(p => ({...p, ...OPPONENT_STATS})), 
  {
    id: 150,
    name: '超梦 (Mewtwo)',
    type: ElementType.Psychic,
    maxHp: 160,
    currentHp: 160,
    spriteFront: getFrontSprite(150),
    spriteBack: getBackSprite(150),
    color: 'bg-purple-600',
    evolutionChain: CHAIN_MEWTWO,
    moves: [
      { name: '精神强念 (Psychic)', type: ElementType.Psychic, power: 90 },
      { name: '波导弹 (Aura Sphere)', type: ElementType.Normal, power: 80 },
      { name: '自我再生 (Recover)', type: ElementType.Psychic, power: 0 },
      { name: '迅星 (Swift)', type: ElementType.Normal, power: 60 },
    ],
    ...OPPONENT_STATS, level: 15, attack: 25, defense: 20
  },
  {
    id: 130,
    name: '暴鲤龙 (Gyarados)',
    type: ElementType.Water,
    maxHp: 150,
    currentHp: 150,
    spriteFront: getFrontSprite(130),
    spriteBack: getBackSprite(130),
    color: 'bg-blue-700',
    evolutionChain: CHAIN_MAGIKARP,
    moves: [
      { name: '水炮 (Hydro Pump)', type: ElementType.Water, power: 110 },
      { name: '咬碎 (Crunch)', type: ElementType.Normal, power: 80 },
      { name: '破坏光线 (Hyper Beam)', type: ElementType.Normal, power: 150 },
      { name: '冰冻牙 (Ice Fang)', type: ElementType.Water, power: 65 },
    ],
    ...OPPONENT_STATS, level: 12, attack: 22
  },
  {
    id: 94,
    name: '耿鬼 (Gengar)',
    type: ElementType.Psychic,
    maxHp: 120,
    currentHp: 120,
    spriteFront: getFrontSprite(94),
    spriteBack: getBackSprite(94),
    color: 'bg-indigo-700',
    evolutionChain: CHAIN_GASTLY,
    moves: [
      { name: '暗影球 (Shadow Ball)', type: ElementType.Psychic, power: 80 },
      { name: '催眠术 (Hypnosis)', type: ElementType.Psychic, power: 0 },
      { name: '食梦 (Dream Eater)', type: ElementType.Psychic, power: 100 },
      { name: '恶之波动 (Dark Pulse)', type: ElementType.Normal, power: 80 },
    ],
    ...OPPONENT_STATS, level: 12, attack: 24
  },
  {
    id: 143,
    name: '卡比兽 (Snorlax)',
    type: ElementType.Normal,
    maxHp: 200,
    currentHp: 200,
    spriteFront: getFrontSprite(143),
    spriteBack: getBackSprite(143),
    color: 'bg-slate-700',
    evolutionChain: CHAIN_MUNCHLAX,
    moves: [
      { name: '泰山压顶 (Body Slam)', type: ElementType.Normal, power: 85 },
      { name: '睡觉 (Rest)', type: ElementType.Normal, power: 0 },
      { name: '破坏光线 (Hyper Beam)', type: ElementType.Normal, power: 150 },
      { name: '打鼾 (Snore)', type: ElementType.Normal, power: 50 },
    ],
    ...OPPONENT_STATS, level: 14, defense: 25
  },
  {
    id: 59,
    name: '风速狗 (Arcanine)',
    type: ElementType.Fire,
    maxHp: 140,
    currentHp: 140,
    spriteFront: getFrontSprite(59),
    spriteBack: getBackSprite(59),
    color: 'bg-orange-600',
    evolutionChain: CHAIN_GROWLITHE,
    moves: [
      { name: '闪焰冲锋 (Flare Blitz)', type: ElementType.Fire, power: 120 },
      { name: '神速 (Extreme Speed)', type: ElementType.Normal, power: 80 },
      { name: '雷电牙 (Thunder Fang)', type: ElementType.Electric, power: 65 },
      { name: '大声咆哮 (Snarl)', type: ElementType.Normal, power: 55 },
    ],
    ...OPPONENT_STATS, level: 13, attack: 22
  }
];