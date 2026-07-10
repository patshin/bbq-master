import { GAME_CONFIG } from "../config/gameConfig";

export function boardPixelWidth(): number {
  return GAME_CONFIG.cols * GAME_CONFIG.cellSize + (GAME_CONFIG.cols - 1) * GAME_CONFIG.cellGap;
}

export function boardPixelHeight(): number {
  return GAME_CONFIG.rows * GAME_CONFIG.cellSize + (GAME_CONFIG.rows - 1) * GAME_CONFIG.cellGap;
}

export function cellToWorld(row: number, col: number): { x: number; y: number } {
  const { boardX, boardY, boardPadding } = GAME_CONFIG.layout;
  const step = GAME_CONFIG.cellSize + GAME_CONFIG.cellGap;

  return {
    x: boardX + boardPadding + col * step,
    y: boardY + boardPadding + row * step
  };
}

export function snapWorldXToCol(worldX: number): number {
  const { boardX, boardPadding } = GAME_CONFIG.layout;
  const step = GAME_CONFIG.cellSize + GAME_CONFIG.cellGap;
  return Math.round((worldX - boardX - boardPadding) / step);
}
