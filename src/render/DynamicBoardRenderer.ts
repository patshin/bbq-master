import Phaser from "phaser";
import { GAME_CONFIG } from "../config/gameConfig";
import { GAMEPLAY_RECTS } from "../config/uiCoordinates";
import { UI_THEME } from "../config/uiTheme";

export type DynamicBoardMetrics = {
  boardX: number;
  boardY: number;
  boardWidth: number;
  boardHeight: number;
  innerX: number;
  innerY: number;
  innerWidth: number;
  innerHeight: number;
  cellWidth: number;
  cellHeight: number;
  cellGap: number;
  stepX: number;
  stepY: number;
};

export class DynamicBoardRenderer {
  private readonly graphics: Phaser.GameObjects.Graphics;

  constructor(scene: Phaser.Scene) {
    this.graphics = scene.add.graphics().setDepth(10);
  }

  static getMetrics(): DynamicBoardMetrics {
    const rect = GAMEPLAY_RECTS.board;
    const cellWidth = rect.width / GAME_CONFIG.cols;
    const cellHeight = rect.height / GAME_CONFIG.rows;

    return {
      boardX: rect.x,
      boardY: rect.y,
      boardWidth: rect.width,
      boardHeight: rect.height,
      innerX: rect.x,
      innerY: rect.y,
      innerWidth: rect.width,
      innerHeight: rect.height,
      cellWidth,
      cellHeight,
      cellGap: 0,
      stepX: cellWidth,
      stepY: cellHeight
    };
  }

  drawBoard(): void {
    const metrics = DynamicBoardRenderer.getMetrics();
    const cellInsetX = 4;
    const cellInsetY = 4;

    this.graphics.clear();

    // Opaque board plate covers the static baked ingredients in the template.
    this.graphics.fillStyle(UI_THEME.colors.creamDeep, 1);
    this.graphics.fillRoundedRect(
      metrics.boardX - 2,
      metrics.boardY - 2,
      metrics.boardWidth + 4,
      metrics.boardHeight + 4,
      12
    );
    this.graphics.lineStyle(3, UI_THEME.colors.creamStroke, 0.72);
    this.graphics.strokeRoundedRect(
      metrics.boardX - 2,
      metrics.boardY - 2,
      metrics.boardWidth + 4,
      metrics.boardHeight + 4,
      12
    );

    for (let row = 0; row < GAME_CONFIG.rows; row += 1) {
      for (let col = 0; col < GAME_CONFIG.cols; col += 1) {
        const x = metrics.innerX + col * metrics.stepX;
        const y = metrics.innerY + row * metrics.stepY;
        const alternate = (row + col) % 2 === 0;

        this.graphics.fillStyle(alternate ? 0xffdda4 : 0xf5c987, 0.98);
        this.graphics.fillRoundedRect(
          x + cellInsetX,
          y + cellInsetY,
          metrics.cellWidth - cellInsetX * 2,
          metrics.cellHeight - cellInsetY * 2,
          8
        );
        this.graphics.lineStyle(1, 0x9d6335, 0.62);
        this.graphics.strokeRoundedRect(
          x + cellInsetX,
          y + cellInsetY,
          metrics.cellWidth - cellInsetX * 2,
          metrics.cellHeight - cellInsetY * 2,
          8
        );
      }
    }

    this.graphics.lineStyle(2, 0x7f421f, 0.5);
    for (let col = 1; col < GAME_CONFIG.cols; col += 1) {
      const x = metrics.innerX + col * metrics.stepX;
      this.graphics.lineBetween(x, metrics.innerY + 7, x, metrics.innerY + metrics.innerHeight - 7);
    }
    for (let row = 1; row < GAME_CONFIG.rows; row += 1) {
      const y = metrics.innerY + row * metrics.stepY;
      this.graphics.lineBetween(metrics.innerX + 7, y, metrics.innerX + metrics.innerWidth - 7, y);
    }
  }

  destroy(): void {
    this.graphics.destroy();
  }
}
