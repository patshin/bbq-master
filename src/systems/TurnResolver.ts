import { BoardModel } from "../models/BoardModel";
import { createInitialGameState, type GameState, type GameStatus } from "../models/GameState";
import type { GravityMove, GravityResult, NextRowPreviewSegment, Piece } from "../models/PieceModel";
import { DifficultySystem } from "./DifficultySystem";
import { EnergySystem } from "./EnergySystem";
import { initializeNewBoard } from "./InitialBoardFactory";
import { RowSpawner } from "./RowSpawner";
import { ScoreSystem } from "./ScoreSystem";
import { TaskSystem } from "./TaskSystem";
import { ToolSystem, type ToolCharges, type ToolType, type ToolUseBlockReason } from "./ToolSystem";

export type TurnResult = {
  moved: boolean;
  scoreGained: number;
  rowsCleared: number;
  collectedTokens: number;
  overflow: boolean;
  taskCompleted: boolean;
  energyConsumed: number;
  insertedPreview: boolean;
  nextRowPreview: NextRowPreviewSegment[];
  newStatus: GameStatus;
};

export type InputLockController = {
  lock: () => void;
  unlock: () => void;
  isLocked?: () => boolean;
};

export type TurnResolverOptions = {
  state?: GameState;
  rowSpawner?: RowSpawner;
  scoreSystem?: ScoreSystem;
  energySystem?: EnergySystem;
  taskSystem?: TaskSystem;
  toolSystem?: ToolSystem;
  inputController?: InputLockController;
  difficultySystem?: DifficultySystem;
  nextRowPieces?: Piece[];
  animationHooks?: TurnAnimationHooks;
};

export type ToolResolutionBlockReason = ToolUseBlockReason | "not_playing";

export type ToolResolutionResult = {
  used: boolean;
  tool: ToolType;
  reason?: ToolResolutionBlockReason;
  scoreGained: number;
  rowsCleared: number;
  collectedTokens: number;
  taskCompleted: boolean;
  energyConsumed: 0;
  insertedPreview: false;
  nextRowPreview: NextRowPreviewSegment[];
  newStatus: GameStatus;
  charges: ToolCharges;
};

export type RewardClaimResult = {
  claimed: boolean;
  energyReward: number;
  energy: number;
  taskProgress: number;
  newStatus: GameStatus;
};

export type ClearAnimationPhase = "afterMove" | "afterInsert" | "afterTool";

export type MoveAppliedAnimationEvent = {
  pieceId: string;
  targetCol: number;
  pieces: Piece[];
};

export type ClearRowsAnimationEvent = {
  phase: ClearAnimationPhase;
  clearedRows: number[];
  removedPieces: Piece[];
  collectedTokens: Piece[];
  piecesBeforeClear: Piece[];
  piecesAfterClear: Piece[];
};

export type GravityAnimationEvent = {
  phase: ClearAnimationPhase;
  clearedRows: number[];
  piecesBeforeGravity: Piece[];
  piecesAfterGravity: Piece[];
  gravityMoves: GravityMove[];
};

export type ShiftUpAnimationEvent = {
  piecesBeforeShift: Piece[];
  incomingPieces: Piece[];
  previousPreview: NextRowPreviewSegment[];
  shiftedPieces: Piece[];
  insertedPieces: Piece[];
  rejectedPieces: Piece[];
  removedOverflowPieces: Piece[];
  piecesAfterShift: Piece[];
  overflow: boolean;
};

export type PreviewRefreshAnimationEvent = {
  previousPreview: NextRowPreviewSegment[];
  nextRowPreview: NextRowPreviewSegment[];
};

export type ToolAppliedAnimationEvent = {
  tool: ToolType;
  targetPiece?: Piece;
  removedPieces: Piece[];
  createdPieces: Piece[];
  piecesAfterUse: Piece[];
};

export type TurnAnimationHooks = {
  moveApplied?: (event: MoveAppliedAnimationEvent) => Promise<void> | void;
  toolApplied?: (event: ToolAppliedAnimationEvent) => Promise<void> | void;
  clearRows?: (event: ClearRowsAnimationEvent) => Promise<void> | void;
  gravity?: (event: GravityAnimationEvent) => Promise<void> | void;
  shiftUpAndInsert?: (event: ShiftUpAnimationEvent) => Promise<void> | void;
  previewRefresh?: (event: PreviewRefreshAnimationEvent) => Promise<void> | void;
};

type ClearPassResult = {
  scoreGained: number;
  rowsCleared: number;
  collectedTokens: number;
  taskCompleted: boolean;
};

const EMPTY_CLEAR_PASS_RESULT: ClearPassResult = {
  scoreGained: 0,
  rowsCleared: 0,
  collectedTokens: 0,
  taskCompleted: false
};

