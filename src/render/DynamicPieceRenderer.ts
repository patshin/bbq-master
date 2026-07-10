import Phaser from "phaser";
import type { IngredientKind, Piece } from "../models/PieceModel";
import { DynamicBoardRenderer } from "./DynamicBoardRenderer";

type PiecePalette = {
  fill: number;
  stroke: number;
  accent: number;
  highlight: number;
};

const PIECE_PALETTES: Record<IngredientKind, PiecePalette> = {
  skewer: { fill: 0xb95f24, stroke: 0x5a2a12, accent: 0xf5a65a, highlight: 0xffd38b },
  sausage: { fill: 0xd8422e, stroke: 0x641a14, accent: 0xff9a64, highlight: 0xffc4a4 },
  corn: { fill: 0xf3bd27, stroke: 0x81570e, accent: 0xffe27a, highlight: 0xfff0a5 },
  pepper: { fill: 0x5ba73e, stroke: 0x234d1e, accent: 0xd84c28, highlight: 0xb9e987 },
  mushroom: { fill: 0xf0d2a4, stroke: 0x7b5735, accent: 0x9b693e, highlight: 0xffefd1 },
  meat: { fill: 0xa84924, stroke: 0x552012, accent: 0xe0823d, highlight: 0xf5b071 },
  tofu: { fill: 0xe9c27e, stroke: 0x7a5322, accent: 0xb97b33, highlight: 0xffdf9b },
  token: { fill: 0xffd24a, stroke: 0x8d5a06, accent: 0xffffff, highlight: 0xfff0a5 },
  hard: { fill: 0x3a2c26, stroke: 0x17100e, accent: 0x9d6a43, highlight: 0x6f5140 }
};

export type PieceRect = {
  x: number;
  y: number;
  width: number;
  height: number;
  radius: number;
};

export type RenderPiecesOptions = {
  hiddenPieceId?: string;
};

export type DragRenderState = {
  piece: Piece;
  pixelX: number;
  previewCol: number;
  valid: boolean;
};

export class DynamicPieceRenderer {
  private readonly previewGraphics: Phaser.GameObjects.Graphics;
  private readonly graphics: Phaser.GameObjects.Graphics;
  private readonly dragGraphics: Phaser.GameObjects.Graphics;

  constructor(private readonly scene: Phaser.Scene) {
    this.previewGraphics = scene.add.graphics().setDepth(22);
    this.graphics = scene.add.graphics().setDepth(24);
    this.dragGraphics = scene.add.graphics().setDepth(62);
  }

  static getPieceRect(piece: Piece, col = piece.col, row = piece.row): PieceRect {
    const metrics = DynamicBoardRenderer.getMetrics();
    const x = metrics.innerX + col * metrics.stepX;
    const y = metrics.innerY + row * metrics.stepY;
    const width = piece.length * metrics.cellWidth;
    const height = metrics.cellHeight;

    return {
      x,
      y,
      width,
      height,
      radius: Math.min(18, height / 2)
    };
  }

  renderPieces(pieces: Piece[], options: RenderPiecesOptions = {}): void {
    this.graphics.clear();

    for (const piece of pieces) {
      if (piece.id === options.hiddenPieceId) {
        continue;
      }

      this.drawPieceToGraphics(piece);
    }
  }

  renderDragState({ piece, pixelX, previewCol, valid }: DragRenderState): void {
    this.previewGraphics.clear();
    this.dragGraphics.clear();
    this.drawDropPreview(piece, previewCol, valid);
    this.drawPieceToGraphics(piece, this.dragGraphics, { pixelX, alpha: 1, scale: 1.035 });
  }

  clearDragState(): void {
    this.previewGraphics.clear();
    this.dragGraphics.clear();
  }

  destroy(): void {
    this.previewGraphics.destroy();
    this.graphics.destroy();
    this.dragGraphics.destroy();
  }

