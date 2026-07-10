import Phaser from "phaser";
import { UI_THEME } from "../../config/uiTheme";

export class Badge {
  static create(
    scene: Phaser.Scene,
    x: number,
    y: number,
    text: string,
    radius = 14,
    depth: number = UI_THEME.depth.hudText
  ): Phaser.GameObjects.Container {
    const container = scene.add.container(x, y).setDepth(depth);
    const graphics = scene.add.graphics();
    graphics.fillStyle(UI_THEME.colors.redDark, 1);
    graphics.fillCircle(2, 3, radius);
    graphics.fillStyle(UI_THEME.colors.red, 1);
    graphics.fillCircle(0, 0, radius);
    graphics.lineStyle(2, UI_THEME.colors.goldLight, 0.88);
    graphics.strokeCircle(0, 0, radius);
    const label = scene.add
      .text(0, 0, text, {
        color: "#fff4d2",
        fontFamily: UI_THEME.fontFamily,
        fontSize: `${Math.max(12, radius)}px`,
        fontStyle: "800",
        stroke: "#6f1b10",
        strokeThickness: 2
      })
      .setOrigin(0.5);
    container.add([graphics, label]);
    container.setSize(radius * 2, radius * 2);
    return container;
  }
}