export class TurnResolver {
  private readonly state: GameState;
  private readonly rowSpawner: RowSpawner;
  private readonly scoreSystem: ScoreSystem;
  private readonly energySystem: EnergySystem;
  private readonly taskSystem: TaskSystem;
  private readonly toolSystem: ToolSystem;
  private readonly inputController: InputLockController;
  private readonly difficultySystem: DifficultySystem;
  private animationHooks: TurnAnimationHooks;

  constructor(private readonly board: BoardModel, options: TurnResolverOptions = {}) {
    this.state = options.state ?? createInitialGameState();
    this.rowSpawner = options.rowSpawner ?? new RowSpawner();
    this.scoreSystem = options.scoreSystem ?? new ScoreSystem();
    this.energySystem = options.energySystem ?? new EnergySystem();
    this.taskSystem = options.taskSystem ?? new TaskSystem();
    this.toolSystem = options.toolSystem ?? new ToolSystem();
    this.inputController = options.inputController ?? new NoopInputLockController();
    this.difficultySystem = options.difficultySystem ?? new DifficultySystem();
    this.animationHooks = options.animationHooks ?? {};

    if (options.nextRowPieces) {
      this.setNextRowPieces(options.nextRowPieces);
    } else if (this.state.nextRowPieces.length === 0) {
      this.generateNextRowPieces();
    } else {
      this.state.nextRowPreview = this.rowSpawner.previewFromPieces(this.state.nextRowPieces);
    }

    this.syncStateFromSystems();
  }

  getState(): GameState {
    return {
      ...this.state,
      nextRowPieces: this.state.nextRowPieces.map((piece) => ({ ...piece })),
      nextRowPreview: this.state.nextRowPreview.map((segment) => ({ ...segment }))
    };
  }

  getNextRowPieces(): Piece[] {
    return this.state.nextRowPieces.map((piece) => ({ ...piece }));
  }

  getToolCharges(): ToolCharges {
    return this.toolSystem.getCharges();
  }

  setNextRowPieces(pieces: Piece[]): void {
    this.state.nextRowPieces = pieces.map((piece) => ({ ...piece }));
    this.state.nextRowPreview = this.rowSpawner.previewFromPieces(this.state.nextRowPieces);
  }

  setAnimationHooks(animationHooks: TurnAnimationHooks): void {
    this.animationHooks = animationHooks;
  }

  pause(): GameStatus {
    if (this.state.status === "playing") {
      this.inputController.lock();
      this.state.status = "paused";
    }

    return this.state.status;
  }

  resume(): GameStatus {
    if (this.state.status === "paused") {
      this.state.status = "playing";
      this.inputController.unlock();
    }

    return this.state.status;
  }

  restart(pieces?: Piece[]): void {
    this.scoreSystem.reset();
    this.energySystem.reset();
    this.taskSystem.reset();
    this.toolSystem.reset();

    this.state.status = "playing";
    this.state.score = 0;
    this.state.steps = 0;
    this.state.multiplier = this.difficultySystem.getConfigForStep(0).multiplier;
    this.state.energy = this.energySystem.getEnergy();
    this.state.taskProgress = this.taskSystem.getProgress();
    this.state.rowsClearedTotal = 0;
    this.state.highestCombo = 0;

    if (pieces) {
      this.board.reset(pieces);
      this.board.settleGravityUntilStable();
      this.generateNextRowPieces();
    } else {
      const setup = initializeNewBoard(this.board, this.rowSpawner, this.state.steps);
      this.state.nextRowPieces = setup.nextRowPieces;
      this.state.nextRowPreview = setup.nextRowPreview;
    }

    this.inputController.unlock();
  }

  claimReward(): RewardClaimResult {
    const reward = this.taskSystem.claimReward();

    if (!reward.claimed) {
      return {
        claimed: false,
        energyReward: 0,
        energy: this.state.energy,
        taskProgress: this.state.taskProgress,
        newStatus: this.state.status
      };
    }

    this.state.energy = this.energySystem.addEnergy(reward.energyReward);
    this.state.taskProgress = reward.taskProgress;
    this.state.status = "playing";
    this.inputController.unlock();

    return {
      claimed: true,
      energyReward: reward.energyReward,
      energy: this.state.energy,
      taskProgress: this.state.taskProgress,
      newStatus: this.state.status
    };
  }

