import { DEFAULT_SPLIT_TOOL_CHARGES, DEFAULT_SWEEP_TOOL_CHARGES, ENABLE_TOOLS } from "../config/gameConfig";
import type { BoardModel } from "../models/BoardModel";
import type { IngredientKind, Piece } from "../models/PieceModel";
import { IdFactory } from "../utils/IdFactory";

export type ToolType = "split" | "sweep";

export type ToolCharges = Record<ToolType, number>;

export type ToolUseBlockReason =
  | "disabled"
  | "no_charges"
  | "missing_target"
  | "invalid_target"
  | "target_too_short";

export type ToolUseResult = {
  used: boolean;
  tool: ToolType;
  reason?: ToolUseBlockReason;
  targetPiece?: Piece;
  removedPieces: Piece[];
  createdPieces: Piece[];
  piecesAfterUse: Piece[];
  charges: ToolCharges;
};

const ORDINARY_INGREDIENT_KINDS: ReadonlySet<IngredientKind> = new Set([
  "skewer",
  "sausage",
  "corn",
  "pepper",
  "mushroom",
  "meat",
  "tofu"
]);

export class ToolSystem {
  private readonly idFactory = new IdFactory();
  private charges: ToolCharges;

  constructor(charges: Partial<ToolCharges> = {}) {
    this.charges = {
      split: charges.split ?? DEFAULT_SPLIT_TOOL_CHARGES,
      sweep: charges.sweep ?? DEFAULT_SWEEP_TOOL_CHARGES
    };
  }

  isEnabled(): boolean {
    return ENABLE_TOOLS;
  }

  getCharges(): ToolCharges {
    return { ...this.charges };
  }

  getCharge(tool: ToolType): number {
    return this.charges[tool];
  }

  reset(charges: Partial<ToolCharges> = {}): void {
    this.charges = {
      split: charges.split ?? DEFAULT_SPLIT_TOOL_CHARGES,
      sweep: charges.sweep ?? DEFAULT_SWEEP_TOOL_CHARGES
    };
    this.idFactory.reset();
  }

  useTool(board: BoardModel, tool: ToolType, targetPieceId: string): ToolUseResult {
    if (!this.isEnabled()) {
      return this.createBlockedResult(tool, "disabled");
    }

    if (this.charges[tool] <= 0) {
      return this.createBlockedResult(tool, "no_charges");
    }

    const targetPiece = board.getPiece(targetPieceId);
    if (!targetPiece) {
      return this.createBlockedResult(tool, "missing_target");
    }

    if (!isOrdinaryFoodPiece(targetPiece)) {
      return this.createBlockedResult(tool, "invalid_target", targetPiece);
    }

    const result = tool === "split"
      ? this.useSplitTool(board, targetPiece)
      : this.useSweepTool(board, targetPiece);

    if (result.used) {
      this.charges[tool] -= 1;
      return {
        ...result,
        charges: this.getCharges()
      };
    }

    return result;
  }

  private useSplitTool(board: BoardModel, targetPiece: Piece): ToolUseResult {
    if (targetPiece.length <= 1) {
      return this.createBlockedResult("split", "target_too_short", targetPiece);
    }

    const remainingPieces = board.getPieces().filter((piece) => piece.id !== targetPiece.id);
    const createdPieces: Piece[] = Array.from({ length: targetPiece.length }, (_, offset) => ({
      id: this.idFactory.next(`${targetPiece.kind}-split`),
      row: targetPiece.row,
      col: targetPiece.col + offset,
      length: 1,
      kind: targetPiece.kind,
      draggable: true
    }));

    board.reset([...remainingPieces, ...createdPieces]);

    return {
      used: true,
      tool: "split",
      targetPiece,
      removedPieces: [targetPiece],
      createdPieces,
      piecesAfterUse: board.getPieces(),
      charges: this.getCharges()
    };
  }

  private useSweepTool(board: BoardModel, targetPiece: Piece): ToolUseResult {
    const allPieces = board.getPieces();
    const removedPieces = allPieces.filter(
      (piece) => isOrdinaryFoodPiece(piece) && piece.kind === targetPiece.kind
    );
    const remainingPieces = allPieces.filter((piece) => !removedPieces.some((removed) => removed.id === piece.id));

    board.reset(remainingPieces);

    return {
      used: true,
      tool: "sweep",
      targetPiece,
      removedPieces,
      createdPieces: [],
      piecesAfterUse: board.getPieces(),
      charges: this.getCharges()
    };
  }

  private createBlockedResult(
    tool: ToolType,
    reason: ToolUseBlockReason,
    targetPiece?: Piece
  ): ToolUseResult {
    return {
      used: false,
      tool,
      reason,
      targetPiece,
      removedPieces: [],
      createdPieces: [],
      piecesAfterUse: [],
      charges: this.getCharges()
    };
  }
}

function isOrdinaryFoodPiece(piece: Piece): boolean {
  return ORDINARY_INGREDIENT_KINDS.has(piece.kind) && !piece.hard && !piece.collectable;
}
