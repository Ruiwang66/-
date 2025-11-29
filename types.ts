export enum ElementType {
  Fire = 'Fire',
  Water = 'Water',
  Grass = 'Grass',
  Electric = 'Electric',
  Normal = 'Normal',
  Psychic = 'Psychic'
}

export interface Move {
  name: string;
  type: ElementType;
  power: number; // Base power guidance for AI
  isSpecial?: boolean;
}

export interface EvolutionStage {
  speciesId: number;
  name: string;
  trigger?: string; // e.g. "Lv. 16"
  evolvesTo?: EvolutionStage[];
}

export interface Pokemon {
  id: number;
  name: string;
  type: ElementType;
  maxHp: number;
  currentHp: number;
  moves: Move[];
  spriteFront: string;
  spriteBack: string;
  color: string;
  evolutionChain?: EvolutionStage;
  
  // Progression Stats
  level: number;
  xp: number;
  toNextLevel: number;
  attack: number;
  defense: number;
}

export interface TurnResult {
  logMessages: string[];
  damageToOpponent: number;
  damageToPlayer: number;
  opponentMoveName: string;
  isGameOver: boolean;
  winner?: 'player' | 'opponent';
  // Rewards
  xpGained?: number;
  coinsEarned?: number;
}

export enum GameStatus {
  MAIN_MENU = 'MAIN_MENU',
  SELECTING = 'SELECTING',
  LEVEL_SELECT = 'LEVEL_SELECT',
  BATTLE = 'BATTLE',
  GAME_OVER = 'GAME_OVER',
  POKEDEX = 'POKEDEX',
  POKEMON_CENTER = 'POKEMON_CENTER'
}
