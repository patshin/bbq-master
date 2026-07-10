import Phaser from "phaser";
import { GAME_CONFIG } from "../config/gameConfig";
import { UI_THEME } from "../config/uiTheme";

export type BoardMetrics = {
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
  cellSize: number;
  cellGap: number;
  stepX: number;
  stepY: number;
  step: number;
};

export type ResponsiveLayoutMetrics = {
  width: number;
  height: number;
  sideMargin: number;
  safeTop: number;
  safeBottom: number;
  compact: boolean;
  tiny: boolean;
  titleY: number;
  titleFontSize: number;
  hudY: number;
  hudHeight: number;
  infoY: number;
  infoHeight: number;
  controlsY: number;
  controlsHeight: number;
  board: BoardMetrics;
  previewY: number;
  previewHeight: number;
  bottomBarY: number;
  bottomBarHeight: number;
  menuStartY: number;
};

function clamp(value: number, min: number, max: number): number {
  return Math.max(min, Math.min(max, value));
}

export class BoardRenderer {
  private static viewportWidth: number = GAME_CONFIG.viewport.width;
  private static viewportHeight: number = GAME_CONFIG.viewport.height;

  private readonly graphics: Phaser.GameObjects.Graphics;

  constructor(private readonly scene: Phaser.Scene) {
    BoardRenderer.setViewportSize(scene.scale.width, scene.scale.height);
    this.graphics = scene.add.graphics().setDepth(8);
  }

  static setViewportSize(width: number, height: number): void {
    if (Number.isFinite(width) && width > 0) {
      BoardRenderer.viewportWidth = width;
    }

    if (Number.isFinite(height) && height > 0) {
      BoardRenderer.viewportHeight = height;
    }
  }

  static getMetrics(): BoardMetrics {
    return BoardRenderer.getLayout().board;
  }

  static getLayout(): ResponsiveLayoutMetrics {
    const width = BoardRenderer.viewportWidth;
    const height = BoardRenderer.viewportHeight;
    const compact = height < 760;
    const tiny = height < 700;
    const narrow = width < 460;
    const safeTop = clamp(Math.round(height * 0.014), 8, 18);
    const safeBottom = clamp(Math.round(height * 0.014), 10, 18);
    const sideMargin = clamp(Math.round(width * 0.026), 8, 14);
    const boardPadding = tiny ? 8 : compact ? 9 : 10;
    const cellGap = tiny ? 2 : 3;
    const titleY = safeTop + (tiny ? 27 : compact ? 31 : narrow ? 33 : 38);
    const titleFontSize = tiny ? 34 : compact ? 38 : narrow ? 40 : 48;
    const hudY = safeTop + (tiny ? 38 : compact ? 42 : 46);
    const hudHeight = tiny ? 28 : compact ? 30 : 34;
    const infoY = safeTop + (tiny ? 72 : compact ? 84 : 104);
    const infoHeight = tiny ? 122 : compact ? 144 : 154;
    const controlsY = infoY + infoHeight + (tiny ? 7 : compact ? 9 : 12);
    const controlsHeight = tiny ? 54 : compact ? 58 : 64;
    const previewHeight = tiny ? 42 : compact ? 48 : 54;
    const previewGap = tiny ? 8 : compact ? 9 : 10;
    const bottomBarHeight = tiny ? 54 : compact ? 58 : 64;
    const previewY = Math.round(height - safeBottom - bottomBarHeight - previewHeight - (tiny ? 8 : 10));
    const bottomBarY = previewY + previewHeight + (tiny ? 6 : 8);
    const maxBoardWidth = width - sideMargin * 2;
    const maxInnerWidth = maxBoardWidth - boardPadding * 2;
    const widthCellSize = Math.floor((maxInnerWidth - (GAME_CONFIG.cols - 1) * cellGap) / GAME_CONFIG.cols);
    const targetBoardHeight = clamp(Math.round(height * (tiny ? 0.42 : 0.445)), 306, 390);
    const maxInnerHeight = targetBoardHeight - boardPadding * 2;
    const heightCellSize = Math.floor((maxInnerHeight - (GAME_CONFIG.rows - 1) * cellGap) / GAME_CONFIG.rows);
    const cellWidth = clamp(widthCellSize, 28, 48);
    const cellHeight = clamp(Math.min(heightCellSize, Math.round(cellWidth * 0.76)), 22, 36);
    const innerWidth = GAME_CONFIG.cols * cellWidth + (GAME_CONFIG.cols - 1) * cellGap;
    const innerHeight = GAME_CONFIG.rows * cellHeight + (GAME_CONFIG.rows - 1) * cellGap;
    const boardWidth = innerWidth + boardPadding * 2;
    const boardHeight = innerHeight + boardPadding * 2;
    const boardX = Math.round((width - boardWidth) / 2);
    const boardY = Math.max(controlsY + controlsHeight + 8, previewY - previewGap - boardHeight);

    return {
      width,
      height,
      sideMargin,
      safeTop,
      safeBottom,
      compact,
      tiny,
      titleY,
      titleFontSize,
      hudY,
      hudHeight,
      infoY,
      infoHeight,
      controlsY,
      controlsHeight,
      board: {
        boardX,
        boardY,
        boardWidth,
        boardHeight,
        innerX: boardX + boardPadding,
        innerY: boardY + boardPadding,
        innerWidth,
        innerHeight,
        cellWidth,
        cellHeight,
        cellSize: cellWidth,
        cellGap,
        stepX: cellWidth + cellGap,
        stepY: cellHeight + cellGap,
        step: cellWidth + cellGap
      },
      previewY,
      previewHeight,
      bottomBarY,
      bottomBarHeight,
      menuStartY: height - safeBottom - (tiny ? 42 : 54)
    };
  }

