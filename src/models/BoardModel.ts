import { GRID_COLS, GRID_ROWS } from "../config/gameConfig";
import type {
  ClearResult,
  GravityMove,
  GravityResult,
  HorizontalMoveBounds,
  OccupancyGrid,
  OverflowResult,
  Piece
} from "./PieceModel";
import { isPieceLength } from "./PieceModel";

export class BoardModel {
  readonly rows: number;
  readonly cols: number;

  private pieces = new Map<string, Piece>();

  constructor(rows = GRID_ROWS, cols = GRID_COLS, pieces: Piece[] = []) {
    if (!Number.isInteger(rows) || rows <= 0) {
      throw new Error(`Board rows must be a positive integer. Received: ${rows}`);
    }

    if (!Number.isInteger(cols) || cols <= 0) {
      throw new Error(`Board cols must be a positive integer. Received: ${cols}`);
    }

    this.rows = rows;
    this.cols = cols;
    this.reset(pieces);
  }

  getPieces(): Piece[] {
    return [...this.pieces.values()].map((piece) => ({ ...piece }));
  }

  getPiece(id: string): Piece | undefined {
    const piece = this.pieces.get(id);
    return piece ? { ...piece } : undefined;
  }

  getOccupancy(): OccupancyGrid {
    const occupancy: OccupancyGrid = Array.from({ length: this.rows }, () =>
      Array.from<string | null>({ length: this.cols }).fill(null)
    );

    for (const piece of this.pieces.values()) {
      for (let offset = 0; offset < piece.length; offset += 1) {
        occupancy[piece.row][piece.col + offset] = piece.id;
      }
    }

    return occupancy;
  }

  isInside(row: number, col: number): boolean {
    return row >= 0 && row < this.rows && col >= 0 && col < this.cols;
  }

  canPlacePiece(piece: Piece, row: number, col: number, ignorePieceId?: string): boolean {
    if (!isPieceLength(piece.length)) {
      return false;
    }

    if (!this.isInside(row, col) || !this.isInside(row, col + piece.length - 1)) {
      return false;
    }

    const sameIdPiece = this.pieces.get(piece.id);
    if (sameIdPiece && sameIdPiece.id !== ignorePieceId) {
      return false;
    }

    for (const existingPiece of this.pieces.values()) {
      if (existingPiece.id === ignorePieceId || existingPiece.row !== row) {
        continue;
      }

      if (rangesOverlap(col, col + piece.length - 1, existingPiece.col, getPieceEndCol(existingPiece))) {
        return false;
      }
    }

    return true;
  }

  canMovePieceTo(pieceId: string, targetCol: number): boolean {
    const piece = this.pieces.get(pieceId);
    if (!piece || !piece.draggable) {
      return false;
    }

    return this.canPlacePiece(piece, piece.row, targetCol, piece.id);
  }

  movePiece(pieceId: string, targetCol: number): boolean {
    const piece = this.pieces.get(pieceId);
    if (!piece || piece.col === targetCol || !this.canMovePieceTo(pieceId, targetCol)) {
      return false;
    }

    this.pieces.set(pieceId, { ...piece, col: targetCol });
    return true;
  }

  getHorizontalMoveBounds(pieceId: string): HorizontalMoveBounds | null {
    const piece = this.pieces.get(pieceId);
    if (!piece) {
      return null;
    }

    if (!piece.draggable) {
      return { minCol: piece.col, maxCol: piece.col };
    }

    let minCol = 0;
    let maxCol = this.cols - piece.length;
    const pieceEndCol = getPieceEndCol(piece);

    for (const existingPiece of this.pieces.values()) {
      if (existingPiece.id === piece.id || existingPiece.row !== piece.row) {
        continue;
      }

      const existingEndCol = getPieceEndCol(existingPiece);

      if (existingEndCol < piece.col) {
        minCol = Math.max(minCol, existingEndCol + 1);
      } else if (existingPiece.col > pieceEndCol) {
        maxCol = Math.min(maxCol, existingPiece.col - piece.length);
      }
    }

    return { minCol, maxCol };
  }

  getFullRows(): number[] {
    return this.getOccupancy()
      .map((row, rowIndex) => (row.every((cell) => cell !== null) ? rowIndex : -1))
      .filter((rowIndex) => rowIndex >= 0);
  }

  clearRows(rowIndexes: number[]): ClearResult {
    const clearedRows = this.normalizeRows(rowIndexes);
    const clearedRowSet = new Set(clearedRows);
    const removedPieces = this.getPieces().filter((piece) => clearedRowSet.has(piece.row));
    const collectedTokens = removedPieces.filter(
      (piece) => piece.collectable === true || piece.kind === "token"
    );

    removedPieces.forEach((piece) => this.pieces.delete(piece.id));

    return {
      clearedRows,
      removedPieces,
      collectedTokens
    };
  }

