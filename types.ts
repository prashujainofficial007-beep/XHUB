export interface Disk {
  id: number;
  size: number; // 1 is smallest
  color: string;
}

export type RodId = 0 | 1 | 2;

export interface GameState {
  rods: { [key in RodId]: Disk[] };
  moveCount: number;
  isWon: boolean;
  selectedRodId: RodId | null;
  diskCount: number;
  history: { from: RodId; to: RodId }[];
  minMoves: number;
}

export interface AIHint {
  fromRod: number;
  toRod: number;
  reason: string;
}

export enum GameDifficulty {
  EASY = 3,
  MEDIUM = 5,
  HARD = 7,
  EXPERT = 8
}
