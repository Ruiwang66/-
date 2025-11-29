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
}

export interface TurnResult {
  logMessages: string[];
  damageToOpponent: number;
  damageToPlayer: number;
  opponentMoveName: string;
  isGameOver: boolean;
  winner?: 'player' | 'opponent';
}

export enum GameStatus {
  SELECTING = 'SELECTING',
  BATTLE = 'BATTLE',
  GAME_OVER = 'GAME_OVER'
}