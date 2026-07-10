export type PieceLength = 1 | 2 | 3 | 4;

export const PIECE_LENGTHS = [1, 2, 3, 4] as const satisfies readonly PieceLength[];

export type IngredientKind =
  | "skewer"
  | "sausage"
  | "corn"
  | "pepper"
  | "mushroom"
  | "meat"
  | "tofu"
  | "token"
  | "hard";

export type Piece = {
  id: string;
  row: number;
  col: number;
  length: PieceLength;
  kind: IngredientKind;
  draggable: boolean;
  collectable?: boolean;
  hard?: boolean;
};

export function isPieceLength(value: number): value is PieceLength {
  return PIECE_LENGTHS.includes(value as PieceLength);
}

export type NextRowPreviewSegment = {
  col: number;
  length: PieceLength;
};

export type NextRowPreview = NextRowPreviewSegment[];

export type OccupancyGrid = (string | null)[][];

export type HorizontalMoveBounds = {
  minCol: number;
  maxCol: number;
};

export type ClearResult = {
  clearedRows: number[];
  removedPieces: Piece[];
  collectedTokens: Piece[];
};

export type OverflowResult = {
  overflow: boolean;
  removedOverflowPieces: Piece[];
  shiftedPieces: Piece[];
  insertedPieces: Piece[];
  rejectedPieces: Piece[];
};

export type GravityMove = {
  pieceId: string;
  fromRow: number;
  toRow: number;
  oldRow: number;
  newRow: number;
};

export type GravityResult = {
  moved: boolean;
  moves: GravityMove[];
};