  canPieceFallOneRow(pieceId: string): boolean {
    const piece = this.pieces.get(pieceId);
    if (!piece || piece.row + 1 >= this.rows) {
      return false;
    }

    const occupancy = this.getOccupancy();
    const targetRow = piece.row + 1;

    for (let col = piece.col; col < piece.col + piece.length; col += 1) {
      const occupyingPieceId = occupancy[targetRow][col];
      if (occupyingPieceId !== null && occupyingPieceId !== piece.id) {
        return false;
      }
    }

    return true;
  }

  settleGravityUntilStable(): GravityResult {
    const moves: GravityMove[] = [];
    let changed = true;
    let safety = 0;

    while (changed && safety < this.rows * 4) {
      changed = false;
      safety += 1;
      const piecesBottomToTop = [...this.pieces.values()].sort((a, b) => {
        if (b.row !== a.row) {
          return b.row - a.row;
        }

        return a.col - b.col;
      });

      for (const piece of piecesBottomToTop) {
        while (this.canPieceFallOneRow(piece.id)) {
          const currentPiece = this.pieces.get(piece.id);
          if (!currentPiece) {
            break;
          }

          const fromRow = currentPiece.row;
          const nextPiece = { ...currentPiece, row: currentPiece.row + 1 };
          this.pieces.set(currentPiece.id, nextPiece);
          moves.push({
            pieceId: currentPiece.id,
            fromRow,
            toRow: nextPiece.row,
            oldRow: fromRow,
            newRow: nextPiece.row
          });
          changed = true;
        }
      }
    }

    return {
      moved: moves.length > 0,
      moves
    };
  }

  shiftUpAndInsertBottom(newBottomPieces: Piece[]): OverflowResult {
    const bottomRow = this.rows - 1;
    const shiftedPieces: Piece[] = [];
    const removedOverflowPieces: Piece[] = [];

    for (const piece of this.pieces.values()) {
      if (piece.row === 0) {
        removedOverflowPieces.push({ ...piece });
      } else {
        shiftedPieces.push({ ...piece, row: piece.row - 1 });
      }
    }

    const incomingPieces = newBottomPieces.map((piece) => ({ ...piece, row: bottomRow }));
    const invalidPieces = this.findRejectedBottomPieces(shiftedPieces, incomingPieces);
    const insertedPieces = invalidPieces.length === 0 ? incomingPieces : [];
    const rejectedPieces = invalidPieces.length === 0 ? [] : incomingPieces;

    this.replacePieces([...shiftedPieces, ...insertedPieces]);

    return {
      overflow: removedOverflowPieces.length > 0,
      removedOverflowPieces,
      shiftedPieces: shiftedPieces.map((piece) => ({ ...piece })),
      insertedPieces: insertedPieces.map((piece) => ({ ...piece })),
      rejectedPieces
    };
  }

  reset(pieces: Piece[] = []): void {
    this.pieces.clear();

    for (const piece of pieces) {
      if (!this.canPlacePiece(piece, piece.row, piece.col)) {
        throw new Error(`Invalid piece placement for "${piece.id}" at row ${piece.row}, col ${piece.col}`);
      }

      this.pieces.set(piece.id, { ...piece });
    }
  }

  private findRejectedBottomPieces(existingPieces: Piece[], incomingPieces: Piece[]): Piece[] {
    const acceptedPieces = [...existingPieces];
    const rejectedPieces: Piece[] = [];

    for (const piece of incomingPieces) {
      if (!canPlaceAgainstPieces(piece, piece.row, piece.col, acceptedPieces, this.rows, this.cols)) {
        rejectedPieces.push({ ...piece });
        continue;
      }

      acceptedPieces.push(piece);
    }

    return rejectedPieces;
  }

  private replacePieces(pieces: Piece[]): void {
    this.pieces.clear();

    for (const piece of pieces) {
      this.pieces.set(piece.id, { ...piece });
    }
  }

  private normalizeRows(rowIndexes: number[]): number[] {
    return [...new Set(rowIndexes)]
      .filter((row) => Number.isInteger(row) && row >= 0 && row < this.rows)
      .sort((a, b) => a - b);
  }
}

function canPlaceAgainstPieces(
  piece: Piece,
  row: number,
  col: number,
  pieces: Piece[],
  rows: number,
  cols: number
): boolean {
  if (!isPieceLength(piece.length)) {
    return false;
  }

  if (row < 0 || row >= rows || col < 0 || col + piece.length > cols) {
    return false;
  }

  for (const existingPiece of pieces) {
    if (existingPiece.id === piece.id) {
      return false;
    }

    if (existingPiece.row !== row) {
      continue;
    }

    if (rangesOverlap(col, col + piece.length - 1, existingPiece.col, getPieceEndCol(existingPiece))) {
      return false;
    }
  }

  return true;
}

function getPieceEndCol(piece: Piece): number {
  return piece.col + piece.length - 1;
}

function rangesOverlap(startA: number, endA: number, startB: number, endB: number): boolean {
  return startA <= endB && startB <= endA;
}