  drawEmptyBoard(): void {
    const metrics = BoardRenderer.getMetrics();

    this.graphics.clear();
    this.graphics.fillStyle(0x130e0b, 0.38);
    this.graphics.fillRoundedRect(
      metrics.boardX + 4,
      metrics.boardY + 6,
      metrics.boardWidth,
      metrics.boardHeight,
      16
    );
    this.graphics.fillStyle(UI_THEME.colors.woodBase, 1);
    this.graphics.fillRoundedRect(metrics.boardX, metrics.boardY, metrics.boardWidth, metrics.boardHeight, 14);
    this.graphics.fillStyle(UI_THEME.colors.woodMid, 0.88);
    this.graphics.fillRoundedRect(metrics.boardX + 4, metrics.boardY + 4, metrics.boardWidth - 8, metrics.boardHeight - 8, 11);
    this.graphics.lineStyle(3, 0x3e1d0f, 0.72);
    this.graphics.strokeRoundedRect(metrics.boardX, metrics.boardY, metrics.boardWidth, metrics.boardHeight, 14);
    this.graphics.lineStyle(2, UI_THEME.colors.goldLight, 0.7);
    this.graphics.strokeRoundedRect(metrics.boardX + 5, metrics.boardY + 5, metrics.boardWidth - 10, metrics.boardHeight - 10, 10);

    this.graphics.lineStyle(1, 0x4a2412, 0.16);
    for (let grainY = metrics.boardY + 14; grainY < metrics.boardY + metrics.boardHeight - 8; grainY += 18) {
      this.graphics.lineBetween(metrics.boardX + 8, grainY, metrics.boardX + metrics.boardWidth - 8, grainY + 2);
    }

    this.graphics.fillStyle(UI_THEME.colors.creamDeep, 0.98);
    this.graphics.fillRoundedRect(
      metrics.innerX - 4,
      metrics.innerY - 4,
      metrics.innerWidth + 8,
      metrics.innerHeight + 8,
      9
    );
    this.graphics.lineStyle(2, UI_THEME.colors.creamStroke, 0.48);
    this.graphics.strokeRoundedRect(
      metrics.innerX - 4,
      metrics.innerY - 4,
      metrics.innerWidth + 8,
      metrics.innerHeight + 8,
      9
    );

    for (let row = 0; row < GAME_CONFIG.rows; row += 1) {
      for (let col = 0; col < GAME_CONFIG.cols; col += 1) {
        const x = metrics.innerX + col * metrics.stepX;
        const y = metrics.innerY + row * metrics.stepY;
        const alternate = (row + col) % 2 === 0;
        this.graphics.fillStyle(alternate ? UI_THEME.colors.boardCellA : UI_THEME.colors.boardCellB, 0.88);
        this.graphics.fillRoundedRect(x, y, metrics.cellWidth, metrics.cellHeight, 5);
        this.graphics.lineStyle(1, UI_THEME.colors.boardLine, 0.64);
        this.graphics.strokeRoundedRect(x, y, metrics.cellWidth, metrics.cellHeight, 5);
      }
    }
  }

  destroy(): void {
    this.graphics.destroy();
  }
}
