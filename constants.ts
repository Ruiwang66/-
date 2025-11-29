import { Pokemon, ElementType } from './types';

// Helper to construct PokeAPI URLs
const getFrontSprite = (id: number) => `https://raw.githubusercontent.com/PokeAPI/sprites/master/sprites/pokemon/${id}.png`;
const getBackSprite = (id: number) => `https://raw.githubusercontent.com/PokeAPI/sprites/master/sprites/pokemon/back/${id}.png`;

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
    moves: [
      { name: '抓 (Scratch)', type: ElementType.Normal, power: 40 },
      { name: '火花 (Ember)', type: ElementType.Fire, power: 40 },
      { name: '火焰牙 (Fire Fang)', type: ElementType.Fire, power: 65 },
      { name: '烟幕 (Smokescreen)', type: ElementType.Normal, power: 0 },
    ]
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
    moves: [
      { name: '撞击 (Tackle)', type: ElementType.Normal, power: 40 },
      { name: '水枪 (Water Gun)', type: ElementType.Water, power: 40 },
      { name: '水之波动 (Water Pulse)', type: ElementType.Water, power: 60 },
      { name: '缩入壳中 (Withdraw)', type: ElementType.Water, power: 0 },
    ]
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
    moves: [
      { name: '撞击 (Tackle)', type: ElementType.Normal, power: 40 },
      { name: '藤鞭 (Vine Whip)', type: ElementType.Grass, power: 45 },
      { name: '飞叶快刀 (Razor Leaf)', type: ElementType.Grass, power: 55 },
      { name: '寄生种子 (Leech Seed)', type: ElementType.Grass, power: 10 },
    ]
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
    moves: [
      { name: '电击 (Thunder Shock)', type: ElementType.Electric, power: 40 },
      { name: '电光一闪 (Quick Attack)', type: ElementType.Normal, power: 40 },
      { name: '十万伏特 (Thunderbolt)', type: ElementType.Electric, power: 90 },
      { name: '电磁波 (Thunder Wave)', type: ElementType.Electric, power: 0 },
    ]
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
    moves: [
      { name: '电光一闪 (Quick Attack)', type: ElementType.Normal, power: 40 },
      { name: '咬住 (Bite)', type: ElementType.Normal, power: 60 },
      { name: '舍身冲撞 (Take Down)', type: ElementType.Normal, power: 90 },
      { name: '泼沙 (Sand Attack)', type: ElementType.Normal, power: 0 },
    ]
  },
  {
    id: 66,
    name: '腕力 (Machop)',
    type: ElementType.Normal, // Simplified type for UI color mapping, logically Fighting
    maxHp: 115,
    currentHp: 115,
    spriteFront: getFrontSprite(66),
    spriteBack: getBackSprite(66),
    color: 'bg-gray-500',
    moves: [
      { name: '手刀 (Karate Chop)', type: ElementType.Normal, power: 50 },
      { name: '下盘踢 (Low Kick)', type: ElementType.Normal, power: 50 },
      { name: '地球上投 (Seismic Toss)', type: ElementType.Normal, power: 70 },
      { name: '聚气 (Focus Energy)', type: ElementType.Normal, power: 0 },
    ]
  },
  {
    id: 39,
    name: '胖丁 (Jigglypuff)',
    type: ElementType.Normal, // Fairy/Normal
    maxHp: 130,
    currentHp: 130,
    spriteFront: getFrontSprite(39),
    spriteBack: getBackSprite(39),
    color: 'bg-pink-400',
    moves: [
      { name: '唱歌 (Sing)', type: ElementType.Normal, power: 0 },
      { name: '拍击 (Pound)', type: ElementType.Normal, power: 40 },
      { name: '魅惑之声 (Disarming Voice)', type: ElementType.Normal, power: 40 },
      { name: '连环巴掌 (Double Slap)', type: ElementType.Normal, power: 15 },
    ]
  },
  {
    id: 74,
    name: '小拳石 (Geodude)',
    type: ElementType.Normal, // Rock/Ground
    maxHp: 100,
    currentHp: 100,
    spriteFront: getFrontSprite(74),
    spriteBack: getBackSprite(74),
    color: 'bg-stone-600',
    moves: [
      { name: '撞击 (Tackle)', type: ElementType.Normal, power: 40 },
      { name: '落石 (Rock Throw)', type: ElementType.Normal, power: 50 },
      { name: '震级 (Magnitude)', type: ElementType.Normal, power: 70 },
      { name: '变圆 (Defense Curl)', type: ElementType.Normal, power: 0 },
    ]
  }
];

export const OPPONENT_POOL = [
  ...STARTER_POKEMON, 
  {
    id: 150,
    name: '超梦 (Mewtwo)',
    type: ElementType.Psychic,
    maxHp: 160,
    currentHp: 160,
    spriteFront: getFrontSprite(150),
    spriteBack: getBackSprite(150),
    color: 'bg-purple-600',
    moves: [
      { name: '精神强念 (Psychic)', type: ElementType.Psychic, power: 90 },
      { name: '波导弹 (Aura Sphere)', type: ElementType.Normal, power: 80 },
      { name: '自我再生 (Recover)', type: ElementType.Psychic, power: 0 },
      { name: '迅星 (Swift)', type: ElementType.Normal, power: 60 },
    ]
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
    moves: [
      { name: '水炮 (Hydro Pump)', type: ElementType.Water, power: 110 },
      { name: '咬碎 (Crunch)', type: ElementType.Normal, power: 80 },
      { name: '破坏光线 (Hyper Beam)', type: ElementType.Normal, power: 150 },
      { name: '冰冻牙 (Ice Fang)', type: ElementType.Water, power: 65 },
    ]
  },
  {
    id: 94,
    name: '耿鬼 (Gengar)',
    type: ElementType.Psychic, // Ghost/Poison
    maxHp: 120,
    currentHp: 120,
    spriteFront: getFrontSprite(94),
    spriteBack: getBackSprite(94),
    color: 'bg-indigo-700',
    moves: [
      { name: '暗影球 (Shadow Ball)', type: ElementType.Psychic, power: 80 },
      { name: '催眠术 (Hypnosis)', type: ElementType.Psychic, power: 0 },
      { name: '食梦 (Dream Eater)', type: ElementType.Psychic, power: 100 },
      { name: '恶之波动 (Dark Pulse)', type: ElementType.Normal, power: 80 },
    ]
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
    moves: [
      { name: '泰山压顶 (Body Slam)', type: ElementType.Normal, power: 85 },
      { name: '睡觉 (Rest)', type: ElementType.Normal, power: 0 },
      { name: '破坏光线 (Hyper Beam)', type: ElementType.Normal, power: 150 },
      { name: '打鼾 (Snore)', type: ElementType.Normal, power: 50 },
    ]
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
    moves: [
      { name: '闪焰冲锋 (Flare Blitz)', type: ElementType.Fire, power: 120 },
      { name: '神速 (Extreme Speed)', type: ElementType.Normal, power: 80 },
      { name: '雷电牙 (Thunder Fang)', type: ElementType.Electric, power: 65 },
      { name: '大声咆哮 (Snarl)', type: ElementType.Normal, power: 55 },
    ]
  }
];