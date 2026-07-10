import Phaser from "phaser";
import { UI_THEME } from "../../config/uiTheme";

export type CreamCardOptions = {
  alpha?: number;
  depth?: number;
  radius?: number;
  dotted?: boolean;
};

export class CreamCard {
  static create(
    scene: Phaser.Scene,
    x: number,
    y: number,
    width: number,
    height: number,
    options: CreamCardOptions = {}
  ): Phaser.GameObjects.Container {
    const alpha = options.alpha ?? 1;
    const radius = options.radius ?? UI_THEME.radius.lg;
    const container = scene.add.container(x, y).setDepth(options.depth ?? UI_THEME.depth.hud);
    const graphics = scene.add.graphics();

    graphics.fillStyle(0x000000, 0.22 * alpha);
    graphics.fillRoundedRect(3, 5, width, height, radius);
    graphics.fillStyle(UI_THEME.colors.creamDeep, alpha);
    graphics.fillRoundedRect(0, 0, width, height, radius);
    graphics.fillStyle(UI_THEME.colors.cream, alpha);
    graphics.fillRoundedRect(4, 4, width - 8, height - 8, Math.max(4, radius - 4));
    graphics.fillStyle(UI_THEME.colors.creamLight, 0.38 * alpha);
    graphics.fillRoundedRect(8, 8, width - 16, Math.max(8, height * 0.22), Math.max(3, radius - 8));
    graphics.lineStyle(3, UI_THEME.colors.creamStroke, 0.62 * alpha);
    graphics.strokeRoundedRect(0, 0, width, height, radius);
    graphics.lineStyle(1, UI_THEME.colors.creamLight, 0.55 * alpha);
    graphics.strokeRoundedRect(8, 8, width - 16, height - 16, Math.max(3, radius - 8));

    if (options.dotted) {
      graphics.fillStyle(UI_THEME.colors.creamStroke, 0.28 * alpha);
      for (let xDot = 18; xDot < width - 12; xDot += 14) {
        graphics.fillCircle(xDot, 13, 1.5);
        graphics.fillCircle(xDot, height - 13, 1.5);
      }
      for (let yDot = 24; yDot < height - 18; yDot += 14) {
        graphics.fillCircle(13, yDot, 1.5);
        graphics.fillCircle(width - 13, yDot, 1.5);
      }
    }

    container.add(graphics);
    container.setSize(width, height);
    return container;
  }
}