  drawPieceToGraphics(
    piece: Piece,
    graphics = this.graphics,
    options: { alpha?: number; col?: number; pixelX?: number; pixelY?: number; row?: number; scale?: number } = {}
  ): void {
    const footprint = DynamicPieceRenderer.getPieceRect(piece, options.col ?? piece.col, options.row ?? piece.row);
    const scale = options.scale ?? 1;
    const alpha = options.alpha ?? 1;
    const visibleInsetX = 0;
    const visibleInsetY = piece.kind === "token" ? 9 : 10;
    const baseX = options.pixelX ?? footprint.x;
    const baseY = options.pixelY ?? footprint.y;
    const width = footprint.width * scale;
    const height = footprint.height * scale;
    const x = baseX - (width - footprint.width) / 2;
    const y = baseY - (height - footprint.height) / 2;
    const drawX = x + visibleInsetX;
    const drawY = y + visibleInsetY;
    const drawWidth = Math.max(16, width - visibleInsetX * 2);
    const drawHeight = Math.max(16, height - visibleInsetY * 2);
    const radius = Math.min(footprint.radius, drawHeight / 2);

    if (piece.kind === "token") {
      this.drawToken(graphics, drawX, drawY, drawWidth, drawHeight, alpha);
      return;
    }

    const palette = PIECE_PALETTES[piece.kind];

    graphics.fillStyle(0x000000, 0.22 * alpha);
    graphics.fillRoundedRect(drawX + 3, drawY + 5, drawWidth, drawHeight, radius);
    this.drawUnderlyingSkewer(graphics, piece.kind, drawX, drawY, drawWidth, drawHeight, alpha);
    graphics.fillStyle(palette.fill, alpha);
    graphics.fillRoundedRect(drawX, drawY, drawWidth, drawHeight, radius);
    graphics.lineStyle(piece.hard ? 4 : 3, palette.stroke, 0.88 * alpha);
    graphics.strokeRoundedRect(drawX, drawY, drawWidth, drawHeight, radius);

    graphics.fillStyle(palette.highlight, (piece.hard ? 0.1 : 0.3) * alpha);
    graphics.fillRoundedRect(drawX + 8, drawY + 5, Math.max(8, drawWidth - 16), Math.max(5, drawHeight * 0.26), radius);
    graphics.fillStyle(0xffffff, (piece.hard ? 0.03 : 0.14) * alpha);
    graphics.fillRoundedRect(drawX + 9, drawY + drawHeight * 0.18, Math.max(8, drawWidth - 18), 2, 1);

    this.drawTexture(graphics, piece.kind, drawX, drawY, drawWidth, drawHeight, palette, alpha);
    this.drawLengthTicks(graphics, piece, drawX, drawY, drawWidth, drawHeight, alpha);
  }

  private drawDropPreview(piece: Piece, previewCol: number, valid: boolean): void {
    const rect = DynamicPieceRenderer.getPieceRect(piece, previewCol);
    const fill = valid ? 0xffd37b : 0xff4d42;
    const stroke = valid ? 0xffedb7 : 0xff8a80;

    this.previewGraphics.fillStyle(fill, valid ? 0.2 : 0.18);
    this.previewGraphics.fillRoundedRect(rect.x + 4, rect.y + 5, rect.width - 8, rect.height - 10, 10);
    this.previewGraphics.lineStyle(3, stroke, valid ? 0.76 : 0.68);
    this.previewGraphics.strokeRoundedRect(rect.x + 4, rect.y + 5, rect.width - 8, rect.height - 10, 10);
  }

  private drawTexture(
    graphics: Phaser.GameObjects.Graphics,
    kind: IngredientKind,
    x: number,
    y: number,
    width: number,
    height: number,
    palette: PiecePalette,
    alpha: number
  ): void {
    switch (kind) {
      case "sausage":
        this.drawGrillMarks(graphics, x, y, width, height, 0xffb08b, alpha);
        break;
      case "corn":
        this.drawKernelPattern(graphics, x, y, width, height, alpha);
        break;
      case "pepper":
        this.drawPepperRibs(graphics, x, y, width, height, alpha);
        this.drawSeasoning(graphics, x, y, width, height, palette.accent, alpha);
        break;
      case "mushroom":
        this.drawMushroomSlices(graphics, x, y, width, height, alpha);
        break;
      case "meat":
      case "skewer":
        this.drawSeasoning(graphics, x, y, width, height, palette.accent, alpha);
        this.drawGrillMarks(graphics, x, y, width, height, 0x5a2412, alpha);
        break;
      case "tofu":
        this.drawTofuGrid(graphics, x, y, width, height, palette.accent, alpha);
        break;
      case "hard":
        this.drawHardCracks(graphics, x, y, width, height, alpha);
        break;
      case "token":
        break;
    }
  }

  private drawToken(
    graphics: Phaser.GameObjects.Graphics,
    x: number,
    y: number,
    width: number,
    height: number,
    alpha: number
  ): void {
    const cx = x + width / 2;
    const cy = y + height / 2;
    const radius = Math.min(width, height) / 2;

    graphics.fillStyle(0xffd24a, 0.22 * alpha);
    graphics.fillCircle(cx, cy, radius + 8);
    graphics.fillStyle(0xfff0a5, 0.16 * alpha);
    graphics.fillCircle(cx, cy, radius + 14);
    graphics.fillStyle(PIECE_PALETTES.token.fill, alpha);
    graphics.fillRoundedRect(x, y, width, height, 13);
    graphics.lineStyle(3, PIECE_PALETTES.token.stroke, 0.9 * alpha);
    graphics.strokeRoundedRect(x, y, width, height, 13);
    graphics.fillStyle(0xffffff, 0.9 * alpha);
    graphics.fillCircle(cx - 5, cy - 6, 4);
    graphics.lineStyle(3, 0xffffff, 0.72 * alpha);
    graphics.lineBetween(cx - 11, cy, cx + 11, cy);
    graphics.lineBetween(cx, cy - 11, cx, cy + 11);
  }

