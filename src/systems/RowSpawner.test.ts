import { describe, expect, it } from "vitest";
import { GRID_COLS, GRID_ROWS } from "../config/gameConfig";
import { PIECE_LENGTHS } from "../models/PieceModel";
import { DifficultySystem } from "./DifficultySystem";
import { RowSpawner } from "./RowSpawner";

describe("RowSpawner", () => {
  it("generates only valid horizontal bottom-row pieces across difficulty tiers", () => {
    const spawner = new RowSpawner(123);
    const difficulty = new DifficultySystem();
    const steps = [0, 49, 50, 149, 150, 299, 300, 699, 700, 1200];

    for (const step of steps) {
      for (let sample = 0; sample < 20; sample += 1) {
        const pieces = spawner.generateBottomRow(step);
        const config = difficulty.getConfigForStep(step);
        const occupiedCells = pieces.reduce((sum, piece) => sum + piece.length, 0);
        const occupiedCols = new Set<number>();

        expect(occupiedCells).toBeGreaterThanOrEqual(config.minOccupiedCells);
        expect(occupiedCells).toBeLessThanOrEqual(config.maxOccupiedCells);

        for (const piece of pieces) {
          expect(piece.row).toBe(GRID_ROWS - 1);
          expect(PIECE_LENGTHS).toContain(piece.length);
          expect(piece.col).toBeGreaterThanOrEqual(0);
          expect(piece.col + piece.length).toBeLessThanOrEqual(GRID_COLS);

          for (let col = piece.col; col < piece.col + piece.length; col += 1) {
            expect(occupiedCols.has(col)).toBe(false);
            occupiedCols.add(col);
          }
        }
      }
    }
  });

  it("creates preview segments that exactly match piece col and length", () => {
    const spawner = new RowSpawner(7);
    const pieces = spawner.generateBottomRow(300);

    expect(spawner.previewFromPieces(pieces)).toEqual(
      pieces.map((piece) => ({
        col: piece.col,
        length: piece.length
      }))
    );
  });
});