  async resolveMove(pieceId: string, targetCol: number): Promise<TurnResult> {
    if (this.state.status !== "playing") {
      return this.createTurnResult({ moved: false });
    }

    const piece = this.board.getPiece(pieceId);
    if (!piece || piece.col === targetCol || !this.board.canMovePieceTo(pieceId, targetCol)) {
      return this.createTurnResult({ moved: false });
    }

    if (!this.energySystem.canAffordMove(this.state.steps)) {
      return this.createTurnResult({ moved: false });
    }

    this.inputController.lock();
    this.state.status = "resolving";

    const moved = this.board.movePiece(pieceId, targetCol);
    if (!moved) {
      this.inputController.unlock();
      this.state.status = "playing";
      return this.createTurnResult({ moved: false, newStatus: "playing" });
    }

    const energySpend = this.energySystem.spendForValidMove(this.state.steps);
    if (!energySpend.spent) {
      this.inputController.unlock();
      this.state.status = "playing";
      return this.createTurnResult({ moved: false, newStatus: "playing" });
    }

    this.state.energy = energySpend.energy;
    this.state.steps += 1;

    await this.animationHooks.moveApplied?.({
      pieceId,
      targetCol,
      pieces: this.board.getPieces()
    });

    await this.settleGravity("afterMove");
    const afterMoveClears = await this.resolveClears("afterMove");
    const incomingPieces = this.getNextRowPieces();
    const piecesBeforeShift = this.board.getPieces();
    const previousPreview = this.state.nextRowPreview.map((segment) => ({ ...segment }));
    const shiftResult = this.board.shiftUpAndInsertBottom(incomingPieces);
    const insertedPreview = shiftResult.rejectedPieces.length === 0;
    const overflow = shiftResult.overflow || shiftResult.rejectedPieces.length > 0;
    await this.animationHooks.shiftUpAndInsert?.({
      piecesBeforeShift,
      incomingPieces,
      previousPreview,
      shiftedPieces: shiftResult.shiftedPieces,
      insertedPieces: shiftResult.insertedPieces,
      rejectedPieces: shiftResult.rejectedPieces,
      removedOverflowPieces: shiftResult.removedOverflowPieces,
      piecesAfterShift: this.board.getPieces(),
      overflow
    });

    await this.settleGravity("afterInsert");
    const afterInsertClears = await this.resolveClears("afterInsert");

    const previewBeforeRefresh = this.state.nextRowPreview.map((segment) => ({ ...segment }));
    this.generateNextRowPieces();
    await this.animationHooks.previewRefresh?.({
      previousPreview: previewBeforeRefresh,
      nextRowPreview: this.state.nextRowPreview.map((segment) => ({ ...segment }))
    });
    this.state.multiplier = this.difficultySystem.getConfigForStep(this.state.steps).multiplier;

    const scoreGained = afterMoveClears.scoreGained + afterInsertClears.scoreGained;
    const rowsCleared = afterMoveClears.rowsCleared + afterInsertClears.rowsCleared;
    const collectedTokens = afterMoveClears.collectedTokens + afterInsertClears.collectedTokens;
    const taskCompleted = afterMoveClears.taskCompleted || afterInsertClears.taskCompleted;
    const highestComboThisTurn = Math.max(afterMoveClears.rowsCleared, afterInsertClears.rowsCleared);

    this.state.rowsClearedTotal += rowsCleared;
    this.state.highestCombo = Math.max(this.state.highestCombo, highestComboThisTurn);

    this.state.status = this.resolveStatus(overflow, taskCompleted);

    if (this.state.status === "playing") {
      this.inputController.unlock();
    }

    return this.createTurnResult({
      moved: true,
      scoreGained,
      rowsCleared,
      collectedTokens,
      overflow,
      taskCompleted,
      energyConsumed: energySpend.cost,
      insertedPreview,
      newStatus: this.state.status
    });
  }

  async resolveToolUse(tool: ToolType, targetPieceId: string): Promise<ToolResolutionResult> {
    if (this.state.status !== "playing") {
      return this.createToolResolutionResult(tool, {
        used: false,
        reason: "not_playing"
      });
    }

    const toolResult = this.toolSystem.useTool(this.board, tool, targetPieceId);
    if (!toolResult.used) {
      return this.createToolResolutionResult(tool, {
        used: false,
        reason: toolResult.reason,
        charges: toolResult.charges
      });
    }

    this.inputController.lock();
    this.state.status = "resolving";

    await this.animationHooks.toolApplied?.({
      tool,
      targetPiece: toolResult.targetPiece,
      removedPieces: toolResult.removedPieces,
      createdPieces: toolResult.createdPieces,
      piecesAfterUse: toolResult.piecesAfterUse
    });

    await this.settleGravity("afterTool");
    const clearResult = await this.resolveClears("afterTool");

    this.state.rowsClearedTotal += clearResult.rowsCleared;
    this.state.highestCombo = Math.max(this.state.highestCombo, clearResult.rowsCleared);
    this.state.multiplier = this.difficultySystem.getConfigForStep(this.state.steps).multiplier;
    this.state.status = this.resolveStatus(false, clearResult.taskCompleted);

    if (this.state.status === "playing") {
      this.inputController.unlock();
    }

    return this.createToolResolutionResult(tool, {
      used: true,
      scoreGained: clearResult.scoreGained,
      rowsCleared: clearResult.rowsCleared,
      collectedTokens: clearResult.collectedTokens,
      taskCompleted: clearResult.taskCompleted,
      newStatus: this.state.status,
      charges: toolResult.charges
    });
  }