  private drawUnderlyingSkewer(
    graphics: Phaser.GameObjects.Graphics,
    kind: IngredientKind,
    x: number,
    y: number,
    width: number,
    height: number,
    alpha: number
  ): void {
    if (kind !== "tofu" && kind !== "skewer") {
      return;
    }

    graphics.lineStyle(5, 0x8b4b21, 0.75 * alpha);
    graphics.lineBetween(x - 8, y + height / 2, x + width + 8, y + height / 2);
    graphics.lineStyle(1, 0xffd08a, 0.34 * alpha);
    graphics.lineBetween(x - 8, y + height / 2 - 3, x + width + 8, y + height / 2 - 3);
  }

  private drawGrillMarks(
    graphics: Phaser.GameObjects.Graphics,
    x: number,
    y: number,
    width: number,
    height: number,
    color: number,
    alpha: number
  ): void {
    graphics.lineStyle(3, color, 0.55 * alpha);
    for (let markX = x + 18; markX < x + width - 10; markX += 30) {
      graphics.lineBetween(markX, y + height - 9, markX + 11, y + 9);
    }
  }

  private drawKernelPattern(
    graphics: Phaser.GameObjects.Graphics,
    x: number,
    y: number,
    width: number,
    height: number,
    alpha: number
  ): void {
    for (let dotX = x + 12; dotX < x + width - 8; dotX += 11) {
      for (let dotY = y + 10; dotY < y + height - 6; dotY += 9) {
        graphics.fillStyle(dotY % 18 === 0 ? 0xffe478 : 0xd89016, 0.78 * alpha);
        graphics.fillCircle(dotX, dotY, 2.2);
      }
    }
    this.drawSeasoning(graphics, x, y, width, height, 0x4b9c34, alpha);
  }

  private drawPepperRibs(
    graphics: Phaser.GameObjects.Graphics,
    x: number,
    y: number,
    width: number,
    height: number,
    alpha: number
  ): void {
    graphics.fillStyle(0x2f7c2d, 0.2 * alpha);
    for (let ribX = x + 18; ribX < x + width - 10; ribX += 32) {
      graphics.fillRoundedRect(ribX, y + 6, 6, height - 12, 4);
    }
    graphics.fillStyle(0xe2f2a5, 0.72 * alpha);
    for (let dotX = x + 17; dotX < x + width - 8; dotX += 28) {
      graphics.fillCircle(dotX, y + height * 0.42, 2.2);
    }
  }

  private drawMushroomSlices(
    graphics: Phaser.GameObjects.Graphics,
    x: number,
    y: number,
    width: number,
    height: number,
    alpha: number
  ): void {
    graphics.lineStyle(3, 0x9b693e, 0.5 * alpha);
    for (let sliceX = x + 18; sliceX < x + width - 8; sliceX += 30) {
      graphics.strokeCircle(sliceX, y + height / 2, 9);
      graphics.lineBetween(sliceX, y + height / 2, sliceX + 6, y + height / 2 + 8);
    }
  }

  private drawTofuGrid(
    graphics: Phaser.GameObjects.Graphics,
    x: number,
    y: number,
    width: number,
    height: number,
    color: number,
    alpha: number
  ): void {
    graphics.lineStyle(2, color, 0.34 * alpha);
    for (let lineX = x + 24; lineX < x + width - 8; lineX += 34) {
      graphics.lineBetween(lineX, y + 7, lineX, y + height - 7);
    }
    this.drawSeasoning(graphics, x, y, width, height, 0x8c5c23, alpha);
  }

  private drawHardCracks(
    graphics: Phaser.GameObjects.Graphics,
    x: number,
    y: number,
    width: number,
    height: number,
    alpha: number
  ): void {
    graphics.lineStyle(3, 0xc08a58, 0.46 * alpha);
    for (let crackX = x + 18; crackX < x + width - 10; crackX += 32) {
      graphics.lineBetween(crackX, y + 10, crackX + 8, y + height / 2);
      graphics.lineBetween(crackX + 8, y + height / 2, crackX + 2, y + height - 10);
    }
  }

  private drawLengthTicks(
    graphics: Phaser.GameObjects.Graphics,
    piece: Piece,
    x: number,
    y: number,
    width: number,
    height: number,
    alpha: number
  ): void {
    if (piece.length <= 1 || piece.kind === "hard") {
      return;
    }

    const metrics = DynamicBoardRenderer.getMetrics();
    graphics.lineStyle(1, 0xffffff, 0.12 * alpha);
    for (let index = 1; index < piece.length; index += 1) {
      const tickX = x + index * metrics.cellWidth;
      if (tickX <= x + 10 || tickX >= x + width - 10) {
        continue;
      }

      graphics.lineBetween(tickX, y + height * 0.22, tickX, y + height * 0.78);
    }
  }

  private drawSeasoning(
    graphics: Phaser.GameObjects.Graphics,
    x: number,
    y: number,
    width: number,
    height: number,
    color: number,
    alpha: number
  ): void {
    graphics.fillStyle(color, 0.78 * alpha);
    for (let seedX = x + 14; seedX < x + width - 6; seedX += 22) {
      const yOffset = (seedX - x) % 44 === 0 ? height * 0.35 : height * 0.62;
      graphics.fillCircle(seedX, y + yOffset, 2);
      graphics.fillCircle(seedX + 8, y + height * 0.48, 1.4);
    }
  }
}
