import { describe, expect, it } from "vitest";
import { GAME_CONFIG, GRID_ROWS } from "../config/gameConfig";
import { BoardModel } from "../models/BoardModel";
import { PIECE_LENGTHS } from "../models/PieceModel";
import { RowSpawner } from "./RowSpawner";
import { createInitialPieces, initializeNewBoard } from "./InitialBoardFactory";

describe("InitialBoardFactory", () => {
  it("creates exactly two initial source rows at row 9 and row 8", () => {
    const pieces = createInitialPieces(new RowSpawner(12));
    const sourceRows = [...new Set(pieces.map((piece) => piece.row))].sort((a, b) => a - b);
    const sourceIndexes = [...new Set(pieces.map((piece) => piece.id.split("-")[1]))].sort();

    expect(GAME_CONFIG.initialGeneratedRows).toBe(2);
    expect(sourceRows).toEqual([GRID_ROWS - 2, GRID_ROWS - 1]);
    expect(sourceIndexes).toEqual(["0", "1"]);
    expect(pieces.every((piece) => PIECE_LENGTHS.includes(piece.length))).toBe(true);
  });

  it("initializes a new board from only two bottom-area source rows and keeps the upper half empty", () => {
    const board = new BoardModel(GAME_CONFIG.rows, GAME_CONFIG.cols);
    const setup = initializeNewBoard(board, new RowSpawner(34));
    const boardPieces = board.getPieces();
    const boardPieceIds = new Set(boardPieces.map((piece) => piece.id));

    expect(boardPieces).toHaveLength(setup.initialPieces.length);
    expect(boardPieces.every((piece) => piece.row >= GRID_ROWS - GAME_CONFIG.initialGeneratedRows)).toBe(true);
    expect(boardPieces.some((piece) => piece.row < Math.floor(GRID_ROWS / 2))).toBe(false);
    expect(setup.gravityResult.moves.every((move) => move.toRow > move.fromRow)).toBe(true);
    expect(setup.nextRowPieces.every((piece) => !boardPieceIds.has(piece.id))).toBe(true);
    expect(setup.nextRowPreview).toEqual(
      setup.nextRowPieces.map((piece) => ({
        col: piece.col,
        length: piece.length
      }))
    );
  });
});
