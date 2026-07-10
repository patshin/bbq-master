import { describe, expect, it } from "vitest";
import { GAME_CONFIG, GRID_ROWS } from "../config/gameConfig";
import { BoardModel } from "../models/BoardModel";
import type { Piece } from "../models/PieceModel";
import { clonePieces, createPlayingState, makePiece, makeRowPieces } from "../test/logicTestHelpers";
import { RowSpawner } from "./RowSpawner";
import { TurnResolver, type GravityAnimationEvent } from "./TurnResolver";

class QueueRowSpawner extends RowSpawner {
  private readonly queuedRows: Piece[][];

  constructor(rows: Piece[][]) {
    super(99);
    this.queuedRows = rows.map(clonePieces);
  }

  override generateBottomRow(_step: number): Piece[] {
    return clonePieces(this.queuedRows.shift() ?? []);
  }
}

describe("TurnResolver", () => {
  it("restarts with only two bottom-area source rows and creates a preview that is not inserted", () => {
    const board = new BoardModel(10, 8);
    const resolver = new TurnResolver(board, {
      state: createPlayingState(),
      rowSpawner: new RowSpawner(21),
      nextRowPieces: []
    });

    resolver.restart();

    const state = resolver.getState();
    const boardPieces = board.getPieces();
    const boardPieceIds = new Set(boardPieces.map((piece) => piece.id));
    const sourceIndexes = [...new Set(boardPieces.map((piece) => piece.id.split("-")[1]))].sort();

    expect(GAME_CONFIG.initialGeneratedRows).toBe(2);
    expect(sourceIndexes).toEqual(["0", "1"]);
    expect(boardPieces.some((piece) => piece.row < GRID_ROWS - GAME_CONFIG.initialGeneratedRows)).toBe(false);
    expect(resolver.getNextRowPieces().every((piece) => !boardPieceIds.has(piece.id))).toBe(true);
    expect(state.nextRowPreview).toEqual(
      resolver.getNextRowPieces().map((piece) => ({
        col: piece.col,
        length: piece.length
      }))
    );
  });

  it("increments steps, spends energy, inserts old nextRowPieces, and refreshes preview after a valid move", async () => {
    const board = new BoardModel(10, 8, [
      makePiece({ id: "move-me", row: 5, col: 0, length: 2 })
    ]);
    const oldNextRow = [makePiece({ id: "old-next", row: 9, col: 6, length: 1 })];
    const newNextRow = [makePiece({ id: "new-next", row: 9, col: 0, length: 3 })];
    const resolver = new TurnResolver(board, {
      state: createPlayingState(),
      rowSpawner: new QueueRowSpawner([newNextRow]),
      nextRowPieces: oldNextRow
    });

    const result = await resolver.resolveMove("move-me", 2);
    const state = resolver.getState();

    expect(result.moved).toBe(true);
    expect(result.energyConsumed).toBe(1);
    expect(result.insertedPreview).toBe(true);
    expect(state.steps).toBe(1);
    expect(state.energy).toBe(99);
    expect(board.getPiece("move-me")).toMatchObject({ row: 9, col: 2 });
    expect(board.getPiece("old-next")).toMatchObject({ row: 9, col: 6, length: 1 });
    expect(state.nextRowPreview).toEqual([{ col: 0, length: 3 }]);
    expect(result.nextRowPreview).toEqual([{ col: 0, length: 3 }]);
    expectBoardToBeStable(board);
  });

  it("does not spend energy, step, or insert the preview for an invalid move", async () => {
    const board = new BoardModel(10, 8, [
      makePiece({ id: "move-me", row: 5, col: 0, length: 2 }),
      makePiece({ id: "blocker", row: 5, col: 2, length: 2 })
    ]);
    const oldNextRow = [makePiece({ id: "old-next", row: 9, col: 6, length: 1 })];
    const resolver = new TurnResolver(board, {
      state: createPlayingState(),
      rowSpawner: new QueueRowSpawner([]),
      nextRowPieces: oldNextRow
    });

    const result = await resolver.resolveMove("move-me", 1);
    const state = resolver.getState();

    expect(result.moved).toBe(false);
    expect(result.energyConsumed).toBe(0);
    expect(result.insertedPreview).toBe(false);
    expect(state.steps).toBe(0);
    expect(state.energy).toBe(100);
    expect(board.getPiece("old-next")).toBeUndefined();
    expect(state.nextRowPreview).toEqual([{ col: 6, length: 1 }]);
  });

  it("treats a same-column no-op as no move and does not insert a new row", async () => {
    const board = new BoardModel(10, 8, [
      makePiece({ id: "move-me", row: 5, col: 0, length: 2 })
    ]);
    const resolver = new TurnResolver(board, {
      state: createPlayingState(),
      rowSpawner: new QueueRowSpawner([]),
      nextRowPieces: [makePiece({ id: "old-next", row: 9, col: 6, length: 1 })]
    });

    const result = await resolver.resolveMove("move-me", 0);
    const state = resolver.getState();

    expect(result.moved).toBe(false);
    expect(result.insertedPreview).toBe(false);
    expect(state.steps).toBe(0);
    expect(state.energy).toBe(100);
    expect(board.getPiece("old-next")).toBeUndefined();
  });

  it.each(["paused", "reward", "lose"] as const)(
    "does not resolve normal movement while status is %s",
    async (status) => {
      const board = new BoardModel(10, 8, [
        makePiece({ id: "move-me", row: 5, col: 0, length: 2 })
      ]);
      const resolver = new TurnResolver(board, {
        state: createPlayingState({ status }),
        rowSpawner: new QueueRowSpawner([]),
        nextRowPieces: [makePiece({ id: "old-next", row: 9, col: 6, length: 1 })]
      });

      const result = await resolver.resolveMove("move-me", 2);
      const state = resolver.getState();

      expect(result.moved).toBe(false);
      expect(result.energyConsumed).toBe(0);
      expect(result.insertedPreview).toBe(false);
      expect(result.newStatus).toBe(status);
      expect(state.steps).toBe(0);
      expect(state.energy).toBe(100);
      expect(board.getPiece("move-me")).toMatchObject({ row: 5, col: 0 });
      expect(board.getPiece("old-next")).toBeUndefined();
    }
  );

  it("clears full rows after movement and applies gravity before insertion", async () => {
    const gravityEvents: GravityAnimationEvent[] = [];
    const board = new BoardModel(10, 8, [
      makePiece({ id: "move-me", row: 8, col: 0, length: 1 }),
      makePiece({ id: "above-clear", row: 4, col: 0, length: 1 }),
      ...makeRowPieces(9, [
        { id: "full-a", col: 0, length: 4 },
        { id: "full-b", col: 4, length: 4 }
      ])
    ]);
    const resolver = new TurnResolver(board, {
      state: createPlayingState(),
      rowSpawner: new QueueRowSpawner([[makePiece({ id: "new-next", row: 9, col: 6, length: 1 })]]),
      nextRowPieces: [makePiece({ id: "old-next", row: 9, col: 7, length: 1 })],
      animationHooks: {
        gravity: (event) => {
          gravityEvents.push(event);
        }
      }
    });

    const result = await resolver.resolveMove("move-me", 1);
    const afterMoveSettle = gravityEvents.find(
      (event) => event.phase === "afterMove" && event.clearedRows.length === 0
    );
    const afterClearSettle = gravityEvents.find(
      (event) => event.phase === "afterMove" && event.clearedRows.includes(9)
    );

    expect(result.rowsCleared).toBe(1);
    expect(result.scoreGained).toBeGreaterThan(0);
    expect(afterMoveSettle?.gravityMoves.some((move) => move.pieceId === "above-clear")).toBe(true);
    expect(afterMoveSettle?.piecesAfterGravity.find((piece) => piece.id === "above-clear")).toMatchObject({
      row: 8
    });
    expect(afterClearSettle?.clearedRows).toEqual([9]);
    expect(afterClearSettle?.piecesAfterGravity.find((piece) => piece.id === "above-clear")).toMatchObject({
      row: 9
    });
  });

  it("clears full rows after insertion and applies gravity", async () => {
    const gravityEvents: GravityAnimationEvent[] = [];
    const board = new BoardModel(10, 8, [
      makePiece({ id: "move-me", row: 8, col: 0, length: 1 }),
      makePiece({ id: "above-insert", row: 6, col: 0, length: 1 })
    ]);
    const insertedFullRow = makeRowPieces(9, [
      { id: "insert-a", col: 0, length: 4 },
      { id: "insert-b", col: 4, length: 4 }
    ]);
    const resolver = new TurnResolver(board, {
      state: createPlayingState(),
      rowSpawner: new QueueRowSpawner([[makePiece({ id: "new-next", row: 9, col: 2, length: 2 })]]),
      nextRowPieces: insertedFullRow,
      animationHooks: {
        gravity: (event) => {
          gravityEvents.push(event);
        }
      }
    });

    const result = await resolver.resolveMove("move-me", 1);
    const afterInsertSettle = gravityEvents.find(
      (event) => event.phase === "afterInsert" && event.clearedRows.length === 0
    );
    const afterInsertClearSettle = gravityEvents.find(
      (event) => event.phase === "afterInsert" && event.clearedRows.includes(9)
    );

    expect(result.rowsCleared).toBe(1);
    expect(afterInsertSettle?.gravityMoves).toEqual([]);
    expect(afterInsertClearSettle?.clearedRows).toEqual([9]);
    expect(board.getPiece("insert-a")).toBeUndefined();
    expect(board.getPiece("insert-b")).toBeUndefined();
    expect(afterInsertClearSettle?.piecesAfterGravity.find((piece) => piece.id === "move-me")).toMatchObject({
      row: 9
    });
    expect(afterInsertClearSettle?.piecesAfterGravity.find((piece) => piece.id === "above-insert")).toMatchObject({
      row: 9
    });
  });

  it("enters lose status when upward shift overflows the top row", async () => {
    const board = new BoardModel(10, 8, [
      makePiece({ id: "top", row: 0, col: 0, length: 1 }),
      ...Array.from({ length: 9 }, (_, index) =>
        makePiece({ id: `support-${index + 1}`, row: index + 1, col: 0, length: 1 })
      ),
      makePiece({ id: "move-me", row: 5, col: 2, length: 1 })
    ]);
    const resolver = new TurnResolver(board, {
      state: createPlayingState(),
      rowSpawner: new QueueRowSpawner([[makePiece({ id: "new-next", row: 9, col: 5, length: 1 })]]),
      nextRowPieces: [makePiece({ id: "old-next", row: 9, col: 6, length: 1 })]
    });

    const result = await resolver.resolveMove("move-me", 3);

    expect(result.overflow).toBe(true);
    expect(result.newStatus).toBe("lose");
    expect(resolver.getState().status).toBe("lose");
    expect(board.getPiece("top")).toBeUndefined();
  });
});

function expectBoardToBeStable(board: BoardModel): void {
  for (const piece of board.getPieces()) {
    expect(board.canPieceFallOneRow(piece.id)).toBe(false);
  }
}
