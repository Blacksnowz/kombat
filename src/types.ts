export type Direction = 'up' | 'down' | 'upleft' | 'upright' | 'downleft' | 'downright';

export interface Config {
  spawn_cost: number;
  hex_purchase_cost: number;
  init_budget: number;
  init_hp: number;
  turn_budget: number;
  max_budget: number;
  interest_pct: number;
  max_turns: number;
  max_spawns: number;
}

export interface MinionKind {
  id: string;
  name: string;
  hp: number;
  defense: number;
  strategy: string;
  description?: string;
  ast?: any;
}

export interface Minion {
  id: string;
  owner: number; // 0 for Player 1, 1 for Player 2
  kind: MinionKind;
  hp: number;
  row: number;
  col: number;
  q?: number; // Axial q
  r?: number; // Axial r
  locals: Record<string, number>;
  age: number;
}

export interface Hex {
  row: number;
  col: number;
  q?: number; // Axial q
  r?: number; // Axial r
  owner?: number; // 0 or 1 if it's a spawnable hex for a player
  occupant?: Minion;
}

export interface PlayerState {
  id: number;
  isBot: boolean;
  budget: number;
  spawnsLeft: number;
  turnCount: number;
  hexesBoughtThisTurn: number;
  globals: Record<string, number>;
  spawnableHexes: { row: number; col: number }[];
}

export type GameMode = 'AI_VS_AI' | 'AI_VS_PLAYER' | 'PVP';

export interface GameState {
  config: Config;
  mode: GameMode;
  players: [PlayerState, PlayerState];
  minions: Minion[];
  hexes: Hex[][]; // 8x8 grid
  currentTurnPlayer: number;
  status: 'setup' | 'playing' | 'ended';
  winner?: number | 'tie';
  minionKinds: [MinionKind[], MinionKind[]]; // Kinds available for each player
  logs: string[];
}
