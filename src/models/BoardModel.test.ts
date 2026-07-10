import { describe, expect, it } from "vitest";
import { BoardModel } from "./BoardModel";
import { PIECE_LENGTHS, type Piece } from "./PieceModel";
import { makePiece, makeRowPieces } from "../test/logicTestHelpers";

describe("BoardModel", () => {
  it("marks length 1/2/3/4 pieces as continuous occupied cells", () => {
    const board = new BoardModel(10, 8, [
      makePiece({ id: "l1", row: 0, col: 0, length: 1 }),
      makePiece({ id: "l2", row: 1, col: 1, length: 2 }),
      makePiece({ id: "l3", row: 2, col: 2, length: 3 }),
      makePiece({ id: "l4", row: 3, col: 4, length: 4 })
    ]);

    const occupancy = board.getOccupancy();

    expect(occupancy[0]).toEqual(["l1", null, null, null, null, null, null, null]);
    expect(occupancy[1]).toEqual([null, "l2", "l2", null, null, null, null, null]);
    expect(occupancy[2]).toEqual([null, null, "l3", "l3", "l3", null, null, null]);
    expect(occupancy[3]).toEqual([null, null, null, null, "l4", "l4", "l4", "l4"]);
  });

  it("rejects runtime pieces longer than the allowed range", () => {
    const invalidLength = Math.max(...PIECE_LENGTHS) + 1;
    const invalidLengthPiece = {
      ...makePiece({ id: "bad-length" }),
      length: invalidLength
    } as unknown as Piece;

    expect(() => new BoardModel(10, 8, [invalidLengthPiece])).toThrow(/Invalid piece placement/);
  });

  it("allows legal horizontal moves within the original row", () => {
    const board = new BoardModel(10, 8, [
      makePiece({ id: "move-me", row: 5, col: 1, length: 2 }),
      makePiece({ id: "blocker", row: 5, col: 5, length: 1 })
    ]);

    expect(board.canMovePieceTo("move-me", 3)).toBe(true);
    expect(board.movePiece("move-me", 3)).toBe(true);
    expect(board.getPiece("move-me")).toMatchObject({ row: 5, col: 3, length: 2 });
  });

  it("rejects horizontal moves that leave the board", () => {
    const board = new BoardModel(10, 8, [
      makePiece({ id: "wide", row: 4, col: 2, length: 3 })
    ]);

    expect(board.canMovePieceTo("wide", -1)).toBe(false);
    expect(board.canMovePieceTo("wide", 6)).toBe(false);
  });

  it("rejects horizontal moves that overlap another piece", () => {
    const board = new BoardModel(10, 8, [
      makePiece({ id: "move-me", row: 4, col: 0, length: 2 }),
      makePiece({ id: "blocker", row: 4, col: 3, length: 2 })
    ]);

    expect(board.canMovePieceTo("move-me", 1)).toBe(true);
    expect(board.canMovePieceTo("move-me", 2)).toBe(false);
  });

  it("detects rows where all 8 cells are occupied", () => {
    const board = new BoardModel(10, 8, [
      ...makeRowPieces(4, [
        { id: "full-a", col: 0, length: 4 },
        { id: "full-b", col: 4, length: 4 }
      ]),
      ...makeRowPieces(5, [
        { id: "partial-a", col: 0, length: 4 },
        { id: "partial-b", col: 4, length: 3 }
      ])
    ]);

    expect(board.getFullRows()).toEqual([4]);
  });

  it("removes all pieces on cleared rows", () => {
    const board = new BoardModel(10, 8, [
      makePiece({ id: "above", row: 2, col: 1, length: 2 }),
      ...makeRowPieces(6, [
        { id: "clear-a", col: 0, length: 4 },
        { id: "clear-b", col: 4, length: 4 }
      ])
    ]);

    const result = board.clearRows([6]);

    expect(result.clearedRows).toEqual([6]);
    expect(result.removedPieces.map((piece) => piece.id).sort()).toEqual(["clear-a", "clear-b"]);
    expect(board.getPiece("clear-a")).toBeUndefined();
    expect(board.getPiece("above")).toMatchObject({ row: 2, col: 1 });
  });

  it("allows a piece to fall only when its full footprint below is empty", () => {
    const board = new BoardModel(10, 8, [
      makePiece({ id: "falling", row: 6, col: 1, length: 3 }),
      makePiece({ id: "outside-footprint", row: 7, col: 5, length: 1 })
    ]);

    expect(board.canPieceFallOneRow("falling")).toBe(true);

    board.reset([
      makePiece({ id: "falling", row: 6, col: 1, length: 3 }),
      makePiece({ id: "inside-footprint", row: 7, col: 2, length: 1 })
    ]);

    expect(board.canPieceFallOneRow("falling")).toBe(false);
  });

  it("settles gravity until all pieces are stable", () => {
    const board = new BoardModel(10, 8, [
      makePiece({ id: "top", row: 2, col: 1, length: 2 }),
      makePiece({ id: "middle", row: 5, col: 1, length: 2 }),
      makePiece({ id: "bottom", row: 8, col: 1, length: 2 })
    ]);

    const gravityResult = board.settleGravityUntilStable();

    expect(gravityResult.moved).toBe(true);
    expect(gravityResult.moves).toContainEqual({
      pieceId: "bottom",
      fromRow: 8,
      toRow: 9,
      oldRow: 8,
      newRow: 9
    });
    expect(gravityResult.moves[gravityResult.moves.length - 1]).toMatchObject({
      pieceId: "top",
      fromRow: 6,
      toRow: 7
    });
    expect(board.getPiece("top")).toMatchObject({ row: 7 });
    expect(board.getPiece("middle")).toMatchObject({ row: 8 });
    expect(board.getPiece("bottom")).toMatchObject({ row: 9 });
    expectBoardToBeStable(board);
  });

  it("drops a single piece to the bottom when its footprint below is empty", () => {
    const board = new BoardModel(10, 8, [
      makePiece({ id: "solo", row: 1, col: 3, length: 2 })
    ]);

    const gravityResult = board.settleGravityUntilStable();

    expect(gravityResult.moved).toBe(true);
    expect(board.getPiece("solo")).toMatchObject({ row: 9, col: 3, length: 2 });
    expect(gravityResult.moves[gravityResult.moves.length - 1]).toMatchObject({
      pieceId: "solo",
      fromRow: 8,
      toRow: 9
    });
    expectBoardToBeStable(board);
  });

  it("drops a length-4 piece as one whole piece when the full footprint below is empty", () => {
    const board = new BoardModel(10, 8, [
      makePiece({ id: "wide", row: 4, col: 2, length: 4 })
    ]);

    board.settleGravityUntilStable();

    expect(board.getPiece("wide")).toMatchObject({ row: 9, col: 2, length: 4 });
    expectBoardToBeStable(board);
  });

  it("does not drop a length-4 piece when any cell under its footprint is blocked", () => {
    const board = new BoardModel(10, 8, [
      makePiece({ id: "wide", row: 7, col: 2, length: 4 }),
      makePiece({ id: "blocker", row: 8, col: 5, length: 1 }),
      makePiece({ id: "floor", row: 9, col: 5, length: 1 })
    ]);

    const gravityResult = board.settleGravityUntilStable();

    expect(gravityResult.moves.some((move) => move.pieceId === "wide")).toBe(false);
    expect(board.getPiece("wide")).toMatchObject({ row: 7, col: 2, length: 4 });
    expect(board.getPiece("blocker")).toMatchObject({ row: 8, col: 5, length: 1 });
    expect(board.canPieceFallOneRow("wide")).toBe(false);
  });

  it("settles after a clear by footprint, not by cleared-row compression only", () => {
    const board = new BoardModel(10, 8, [
      makePiece({ id: "floating", row: 2, col: 1, length: 2 }),
      makePiece({ id: "floor", row: 9, col: 1, length: 2 }),
      ...makeRowPieces(7, [
        { id: "clear-a", col: 0, length: 4 },
        { id: "clear-b", col: 4, length: 4 }
      ])
    ]);

    board.clearRows([7]);
    board.settleGravityUntilStable();

    expect(board.getPiece("floating")).toMatchObject({ row: 8 });
    expect(board.getPiece("floor")).toMatchObject({ row: 9 });
  });

  it("pushes existing rows up and inserts the provided bottom row", () => {
    const board = new BoardModel(10, 8, [
      makePiece({ id: "upper", row: 2, col: 1, length: 2 }),
      makePiece({ id: "old-bottom", row: 9, col: 5, length: 2 })
    ]);
    const incoming = [makePiece({ id: "incoming", row: 0, col: 3, length: 2 })];

    const result = board.shiftUpAndInsertBottom(incoming);

    expect(result.overflow).toBe(false);
    expect(board.getPiece("upper")).toMatchObject({ row: 1 });
    expect(board.getPiece("old-bottom")).toMatchObject({ row: 8 });
    expect(board.getPiece("incoming")).toMatchObject({ row: 9, col: 3, length: 2 });
  });

  it("returns overflow and removes pieces pushed above the top", () => {
    const board = new BoardModel(10, 8, [
      makePiece({ id: "top", row: 0, col: 0, length: 1 }),
      makePiece({ id: "safe", row: 5, col: 2, length: 2 })
    ]);

    const result = board.shiftUpAndInsertBottom([
      makePiece({ id: "incoming", row: 9, col: 4, length: 2 })
    ]);

    expect(result.overflow).toBe(true);
    expect(result.removedOverflowPieces.map((piece) => piece.id)).toEqual(["top"]);
    expect(board.getPiece("top")).toBeUndefined();
    expect(board.getPiece("safe")).toMatchObject({ row: 4 });
    expect(board.getPiece("incoming")).toMatchObject({ row: 9 });
  });
});

function expectBoardToBeStable(board: BoardModel): void {
  for (const piece of board.getPieces()) {
    expect(board.canPieceFallOneRow(piece.id)).toBe(false);
  }
}
