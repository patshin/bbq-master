import Phaser from "phaser";
import type { IngredientKind, Piece } from "../models/PieceModel";
import { BoardRenderer } from "./BoardRenderer";

type PiecePalette = {
  fill: number;
  stroke: number;
  accent: number;
  highlight: number;
};

const PIECE_PALETTES: Record<IngredientKind, PiecePalette> = {
  skewer: { fill: 0xc56c2d, stroke: 0x5a2a12, accent: 0xffb15d, highlight: 0xffd38b },
  sausage: { fill: 0xd8422e, stroke: 0x641a14, accent: 0xff9a64, highlight: 0xffc4a4 },
  corn: { fill: 0xf1b929, stroke: 0x81570e, accent: 0xffe072, highlight: 0xfff0a5 },
  pepper: { fill: 0x58a83d, stroke: 0x234d1e, accent: 0xd84c28, highlight: 0xaee081 },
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

export class PieceRenderer {
  private readonly previewGraphics: Phaser.GameObjects.Graphics;
  private readonly graphics: Phaser.GameObjects.Graphics;
  private readonly dragGraphics: Phaser.GameObjects.Graphics;

  constructor(private readonly scene: Phaser.Scene) {
    this.previewGraphics = scene.add.graphics().setDepth(18);
    this.graphics = scene.add.graphics().setDepth(20);
    this.dragGraphics = scene.add.graphics().setDepth(64);
  }

  static getPieceRect(piece: Piece, col = piece.col, row = piece.row): PieceRect {
    const metrics = BoardRenderer.getMetrics();
    const marginX = Phaser.Math.Clamp(Math.round(metrics.cellWidth * 0.08), 2, 4);
    const marginY = piece.kind === "token"
      ? Phaser.Math.Clamp(Math.round(metrics.cellHeight * 0.1), 2, 4)
      : Phaser.Math.Clamp(Math.round(metrics.cellHeight * 0.12), 3, 5);
    const x = metrics.innerX + col * metrics.stepX + marginX;
    const y = metrics.innerY + row * metrics.stepY + marginY;
    const width = piece.length * metrics.cellWidth + (piece.length - 1) * metrics.cellGap - marginX * 2;
    const height = metrics.cellHeight - marginY * 2;

    return {
      x,
      y,
      width,
      height,
      radius: Math.min(14, height / 2)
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
    this.drawPieceToGraphics(piece, this.dragGraphics, { pixelX, alpha: 1, scale: 1.045 });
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
    const rect = PieceRenderer.getPieceRect(piece, options.col ?? piece.col, options.row ?? piece.row);
    const scale = options.scale ?? 1;
    const width = rect.width * scale;
    const height = rect.height * scale;
    const pixelX = options.pixelX ?? rect.x;
    const pixelY = options.pixelY ?? rect.y;
    const x = pixelX - (width - rect.width) / 2;
    const y = pixelY - (height - rect.height) / 2;
    const alpha = options.alpha ?? 1;

    if (piece.kind === "token") {
      this.drawToken(graphics, x, y, width, height, alpha);
      return;
    }

    const palette = PIECE_PALETTES[piece.kind];
    const radius = Math.min(rect.radius * scale, height / 2);

    graphics.fillStyle(0x000000, 0.22 * alpha);
    graphics.fillRoundedRect(x + 2, y + 3, width, height, radius);
    this.drawUnderlyingSkewer(graphics, piece.kind, x, y, width, height, alpha);
    graphics.fillStyle(palette.fill, alpha);
    graphics.fillRoundedRect(x, y, width, height, radius);
    graphics.lineStyle(piece.hard ? 3 : 2, palette.stroke, 0.86 * alpha);
    graphics.strokeRoundedRect(x, y, width, height, radius);

    graphics.fillStyle(palette.highlight, (piece.hard ? 0.1 : 0.28) * alpha);
    graphics.fillRoundedRect(x + 6, y + 4, Math.max(8, width - 12), Math.max(4, height * 0.26), radius);
    graphics.fillStyle(0xffffff, (piece.hard ? 0.02 : 0.12) * alpha);
    graphics.fillRoundedRect(x + 7, y + height * 0.18, Math.max(8, width - 14), 2, 1);

    this.drawTexture(graphics, piece.kind, x, y, width, height, palette, alpha);
    this.drawSubtleLengthTicks(graphics, piece, x, y, width, height, alpha);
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
        this.drawPepperBody(graphics, x, y, width, height, alpha);
        this.drawPepperFlecks(graphics, x, y, width, height, alpha);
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

  private drawDropPreview(piece: Piece, previewCol: number, valid: boolean): void {
    const rect = PieceRenderer.getPieceRect(piece, previewCol);
    const fill = valid ? 0xffd37b : 0xff4d42;
    const stroke = valid ? 0xffe7a9 : 0xff8a80;

    this.previewGraphics.fillStyle(fill, valid ? 0.26 : 0.2);
    this.previewGraphics.fillRoundedRect(rect.x, rect.y, rect.width, rect.height, rect.radius);
    this.previewGraphics.lineStyle(2, stroke, valid ? 0.76 : 0.68);
    this.previewGraphics.strokeRoundedRect(rect.x, rect.y, rect.width, rect.height, rect.radius);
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

    graphics.fillStyle(0xffd24a, 0.2 * alpha);
    graphics.fillCircle(cx, cy, radius + 6);
    graphics.fillStyle(0xfff0a5, 0.14 * alpha);
    graphics.fillCircle(cx, cy, radius + 11);
    graphics.fillStyle(PIECE_PALETTES.token.fill, alpha);
    graphics.fillCircle(cx, cy, radius);
    graphics.lineStyle(2, PIECE_PALETTES.token.stroke, 0.9 * alpha);
    graphics.strokeCircle(cx, cy, radius);
    graphics.fillStyle(0xffffff, 0.92 * alpha);
    graphics.fillCircle(cx - 3, cy - 4, 3);
    graphics.lineStyle(2, 0xffffff, 0.7 * alpha);
    graphics.lineBetween(cx - 8, cy, cx + 8, cy);
    graphics.lineBetween(cx, cy - 8, cx, cy + 8);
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

    graphics.lineStyle(4, 0x8b4b21, 0.72 * alpha);
    graphics.lineBetween(x - 5, y + height / 2, x + width + 5, y + height / 2);
    graphics.lineStyle(1, 0xffd08a, 0.34 * alpha);
    graphics.lineBetween(x - 5, y + height / 2 - 2, x + width + 5, y + height / 2 - 2);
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
    graphics.lineStyle(2, color, 0.58 * alpha);
    for (let markX = x + 12; markX < x + width - 8; markX += 22) {
      graphics.lineBetween(markX, y + height - 7, markX + 8, y + 7);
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
    for (let dotX = x + 9; dotX < x + width - 5; dotX += 9) {
      for (let dotY = y + 8; dotY < y + height - 5; dotY += 8) {
        graphics.fillStyle(dotY % 16 === 0 ? 0xffe478 : 0xd89016, 0.78 * alpha);
        graphics.fillCircle(dotX, dotY, 2);
      }
    }
    this.drawSeasoning(graphics, x, y, width, height, 0x4b9c34, alpha);
  }

  private drawPepperFlecks(
    graphics: Phaser.GameObjects.Graphics,
    x: number,
    y: number,
    width: number,
    height: number,
    alpha: number
  ): void {
    this.drawSeasoning(graphics, x, y, width, height, 0xd84c28, alpha);
    graphics.fillStyle(0xe2f2a5, 0.72 * alpha);
    for (let dotX = x + 12; dotX < x + width - 8; dotX += 24) {
      graphics.fillCircle(dotX, y + height * 0.42, 2);
    }
  }

  private drawPepperBody(
    graphics: Phaser.GameObjects.Graphics,
    x: number,
    y: number,
    width: number,
    height: number,
    alpha: number
  ): void {
    graphics.fillStyle(0x2f7c2d, 0.2 * alpha);
    for (let ribX = x + 15; ribX < x + width - 8; ribX += 26) {
      graphics.fillRoundedRect(ribX, y + 4, 5, height - 8, 3);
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
    graphics.lineStyle(2, 0x9b693e, 0.5 * alpha);
    for (let sliceX = x + 13; sliceX < x + width - 6; sliceX += 24) {
      graphics.strokeCircle(sliceX, y + height / 2, 7);
      graphics.lineBetween(sliceX, y + height / 2, sliceX + 5, y + height / 2 + 6);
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
    graphics.lineStyle(1, color, 0.34 * alpha);
    for (let lineX = x + 18; lineX < x + width - 8; lineX += 26) {
      graphics.lineBetween(lineX, y + 5, lineX, y + height - 5);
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
    graphics.lineStyle(2, 0xc08a58, 0.45 * alpha);
    for (let crackX = x + 12; crackX < x + width - 8; crackX += 26) {
      graphics.lineBetween(crackX, y + 8, crackX + 7, y + height / 2);
      graphics.lineBetween(crackX + 7, y + height / 2, crackX + 2, y + height - 7);
    }
  }

  private drawSubtleLengthTicks(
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

    const metrics = BoardRenderer.getMetrics();
    graphics.lineStyle(1, 0xffffff, 0.12 * alpha);
    for (let index = 1; index < piece.length; index += 1) {
      const tickX = x + index * metrics.stepX - metrics.cellGap / 2;
      if (tickX <= x + 8 || tickX >= x + width - 8) {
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
    for (let seedX = x + 11; seedX < x + width - 5; seedX += 18) {
      const yOffset = (seedX - x) % 36 === 0 ? height * 0.35 : height * 0.62;
      graphics.fillCircle(seedX, y + yOffset, 1.7);
      graphics.fillCircle(seedX + 7, y + height * 0.48, 1.2);
    }
  }
}
