import Phaser from "phaser";
import { CLEAR_FLASH_MS, GRAVITY_DROP_MS, SHIFT_UP_MS } from "../config/gameConfig";
import type {
  ClearRowsAnimationEvent,
  GravityAnimationEvent,
  ShiftUpAnimationEvent
} from "../systems/TurnResolver";
import { GAMEPLAY_RECTS } from "../config/uiCoordinates";
import { DynamicBoardRenderer } from "./DynamicBoardRenderer";
import { DynamicPieceRenderer } from "./DynamicPieceRenderer";
import { FloatingFeedbackLayer } from "./FloatingFeedbackLayer";
import { NextRowPreviewRenderer } from "./NextRowPreviewRenderer";

export { FloatingFeedbackLayer } from "./FloatingFeedbackLayer";

const PREVIEW_FADE_MS = 180;
const TOKEN_FLY_MS = 260;

export class EffectsRenderer {
  private readonly flashGraphics: Phaser.GameObjects.Graphics;
  private readonly movingPiecesGraphics: Phaser.GameObjects.Graphics;
  private readonly boardDimGraphics: Phaser.GameObjects.Graphics;

  constructor(
    private readonly scene: Phaser.Scene,
    private readonly pieceRenderer: DynamicPieceRenderer,
    private readonly nextRowPreviewRenderer: NextRowPreviewRenderer
  ) {
    this.flashGraphics = scene.add.graphics().setDepth(26);
    this.movingPiecesGraphics = scene.add.graphics().setDepth(27);
    this.boardDimGraphics = scene.add.graphics().setDepth(28);
  }

  clear(): void {
    this.flashGraphics.clear();
    this.movingPiecesGraphics.clear();
    this.boardDimGraphics.clear();
  }

  async playClearRows(event: ClearRowsAnimationEvent): Promise<void> {
    if (event.clearedRows.length === 0) {
      return;
    }

    this.pieceRenderer.renderPieces(event.piecesAfterClear);
    const tokenAnimations = event.collectedTokens.map((token) => this.playTokenFly(token));
    const progress = { value: 0 };

    await this.tween(progress, { value: 1 }, CLEAR_FLASH_MS, "Sine.easeOut", () => {
      const fade = 1 - progress.value;
      this.drawRowFlash(event.clearedRows, progress.value);
      this.movingPiecesGraphics.clear();

      for (const piece of event.removedPieces) {
        this.pieceRenderer.drawPieceToGraphics(piece, this.movingPiecesGraphics, {
          alpha: fade,
          scale: 1 + progress.value * 0.03
        });
      }
    });

    this.flashGraphics.clear();
    this.movingPiecesGraphics.clear();
    await Promise.all(tokenAnimations);
  }

  async playGravity(event: GravityAnimationEvent): Promise<void> {
    if (!hasRowMovement(event.piecesBeforeGravity, event.piecesAfterGravity)) {
      this.pieceRenderer.renderPieces(event.piecesAfterGravity);
      return;
    }

    this.pieceRenderer.renderPieces([]);
    const progress = { value: 0 };
    const afterById = new Map(event.piecesAfterGravity.map((piece) => [piece.id, piece]));

    await this.tween(progress, { value: 1 }, GRAVITY_DROP_MS, "Quad.easeInOut", () => {
      this.movingPiecesGraphics.clear();

      for (const beforePiece of event.piecesBeforeGravity) {
        const afterPiece = afterById.get(beforePiece.id);
        if (!afterPiece) {
          continue;
        }

        this.drawInterpolatedPiece(beforePiece, afterPiece, progress.value);
      }
    });

    this.movingPiecesGraphics.clear();
    this.pieceRenderer.renderPieces(event.piecesAfterGravity);
  }

  async playShiftUpAndInsert(event: ShiftUpAnimationEvent): Promise<void> {
    this.nextRowPreviewRenderer.render([]);
    this.pieceRenderer.renderPieces([]);

    const progress = { value: 0 };
    const shiftedById = new Map(event.shiftedPieces.map((piece) => [piece.id, piece]));
    const overflowById = new Map(event.removedOverflowPieces.map((piece) => [piece.id, piece]));

    await this.tween(progress, { value: 1 }, SHIFT_UP_MS, "Quad.easeInOut", () => {
      this.movingPiecesGraphics.clear();

      for (const beforePiece of event.piecesBeforeShift) {
        const shiftedPiece = shiftedById.get(beforePiece.id);
        if (shiftedPiece) {
          this.drawInterpolatedPiece(beforePiece, shiftedPiece, progress.value);
          continue;
        }

        if (overflowById.has(beforePiece.id)) {
          const overflowTarget = { ...beforePiece, row: -1 };
          this.drawInterpolatedPiece(beforePiece, overflowTarget, progress.value, 1 - progress.value * 0.65);
        }
      }

      for (const insertedPiece of event.insertedPieces) {
        const endRect = DynamicPieceRenderer.getPieceRect(insertedPiece);
        const startY = getPreviewSlotY() + 2;
        const pixelY = Phaser.Math.Linear(startY, endRect.y, progress.value);
        this.pieceRenderer.drawPieceToGraphics(insertedPiece, this.movingPiecesGraphics, {
          pixelY,
          alpha: Math.min(1, progress.value + 0.2)
        });
      }
    });

    this.movingPiecesGraphics.clear();
    this.pieceRenderer.renderPieces(event.piecesAfterShift);
  }

