import Phaser from "phaser";
import { UI_THEME } from "../../config/uiTheme";

export type RedRibbonOptions = {
  depth?: number;
  fontSize?: number;
};

export class RedRibbon {
  static create(
    scene: Phaser.Scene,
    x: number,
    y: number,
    width: number,
    height: number,
    label: string,
    options: RedRibbonOptions = {}
  ): Phaser.GameObjects.Container {
    const container = scene.add.container(x, y).setDepth(options.depth ?? UI_THEME.depth.hud);
    const graphics = scene.add.graphics();
    const halfWidth = width / 2;
    const halfHeight = height / 2;
    const tail = Math.min(24, width * 0.12);

    graphics.fillStyle(UI_THEME.colors.redDark, 1);
    graphics.fillTriangle(-halfWidth - tail, -halfHeight + 6, -halfWidth + 3, -halfHeight + 10, -halfWidth + 3, halfHeight - 4);
    graphics.fillTriangle(halfWidth + tail, -halfHeight + 6, halfWidth - 3, -halfHeight + 10, halfWidth - 3, halfHeight - 4);
    graphics.fillStyle(UI_THEME.colors.red, 1);
    graphics.fillRoundedRect(-halfWidth, -halfHeight, width, height, 10);
    graphics.fillStyle(0xff7445, 0.35);
    graphics.fillRoundedRect(-halfWidth + 6, -halfHeight + 5, width - 12, height * 0.35, 7);
    graphics.lineStyle(3, UI_THEME.colors.redDark, 0.72);
    graphics.strokeRoundedRect(-halfWidth, -halfHeight, width, height, 10);
    graphics.fillStyle(UI_THEME.colors.goldLight, 0.85);
    graphics.fillCircle(-halfWidth + 13, 0, 3);
    graphics.fillCircle(halfWidth - 13, 0, 3);

    const text = scene.add
      .text(0, 0, label, {
        color: "#ffe88b",
        fontFamily: UI_THEME.fontFamily,
        fontSize: `${options.fontSize ?? 22}px`,
        fontStyle: "800",
        stroke: "#7b1e11",
        strokeThickness: 4
      })
      .setOrigin(0.5);

    container.add([graphics, text]);
    container.setSize(width + tail * 2, height);
    return container;
  }
}
