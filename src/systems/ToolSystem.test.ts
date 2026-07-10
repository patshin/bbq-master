import { describe, expect, it } from "vitest";
import { BoardModel } from "../models/BoardModel";
import { createPlayingState, makePiece } from "../test/logicTestHelpers";
import { RowSpawner } from "./RowSpawner";
import { ToolSystem } from "./ToolSystem";
import { TurnResolver, type GravityAnimationEvent } from "./TurnResolver";

describe("ToolSystem", () => {
  it("rejects split targets with length 1", () => {
    const board = new BoardModel(10, 8, [
      makePiece({ id: "short", row: 3, col: 0, length: 1, kind: "corn" })
    ]);
    const tools = new ToolSystem({ split: 3 });

    const result = tools.useTool(board, "split", "short");

    expect(result.used).toBe(false);
    expect(result.reason).toBe("target_too_short");
    expect(board.getPiece("short")).toMatchObject({ length: 1 });
  });

  it.each([2, 3, 4] as const)("splits a length %i piece into length=1 pieces", (length) => {
    const board = new BoardModel(10, 8, [
      makePiece({ id: "split-me", row: 3, col: 2, length, kind: "meat" })
    ]);
    const tools = new ToolSystem({ split: 3 });

    const result = tools.useTool(board, "split", "split-me");
    const createdCols = result.createdPieces.map((piece) => piece.col).sort((a, b) => a - b);

    expect(result.used).toBe(true);
    expect(result.removedPieces.map((piece) => piece.id)).toEqual(["split-me"]);
    expect(result.createdPieces).toHaveLength(length);
    expect(result.createdPieces.every((piece) => piece.length === 1)).toBe(true);
    expect(result.createdPieces.every((piece) => piece.row === 3 && piece.kind === "meat")).toBe(true);
    expect(createdCols).toEqual(Array.from({ length }, (_, offset) => 2 + offset));
    expect(board.getPiece("split-me")).toBeUndefined();
  });

  it("sweeps all same-kind ordinary pieces and leaves other kinds", () => {
    const board = new BoardModel(10, 8, [
      makePiece({ id: "target", row: 2, col: 0, length: 2, kind: "sausage" }),
      makePiece({ id: "same-kind", row: 3, col: 0, length: 3, kind: "sausage" }),
      makePiece({ id: "other-kind", row: 4, col: 0, length: 2, kind: "corn" })
    ]);
    const tools = new ToolSystem({ sweep: 3 });

    const result = tools.useTool(board, "sweep", "target");

    expect(result.used).toBe(true);
    expect(result.removedPieces.map((piece) => piece.id).sort()).toEqual(["same-kind", "target"]);
    expect(board.getPiece("target")).toBeUndefined();
    expect(board.getPiece("same-kind")).toBeUndefined();
    expect(board.getPiece("other-kind")).toMatchObject({ kind: "corn" });
  });

  it("does not affect hard pieces with the same kind", () => {
    const board = new BoardModel(10, 8, [
      makePiece({ id: "target", row: 2, col: 0, length: 2, kind: "sausage" }),
      makePiece({
        id: "hard-same-kind",
        row: 3,
        col: 0,
        length: 2,
        kind: "sausage",
        draggable: false,
        hard: true
      })
    ]);
    const tools = new ToolSystem({ split: 3, sweep: 3 });

    expect(tools.useTool(board, "split", "hard-same-kind")).toMatchObject({
      used: false,
      reason: "invalid_target"
    });

    const sweepResult = tools.useTool(board, "sweep", "target");

    expect(sweepResult.used).toBe(true);
    expect(board.getPiece("target")).toBeUndefined();
    expect(board.getPiece("hard-same-kind")).toMatchObject({ hard: true, kind: "sausage" });
  });

  it("does not insert next rows or consume energy when a tool is resolved", async () => {
    const gravityEvents: GravityAnimationEvent[] = [];
    const board = new BoardModel(10, 8, [
      makePiece({ id: "split-me", row: 3, col: 2, length: 2, kind: "tofu" })
    ]);
    const oldNextRow = [makePiece({ id: "old-next", row: 9, col: 6, length: 1 })];
    const resolver = new TurnResolver(board, {
      state: createPlayingState(),
      rowSpawner: new RowSpawner(5),
      nextRowPieces: oldNextRow,
      animationHooks: {
        gravity: (event) => {
          gravityEvents.push(event);
        }
      }
    });

    const result = await resolver.resolveToolUse("split", "split-me");
    const state = resolver.getState();
    const afterToolGravity = gravityEvents.find((event) => event.phase === "afterTool");
    const splitPieces = board.getPieces().filter((piece) => piece.kind === "tofu");

    expect(result.used).toBe(true);
    expect(result.insertedPreview).toBe(false);
    expect(result.energyConsumed).toBe(0);
    expect(state.steps).toBe(0);
    expect(state.energy).toBe(100);
    expect(board.getPiece("old-next")).toBeUndefined();
    expect(state.nextRowPreview).toEqual([{ col: 6, length: 1 }]);
    expect(afterToolGravity?.gravityMoves.some((move) => move.pieceId.startsWith("tofu-split"))).toBe(true);
    expect(splitPieces).toHaveLength(2);
    expect(splitPieces.every((piece) => piece.row === 9)).toBe(true);
    expectBoardToBeStable(board);
  });
});

function expectBoardToBeStable(board: BoardModel): void {
  for (const piece of board.getPieces()) {
    expect(board.canPieceFallOneRow(piece.id)).toBe(false);
  }
}