  playPreviewRefresh(preview: ShiftUpAnimationEvent["previousPreview"]): Promise<void> {
    return this.nextRowPreviewRenderer.fadeIn(preview, PREVIEW_FADE_MS);
  }

  playLoseDim(): void {
    const metrics = DynamicBoardRenderer.getMetrics();

    this.boardDimGraphics.clear();
    this.boardDimGraphics.fillStyle(0x070403, 0.42);
    this.boardDimGraphics.fillRoundedRect(
      metrics.boardX,
      metrics.boardY,
      metrics.boardWidth,
      metrics.boardHeight,
      14
    );
  }

  private drawInterpolatedPiece(
    beforePiece: ShiftUpAnimationEvent["piecesBeforeShift"][number],
    afterPiece: ShiftUpAnimationEvent["shiftedPieces"][number],
    progress: number,
    alpha = 1
  ): void {
    const startRect = DynamicPieceRenderer.getPieceRect(beforePiece);
    const endRect = DynamicPieceRenderer.getPieceRect(afterPiece);
    const pixelX = Phaser.Math.Linear(startRect.x, endRect.x, progress);
    const pixelY = Phaser.Math.Linear(startRect.y, endRect.y, progress);

    this.pieceRenderer.drawPieceToGraphics(afterPiece, this.movingPiecesGraphics, {
      pixelX,
      pixelY,
      alpha
    });
  }

  private drawRowFlash(rows: number[], progress: number): void {
    const metrics = DynamicBoardRenderer.getMetrics();
    const pulse = Math.sin(progress * Math.PI);

    this.flashGraphics.clear();
    for (const row of rows) {
      const y = metrics.innerY + row * metrics.stepY;
      this.flashGraphics.fillStyle(0xffdf85, 0.16 + pulse * 0.34);
      this.flashGraphics.fillRoundedRect(metrics.innerX - 4, y - 4, metrics.innerWidth + 8, metrics.cellHeight + 8, 10);
      this.flashGraphics.lineStyle(3, 0xfff1b8, 0.35 + pulse * 0.5);
      this.flashGraphics.strokeRoundedRect(metrics.innerX - 4, y - 4, metrics.innerWidth + 8, metrics.cellHeight + 8, 10);
    }
  }

  private playTokenFly(token: ClearRowsAnimationEvent["collectedTokens"][number]): Promise<void> {
    return new Promise((resolve) => {
      const rect = DynamicPieceRenderer.getPieceRect(token);
      const dot = this.scene.add.graphics().setDepth(65);
      dot.fillStyle(0xffef8a, 1);
      dot.fillCircle(0, 0, 6);
      dot.lineStyle(2, 0xffffff, 0.72);
      dot.strokeCircle(0, 0, 6);
      dot.setPosition(rect.x + rect.width / 2, rect.y + rect.height / 2);

      this.scene.tweens.add({
        targets: dot,
        x: GAMEPLAY_RECTS.floatingFeedbackLayer.x + 96,
        y: GAMEPLAY_RECTS.floatingFeedbackLayer.y - 138,
        alpha: 0.15,
        scale: 0.45,
        duration: TOKEN_FLY_MS,
        ease: "Cubic.easeIn",
        onComplete: () => {
          dot.destroy();
          resolve();
        }
      });
    });
  }

  destroy(): void {
    this.flashGraphics.destroy();
    this.movingPiecesGraphics.destroy();
    this.boardDimGraphics.destroy();
  }

  private tween(
    targets: object,
    props: Record<string, number>,
    duration: number,
    ease: string,
    onUpdate: () => void
  ): Promise<void> {
    return new Promise((resolve) => {
      this.scene.tweens.add({
        targets,
        ...props,
        duration,
        ease,
        onUpdate,
        onComplete: () => resolve()
      });
    });
  }
}

function hasRowMovement(beforePieces: GravityAnimationEvent["piecesBeforeGravity"], afterPieces: GravityAnimationEvent["piecesAfterGravity"]): boolean {
  const afterById = new Map(afterPieces.map((piece) => [piece.id, piece]));
  return beforePieces.some((piece) => afterById.get(piece.id)?.row !== piece.row);
}

function getPreviewSlotY(): number {
  return GAMEPLAY_RECTS.nextPreview.y + 58;
}
