import Phaser from "phaser";
import { GAME_CONFIG } from "../config/gameConfig";
import { GAMEPLAY_RECTS } from "../config/uiCoordinates";
import type { NextRowPreviewSegment } from "../models/PieceModel";
import { DynamicBoardRenderer } from "./DynamicBoardRenderer";

export class NextRowPreviewRenderer {
  private readonly graphics: Phaser.GameObjects.Graphics;
  private label: Phaser.GameObjects.Text | null = null;

  constructor(private readonly scene: Phaser.Scene) {
    this.graphics = scene.add.graphics().setDepth(14);
  }

  render(preview: NextRowPreviewSegment[], alpha = 1): void {
    const rect = GAMEPLAY_RECTS.nextPreview;
    const metrics = DynamicBoardRenderer.getMetrics();
    const clampedAlpha = Phaser.Math.Clamp(alpha, 0, 1);
    const laneX = metrics.innerX;
    const laneWidth = metrics.innerWidth;
    const laneY = rect.y + 48;
    const laneHeight = 46;
    const slotInsetX = 5;
    const slotInsetY = 6;

    this.graphics.clear();
    this.label?.destroy();

    this.graphics.fillStyle(0x7a3d1d, 0.98);
    this.graphics.fillRoundedRect(rect.x, rect.y, rect.width, rect.height, 15);
    this.graphics.fillStyle(0xf3c987, 0.96);
    this.graphics.fillRoundedRect(rect.x + 10, rect.y + 10, rect.width - 20, rect.height - 20, 12);
    this.graphics.lineStyle(3, 0x5a2a12, 0.68);
    this.graphics.strokeRoundedRect(rect.x, rect.y, rect.width, rect.height, 15);
    this.graphics.lineStyle(2, 0xffdf8a, 0.58);
    this.graphics.strokeRoundedRect(rect.x + 8, rect.y + 8, rect.width - 16, rect.height - 16, 11);

    this.label = this.scene.add
      .text(rect.x + 31, rect.y + 14, "下一个", {
        color: "#6b3319",
        fontFamily: GAME_CONFIG.fonts.ui,
        fontSize: "32px",
        fontStyle: "800",
        stroke: "#fff2c4",
        strokeThickness: 3
      })
      .setOrigin(0, 0)
      .setAlpha(clampedAlpha)
      .setDepth(15);

    this.graphics.fillStyle(0xffe0a8, 0.72 * clampedAlpha);
    this.graphics.fillRoundedRect(laneX - 6, laneY - 7, laneWidth + 12, laneHeight + 14, 12);
    this.graphics.lineStyle(2, 0xb77a3c, 0.42 * clampedAlpha);
    this.graphics.strokeRoundedRect(laneX - 6, laneY - 7, laneWidth + 12, laneHeight + 14, 12);

    for (let col = 0; col < GAME_CONFIG.cols; col += 1) {
      const x = laneX + col * metrics.cellWidth;
      this.graphics.fillStyle(0xf4c184, 0.34 * clampedAlpha);
      this.graphics.fillRoundedRect(
        x + slotInsetX,
        laneY + slotInsetY,
        metrics.cellWidth - slotInsetX * 2,
        laneHeight - slotInsetY * 2,
        9
      );
      this.graphics.lineStyle(1, 0x7a4a2a, 0.32 * clampedAlpha);
      this.graphics.strokeRoundedRect(
        x + slotInsetX,
        laneY + slotInsetY,
        metrics.cellWidth - slotInsetX * 2,
        laneHeight - slotInsetY * 2,
        9
      );
    }

    for (const segment of preview) {
      const x = laneX + segment.col * metrics.cellWidth;
      const width = segment.length * metrics.cellWidth;
      this.graphics.fillStyle(0x2a1a12, 0.52 * clampedAlpha);
      this.graphics.fillRoundedRect(x + 8, laneY + 10, width - 16, laneHeight - 20, 13);
      this.graphics.fillStyle(0x7a4a2a, 0.28 * clampedAlpha);
      this.graphics.fillRoundedRect(x + 17, laneY + 15, Math.max(8, width - 34), 6, 4);
    }
  }

  fadeIn(preview: NextRowPreviewSegment[], duration: number): Promise<void> {
    return new Promise((resolve) => {
      const tweenState = { alpha: 0 };
      this.scene.tweens.add({
        targets: tweenState,
        alpha: 1,
        duration,
        ease: "Sine.easeOut",
        onUpdate: () => this.render(preview, tweenState.alpha),
        onComplete: () => {
          this.render(preview, 1);
          resolve();
        }
      });
    });
  }

  destroy(): void {
    this.label?.destroy();
    this.graphics.destroy();
  }
}
