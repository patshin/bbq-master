import { GAME_CONFIG } from "../config/gameConfig";
import type { BoardModel } from "../models/BoardModel";
import type { GravityResult, IngredientKind, NextRowPreviewSegment, Piece, PieceLength } from "../models/PieceModel";
import type { RowSpawner } from "./RowSpawner";

export type InitialBoardSetup = {
  initialPieces: Piece[];
  gravityResult: GravityResult;
  nextRowPieces: Piece[];
  nextRowPreview: NextRowPreviewSegment[];
};

const INITIAL_SHOWCASE_ROWS: Array<Array<{
  col: number;
  length: PieceLength;
  kind: IngredientKind;
  draggable: boolean;
  collectable?: boolean;
  hard?: boolean;
}>> = [
  [
    { col: 0, length: 4, kind: "sausage", draggable: true },
    { col: 6, length: 1, kind: "token", draggable: false, collectable: true }
  ],
  [
    { col: 1, length: 3, kind: "pepper", draggable: true },
    { col: 5, length: 2, kind: "tofu", draggable: true }
  ]
];

export function createInitialPieces(rowSpawner: RowSpawner, step = 0): Piece[] {
  const bottomRow = GAME_CONFIG.rows - 1;
  const pieces: Piece[] = [];

  for (let sourceIndex = 0; sourceIndex < GAME_CONFIG.initialGeneratedRows; sourceIndex += 1) {
    const row = bottomRow - sourceIndex;
    const sourcePieces = step === 0 && sourceIndex < INITIAL_SHOWCASE_ROWS.length
      ? INITIAL_SHOWCASE_ROWS[sourceIndex].map((piece, pieceIndex) => ({
          ...piece,
          id: `initial-${sourceIndex}-showcase-${pieceIndex}`,
          row
        }))
      : rowSpawner.generateBottomRow(step).map((piece) => ({
          ...piece,
          id: `initial-${sourceIndex}-${piece.id}`,
          row
        }));

    pieces.push(...sourcePieces);
  }

  return pieces;
}

export function initializeNewBoard(
  board: BoardModel,
  rowSpawner: RowSpawner,
  step = 0
): InitialBoardSetup {
  const initialPieces = createInitialPieces(rowSpawner, step);
  board.reset(initialPieces);
  const gravityResult = board.settleGravityUntilStable();
  const nextRowPieces = rowSpawner.generateBottomRow(step);
  const nextRowPreview = rowSpawner.previewFromPieces(nextRowPieces);

  return {
    initialPieces,
    gravityResult,
    nextRowPieces,
    nextRowPreview
  };
}
