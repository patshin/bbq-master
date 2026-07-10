import { createInitialGameState, type GameState } from "../models/GameState";
import type { IngredientKind, Piece, PieceLength } from "../models/PieceModel";

let nextPieceId = 0;

export function makePiece(overrides: Partial<Piece> = {}): Piece {
  return {
    id: overrides.id ?? `test-piece-${nextPieceId++}`,
    row: overrides.row ?? 0,
    col: overrides.col ?? 0,
    length: overrides.length ?? 1,
    kind: overrides.kind ?? "sausage",
    draggable: overrides.draggable ?? true,
    collectable: overrides.collectable,
    hard: overrides.hard
  };
}

export function makeRowPieces(
  row: number,
  segments: Array<{ id: string; col: number; length: PieceLength; kind?: IngredientKind }>
): Piece[] {
  return segments.map((segment) =>
    makePiece({
      id: segment.id,
      row,
      col: segment.col,
      length: segment.length,
      kind: segment.kind ?? "sausage"
    })
  );
}

export function createPlayingState(overrides: Partial<GameState> = {}): GameState {
  return {
    ...createInitialGameState(),
    status: "playing",
    ...overrides
  };
}

export function clonePieces(pieces: Piece[]): Piece[] {
  return pieces.map((piece) => ({ ...piece }));
}
