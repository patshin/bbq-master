import Phaser from "phaser";
import { UI_THEME } from "../../config/uiTheme";

export type WoodPanelOptions = {
  alpha?: number;
  depth?: number;
  radius?: number;
  light?: boolean;
  plankLines?: boolean;
};

export class WoodPanel {
  static create(
    scene: Phaser.Scene,
    x: number,
    y: number,
    width: number,
    height: number,
    options: WoodPanelOptions = {}
  ): Phaser.GameObjects.Container {
    const alpha = options.alpha ?? 1;
    const radius = options.radius ?? UI_THEME.radius.lg;
    const container = scene.add.container(x, y).setDepth(options.depth ?? UI_THEME.depth.hud);
    const graphics = scene.add.graphics();
    const base = options.light ? UI_THEME.colors.woodMid : UI_THEME.colors.woodBase;

    graphics.fillStyle(0x000000, 0.26 * alpha);
    graphics.fillRoundedRect(3, 5, width, height, radius);
    graphics.fillStyle(UI_THEME.colors.woodDark, alpha);
    graphics.fillRoundedRect(0, 0, width, height, radius);
    graphics.fillStyle(base, 0.96 * alpha);
    graphics.fillRoundedRect(5, 5, width - 10, height - 10, Math.max(4, radius - 5));
    graphics.fillStyle(UI_THEME.colors.woodLight, 0.15 * alpha);
    graphics.fillRoundedRect(8, 8, width - 16, Math.max(6, height * 0.2), Math.max(3, radius - 8));

    if (options.plankLines !== false) {
      graphics.lineStyle(1, UI_THEME.colors.woodDark, 0.2 * alpha);
      for (let lineY = 14; lineY < height - 8; lineY += 18) {
        graphics.lineBetween(10, lineY, width - 10, lineY + 2);
      }
      graphics.lineStyle(1, UI_THEME.colors.woodLight, 0.18 * alpha);
      for (let lineX = 22; lineX < width - 10; lineX += 54) {
        graphics.lineBetween(lineX, 9, lineX + 4, height - 9);
      }
    }

    graphics.lineStyle(3, UI_THEME.colors.woodStroke, 0.72 * alpha);
    graphics.strokeRoundedRect(0, 0, width, height, radius);
    graphics.lineStyle(1, UI_THEME.colors.goldLight, 0.24 * alpha);
    graphics.strokeRoundedRect(7, 7, width - 14, height - 14, Math.max(3, radius - 7));

    container.add(graphics);
    container.setSize(width, height);
    return container;
  }
}
