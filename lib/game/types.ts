// Types for the Mots Glissés (Word Sliding) game

export interface LetterConfig {
  letter: string;
  maxCount: number;
  weight: number;
}

export interface Cell {
  letter: string;
  weight: number;
}

export interface Position {
  row: number;
  col: number;
}

export interface WordPath {
  word: string;
  positions: Position[];
}

export interface Player {
  name: string;
  score: number;
  foundWords: string[];
}

export interface GameConfig {
  player1Name: string;
  player2Name: string;
  boardSize: number;
}

export type GamePhase = 'setup' | 'playing' | 'finished';

export interface GameState {
  phase: GamePhase;
  board: (Cell | null)[][];
  players: [Player, Player];
  currentPlayerIndex: 0 | 1;
  lastWordPath: Position[] | null;
  message: string;
  winner: string | null;
}