  private async resolveClears(phase: ClearAnimationPhase): Promise<ClearPassResult> {
    let totalScoreGained = 0;
    let totalRowsCleared = 0;
    let totalCollectedTokens = 0;
    let taskCompleted = false;
    let fullRows = this.board.getFullRows();

    while (fullRows.length > 0) {
      const piecesBeforeClear = this.board.getPieces();
      const clearResult = this.board.clearRows(fullRows);
      const piecesAfterClear = this.board.getPieces();

      await this.animationHooks.clearRows?.({
        phase,
        clearedRows: clearResult.clearedRows,
        removedPieces: clearResult.removedPieces,
        collectedTokens: clearResult.collectedTokens,
        piecesBeforeClear,
        piecesAfterClear
      });

      await this.settleGravity(phase, clearResult.clearedRows);

      const scoreResult = this.scoreSystem.resolveClearScore(this.state.steps, clearResult.clearedRows.length);
      const taskResult = this.taskSystem.collectTokens(clearResult.collectedTokens.length);

      this.state.score = scoreResult.totalScore;
      this.state.taskProgress = taskResult.taskProgress;

      totalScoreGained += scoreResult.scoreGain;
      totalRowsCleared += clearResult.clearedRows.length;
      totalCollectedTokens += taskResult.collectedTokens;
      taskCompleted = taskCompleted || taskResult.completed;
      fullRows = this.board.getFullRows();
    }

    if (totalRowsCleared === 0) {
      return EMPTY_CLEAR_PASS_RESULT;
    }

    return {
      scoreGained: totalScoreGained,
      rowsCleared: totalRowsCleared,
      collectedTokens: totalCollectedTokens,
      taskCompleted
    };
  }

  private async settleGravity(phase: ClearAnimationPhase, clearedRows: number[] = []): Promise<GravityResult> {
    const piecesBeforeGravity = this.board.getPieces();
    const gravityResult = this.board.settleGravityUntilStable();
    const piecesAfterGravity = this.board.getPieces();

    await this.animationHooks.gravity?.({
      phase,
      clearedRows,
      piecesBeforeGravity,
      piecesAfterGravity,
      gravityMoves: gravityResult.moves
    });

    return gravityResult;
  }

  private generateNextRowPieces(): void {
    this.state.nextRowPieces = this.rowSpawner.generateBottomRow(this.state.steps);
    this.state.nextRowPreview = this.rowSpawner.previewFromPieces(this.state.nextRowPieces);
  }

  private resolveStatus(overflow: boolean, taskCompleted: boolean): GameStatus {
    if (overflow) {
      return "lose";
    }

    if (taskCompleted) {
      return "reward";
    }

    return "playing";
  }

  private createTurnResult(overrides: Partial<TurnResult>): TurnResult {
    return {
      moved: false,
      scoreGained: 0,
      rowsCleared: 0,
      collectedTokens: 0,
      overflow: false,
      taskCompleted: false,
      energyConsumed: 0,
      insertedPreview: false,
      nextRowPreview: this.state.nextRowPreview.map((segment) => ({ ...segment })),
      newStatus: this.state.status,
      ...overrides
    };
  }

  private createToolResolutionResult(
    tool: ToolType,
    overrides: Partial<ToolResolutionResult> = {}
  ): ToolResolutionResult {
    return {
      used: false,
      tool,
      scoreGained: 0,
      rowsCleared: 0,
      collectedTokens: 0,
      taskCompleted: false,
      energyConsumed: 0,
      insertedPreview: false,
      nextRowPreview: this.state.nextRowPreview.map((segment) => ({ ...segment })),
      newStatus: this.state.status,
      charges: this.toolSystem.getCharges(),
      ...overrides
    };
  }

  private syncStateFromSystems(): void {
    this.state.score = this.scoreSystem.getScore();
    this.state.energy = this.energySystem.getEnergy();
    this.state.taskProgress = this.taskSystem.getProgress();
    this.state.multiplier = this.difficultySystem.getConfigForStep(this.state.steps).multiplier;
  }
}

class NoopInputLockController implements InputLockController {
  private locked = false;

  lock(): void {
    this.locked = true;
  }

  unlock(): void {
    this.locked = false;
  }

  isLocked(): boolean {
    return this.locked;
  }
}
