import Phaser from "phaser";
import { GAME_CONFIG, SNAP_DURATION_MS } from "../config/gameConfig";
import type { BoardModel } from "../models/BoardModel";
import type { GameStatus } from "../models/GameState";
import type { HorizontalMoveBounds, NextRowPreviewSegment, Piece } from "../models/PieceModel";
import { DynamicBoardRenderer } from "../render/DynamicBoardRenderer";
import { DynamicPieceRenderer } from "../render/DynamicPieceRenderer";

const INVALID_BOUNCE_DURATION_MS = 120;

export type MoveResolution = {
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

export type InputControllerOptions = {
  scene: Phaser.Scene;
  board: BoardModel;
  pieceRenderer: DynamicPieceRenderer;
  getPieces: () => Piece[];
  resolveMove: (pieceId: string, targetCol: number) => Promise<MoveResolution>;
  onBoardChanged: (result: MoveResolution) => void;
  onInvalidMove?: () => void;
  onNoOpMove?: () => void;
  onMoveRejected?: () => void;
  onDragStart?: () => void;
  onSnap?: () => void;
  onResolvingStart?: () => void;
};

type DragState = {
  piece: Piece;
  originalCol: number;
  pointerId: number;
  pointerOffsetX: number;
  movementBounds: HorizontalMoveBounds;
  currentPixelX: number;
  rawTargetCol: number;
  previewCol: number;
  releaseValid: boolean;
};

export class InputController {
  private locked = false;
  private options: InputControllerOptions | null = null;
  private activeDrag: DragState | null = null;
  private capturedPointerTarget: Element | null = null;
  private capturedPointerId: number | null = null;

  constructor(options?: InputControllerOptions) {
    if (options) {
      this.bind(options);
    }
  }

  bind(options: InputControllerOptions): void {
    this.destroy();
    this.options = options;
    options.scene.input.on(Phaser.Input.Events.POINTER_DOWN, this.handlePointerDown, this);
    options.scene.input.on(Phaser.Input.Events.POINTER_MOVE, this.handlePointerMove, this);
    options.scene.input.on(Phaser.Input.Events.POINTER_UP, this.handlePointerUp, this);
    options.scene.input.on(Phaser.Input.Events.POINTER_UP_OUTSIDE, this.handlePointerUp, this);
    options.scene.events.once(Phaser.Scenes.Events.SHUTDOWN, this.destroy, this);
  }

  lock(): void {
    this.locked = true;
  }

  unlock(): void {
    this.locked = false;
  }

  isLocked(): boolean {
    return this.locked;
  }

  destroy(): void {
    if (!this.options) {
      return;
    }

    this.options.scene.input.off(Phaser.Input.Events.POINTER_DOWN, this.handlePointerDown, this);
    this.options.scene.input.off(Phaser.Input.Events.POINTER_MOVE, this.handlePointerMove, this);
    this.options.scene.input.off(Phaser.Input.Events.POINTER_UP, this.handlePointerUp, this);
    this.options.scene.input.off(Phaser.Input.Events.POINTER_UP_OUTSIDE, this.handlePointerUp, this);
    this.options.scene.events.off(Phaser.Scenes.Events.SHUTDOWN, this.destroy, this);
    this.options.pieceRenderer.clearDragState();
    this.activeDrag = null;
    this.releaseCapturedPointer();
    this.options = null;
  }

  private handlePointerDown(pointer: Phaser.Input.Pointer): void {
    if (this.locked || !this.options || this.activeDrag) {
      return;
    }

    const piece = this.findDraggablePieceAt(pointer.x, pointer.y);
    if (!piece) {
      return;
    }

    const movementBounds = this.options.board.getHorizontalMoveBounds(piece.id);
    if (!movementBounds) {
      return;
    }

    const rect = DynamicPieceRenderer.getPieceRect(piece);
    const drag: DragState = {
      piece,
      originalCol: piece.col,
      pointerId: pointer.id,
      pointerOffsetX: pointer.x - rect.x,
      movementBounds,
      currentPixelX: rect.x,
      rawTargetCol: piece.col,
      previewCol: piece.col,
      releaseValid: true
    };

    this.activeDrag = drag;
    this.capturePointer(pointer);
    this.options.onDragStart?.();
    this.options.pieceRenderer.renderPieces(this.options.getPieces(), { hiddenPieceId: piece.id });
    this.options.pieceRenderer.renderDragState({
      piece,
      pixelX: rect.x,
      previewCol: piece.col,
      valid: true
    });
  }

  private handlePointerMove(pointer: Phaser.Input.Pointer): void {
    if (this.locked || !this.options || !this.activeDrag) {
      return;
    }

    if (pointer.id !== this.activeDrag.pointerId) {
      return;
    }

    this.updateDragFromPointer(this.activeDrag, pointer.x);
  }

  private handlePointerUp(pointer: Phaser.Input.Pointer): void {
    if (!this.options || !this.activeDrag) {
      return;
    }

    if (pointer.id !== this.activeDrag.pointerId) {
      return;
    }

    if (this.locked) {
      this.options.pieceRenderer.clearDragState();
      this.options.pieceRenderer.renderPieces(this.options.getPieces());
      this.activeDrag = null;
      this.releaseCapturedPointer();
      return;
    }

    this.updateDragFromPointer(this.activeDrag, pointer.x);
    const drag = this.activeDrag;
    this.activeDrag = null;
    this.releaseCapturedPointer();
    void this.finishDrag(drag);
  }

  private capturePointer(pointer: Phaser.Input.Pointer): void {
    const event = pointer.event as PointerEvent | undefined;
    const target = event?.target;

    if (!event || typeof event.pointerId !== "number" || !(target instanceof Element) || !("setPointerCapture" in target)) {
      return;
    }

    try {
      target.setPointerCapture(event.pointerId);
      this.capturedPointerTarget = target;
      this.capturedPointerId = event.pointerId;
    } catch {
      this.capturedPointerTarget = null;
      this.capturedPointerId = null;
    }
  }

  private releaseCapturedPointer(): void {
    if (!this.capturedPointerTarget || this.capturedPointerId === null || !("releasePointerCapture" in this.capturedPointerTarget)) {
      this.capturedPointerTarget = null;
      this.capturedPointerId = null;
      return;
    }

    try {
      this.capturedPointerTarget.releasePointerCapture(this.capturedPointerId);
    } catch {
      // Some browsers auto-release on pointerup; the drag state is already complete.
    }

    this.capturedPointerTarget = null;
    this.capturedPointerId = null;
  }

  private async finishDrag(drag: DragState): Promise<void> {
    const options = this.options;
    if (!options) {
      return;
    }

    this.lock();

    if (!drag.releaseValid) {
      options.onInvalidMove?.();
      await this.animateDragTo(drag, this.getPiecePixelX(drag.piece, drag.originalCol), INVALID_BOUNCE_DURATION_MS, false);
      this.finishWithoutMove(options);
      return;
    }

    if (drag.rawTargetCol === drag.originalCol) {
      options.onNoOpMove?.();
      await this.animateDragTo(drag, this.getPiecePixelX(drag.piece, drag.originalCol), SNAP_DURATION_MS, true);
      this.finishWithoutMove(options);
      return;
    }

    const targetCol = drag.rawTargetCol;
    await this.animateDragTo(drag, this.getPiecePixelX(drag.piece, targetCol), SNAP_DURATION_MS, true);
    options.onSnap?.();

    options.onResolvingStart?.();
    const result = await options.resolveMove(drag.piece.id, targetCol);
    if (!result.moved) {
      options.onMoveRejected?.();
      await this.animateDragTo(drag, this.getPiecePixelX(drag.piece, drag.originalCol), INVALID_BOUNCE_DURATION_MS, false);
      this.finishWithoutMove(options);
      return;
    }

    options.pieceRenderer.clearDragState();
    options.onBoardChanged(result);

    if (result.newStatus === "playing") {
      this.unlock();
    }
  }

  private finishWithoutMove(options: InputControllerOptions): void {
    options.pieceRenderer.clearDragState();
    options.pieceRenderer.renderPieces(options.getPieces());
    this.unlock();
  }

  private updateDragFromPointer(drag: DragState, pointerX: number): void {
    if (!this.options) {
      return;
    }

    const proposedPixelX = pointerX - drag.pointerOffsetX;
    const rawTargetCol = this.pixelXToCol(drag.piece, proposedPixelX);
    const previewCol = Phaser.Math.Clamp(rawTargetCol, 0, GAME_CONFIG.cols - drag.piece.length);
    const minPixelX = this.getPiecePixelX(drag.piece, drag.movementBounds.minCol);
    const maxPixelX = this.getPiecePixelX(drag.piece, drag.movementBounds.maxCol);
    const currentPixelX = Phaser.Math.Clamp(proposedPixelX, minPixelX, maxPixelX);

    drag.currentPixelX = currentPixelX;
    drag.rawTargetCol = rawTargetCol;
    drag.previewCol = previewCol;
    drag.releaseValid = this.isReleaseTargetValid(drag, rawTargetCol);

    this.options.pieceRenderer.renderDragState({
      piece: drag.piece,
      pixelX: currentPixelX,
      previewCol,
      valid: drag.releaseValid
    });
  }

  private animateDragTo(
    drag: DragState,
    targetPixelX: number,
    duration: number,
    valid: boolean
  ): Promise<void> {
    return new Promise((resolve) => {
      const options = this.options;
      if (!options) {
        resolve();
        return;
      }

      const tweenState = { x: drag.currentPixelX };
      options.scene.tweens.add({
        targets: tweenState,
        x: targetPixelX,
        duration,
        ease: "Quad.easeOut",
        onUpdate: () => {
          options.pieceRenderer.renderDragState({
            piece: drag.piece,
            pixelX: tweenState.x,
            previewCol: drag.releaseValid ? drag.previewCol : drag.originalCol,
            valid
          });
        },
        onComplete: () => {
          drag.currentPixelX = targetPixelX;
          resolve();
        }
      });
    });
  }

  private findDraggablePieceAt(x: number, y: number): Piece | null {
    if (!this.options || !isPointerInsideBoardCells(x, y)) {
      return null;
    }

    const pieces = [...this.options.getPieces()].reverse();
    return pieces.find((piece) => isOrdinaryDraggablePiece(piece) && containsPoint(DynamicPieceRenderer.getPieceRect(piece), x, y)) ?? null;
  }

  private isReleaseTargetValid(drag: DragState, targetCol: number): boolean {
    if (!this.options) {
      return false;
    }

    const maxBoardCol = GAME_CONFIG.cols - drag.piece.length;
    if (targetCol < 0 || targetCol > maxBoardCol) {
      return false;
    }

    if (targetCol < drag.movementBounds.minCol || targetCol > drag.movementBounds.maxCol) {
      return false;
    }

    return this.options.board.canMovePieceTo(drag.piece.id, targetCol);
  }

  private pixelXToCol(piece: Piece, pixelX: number): number {
    const metrics = DynamicBoardRenderer.getMetrics();
    const firstColX = this.getPiecePixelX(piece, 0);
    return Math.round((pixelX - firstColX) / metrics.stepX);
  }

  private getPiecePixelX(piece: Piece, col: number): number {
    return DynamicPieceRenderer.getPieceRect(piece, col).x;
  }
}

function isOrdinaryDraggablePiece(piece: Piece): boolean {
  return piece.draggable && piece.kind !== "token" && piece.kind !== "hard" && !piece.collectable && !piece.hard;
}

function isPointerInsideBoardCells(x: number, y: number): boolean {
  const metrics = DynamicBoardRenderer.getMetrics();
  return (
    x >= metrics.innerX &&
    x <= metrics.innerX + metrics.innerWidth &&
    y >= metrics.innerY &&
    y <= metrics.innerY + metrics.innerHeight
  );
}

function containsPoint(rect: { x: number; y: number; width: number; height: number }, x: number, y: number): boolean {
  return x >= rect.x && x <= rect.x + rect.width && y >= rect.y && y <= rect.y + rect.height;
}
