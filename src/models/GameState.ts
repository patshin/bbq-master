import { GAME_CONFIG } from "../config/gameConfig";
import type { NextRowPreviewSegment, Piece } from "./PieceModel";

export type GameStatus = "menu" | "playing" | "resolving" | "paused" | "reward" | "lose";

export type GameState = {
  status: GameStatus;
  score: number;
  steps: number;
  multiplier: number;
  energy: number;
  taskProgress: number;
  rowsClearedTotal: number;
  highestCombo: number;
  nextRowPieces: Piece[];
  nextRowPreview: NextRowPreviewSegment[];
};

export function createInitialGameState(): GameState {
  return {
    status: "menu",
    score: 0,
    steps: 0,
    multiplier: 1,
    energy: GAME_CONFIG.initialEnergy,
    taskProgress: 0,
    rowsClearedTotal: 0,
    highestCombo: 0,
    nextRowPieces: [],
    nextRowPreview: []
  };
}
